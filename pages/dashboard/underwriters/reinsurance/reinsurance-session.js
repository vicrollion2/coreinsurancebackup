// 1. React Imports and Component Setup
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import DashboardLayout from '@components/layout';
import { useRouter } from 'next/router';
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

// Helper for unique IDs for dynamic form elements
let otherReinsurerAllocationIdCounter = 0;
let cedingCompanyAllocationIdCounter = 0;

// Utility function for formatting currency
const formatAmount = (value) => {
    if (value === null || value === undefined || value === '') return "N/A";
    const num = parseFloat(value);
    if (isNaN(num)) return "N/A";
    return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const ReinsuranceSession = () => {
    // 2. State Variables
    const router = useRouter();
    const {
        policyId,
        policyNumber,
        businessClassId,
        businessClassName,
        categoryId,
        categoryName,
        subCategoryId,
        subCategoryName,
        specificCoverTypeId,
        specificCoverTypeName,
        coverPrice,
        coverPremium,
        sessionId,
        customerName,
        customerEmail,
        customerPhone,
        agentName,
        agentEmail,
        agentPhone,
        carDetails, // This will be a JSON string
        session_id: paramSessionCode,
    } = router.query;

    const [policyDetails, setPolicyDetails] = useState(null);
    const [matchedTreatySections, setMatchedTreatySections] = useState([]);
    const [reinsurers, setReinsurers] = useState([]);
    const [cedingCompanies, setCedingCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState(null);
    const [authToken, setAuthToken] = useState(null);

    const [parsedCarDetails, setParsedCarDetails] = useState(null);

    // Reinsurance calculation states
    const [adjustedDeductible, setAdjustedDeductible] = useState(0);
    const [originalTreatyLayerMaxCover, setOriginalTreatyLayerMaxCover] = useState(0);

    // Primary reinsurer states
    const [primaryReinsurerId, setPrimaryReinsurerId] = useState('');
    const [amountCededToPrimaryTreaty, setAmountCededToPrimaryTreaty] = useState(0);
    const [hasUserAdjustedPrimaryTreaty, setHasUserAdjustedPrimaryTreaty] = useState(false);
    const [otherReinsurerAllocations, setOtherReinsurerAllocations] = useState([]);

    // Ceding company states
    const [cedingCompanyAllocations, setCedingCompanyAllocations] = useState([]);

    const [generateInvoice, setGenerateInvoice] = useState(false);

    // Editing session states
    const [editingSessionId, setEditingSessionId] = useState(null);
    const [editingSessionNo, setEditingSessionNo] = useState(null);


    // 3. useEffect for Initialization and Data Fetching
    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setAuthToken(storedToken);
            if (sessionId) {
                setEditingSessionId(sessionId);
            }
            if (paramSessionCode) {
                setEditingSessionNo(paramSessionCode);
            }
        } else {
            setError("Authentication token not found. Please log in.");
            setLoading(false);
        }
    }, [sessionId, paramSessionCode]);

    // Effect to parse car details when available, ensuring it's an object
    useEffect(() => {
        if (carDetails) {
            try {
                let parsed = JSON.parse(carDetails);
                if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null) {
                    setParsedCarDetails(parsed[0]);
                } else if (typeof parsed === 'object' && parsed !== null) {
                    setParsedCarDetails(parsed);
                } else {
                    console.warn("carDetails parsed to an unexpected type or is empty:", parsed);
                    setParsedCarDetails(null);
                }
            } catch (e) {
                console.error("Failed to parse carDetails from URL query:", e);
                setParsedCarDetails(null);
            }
        } else {
            setParsedCarDetails(null);
        }
    }, [carDetails]);


    useEffect(() => {
        const loadReinsuranceData = async () => {
            if ( !authToken || !policyId) {
                setLoading(false);
                setError("Missing policy ID or authentication token. Cannot load reinsurance session.");
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const currentPolicyDetails = {
                    policy_id: policyId,
                    policy_number: policyNumber,
                    business_class_name: businessClassName,
                    business_class_id: businessClassId,
                    category_name: categoryName,
                    category_id: categoryId,
                    sub_category_name: subCategoryName,
                    sub_category_id: subCategoryId,
                    specific_cover_type_name: specificCoverTypeName,
                    specific_cover_type_id: specificCoverTypeId,
                    cover_details: {
                        price_from_cover: parseFloat(coverPrice || 0),
                        premium_from_cover: parseFloat(coverPremium || 0),
                    }
                };
                setPolicyDetails(currentPolicyDetails);

                const [reinsurersResponse, cedingCompaniesResponse] = await Promise.all([
                    axios.get(`${API_BASE_URL}/reinsurers`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                    axios.get(`${API_BASE_URL}/ceding-companies`, { headers: { 'Authorization': `Bearer ${authToken}` } })
                ]);

                let fetchedReinsurers = [];
                if (reinsurersResponse.data && Array.isArray(reinsurersResponse.data)) {
                    fetchedReinsurers = reinsurersResponse.data;
                    setReinsurers(fetchedReinsurers);
                } else {
                    setNotification({ message: "Failed to load reinsurers.", type: "error" });
                }

                if (cedingCompaniesResponse.data && Array.isArray(cedingCompaniesResponse.data)) {
                    setCedingCompanies(cedingCompaniesResponse.data);
                } else {
                    setNotification({ message: "Failed to load ceding companies.", type: "error" });
                }

                if (editingSessionId) {
                    const sessionResponse = await axios.get(
                        `${API_BASE_URL}/reinsurance-sessions/policy/${policyId}`,
                        { headers: { 'Authorization': `Bearer ${authToken}` } }
                    );

                    if (sessionResponse.data.success && sessionResponse.data.session) {
                        const existingSession = sessionResponse.data.session;
                        setAdjustedDeductible(parseFloat(existingSession.retained_amount || 0));
                        setPrimaryReinsurerId(existingSession.primary_reinsurer_id || '');
                        setAmountCededToPrimaryTreaty(parseFloat(existingSession.primary_reinsurer_ceded_amount || 0));
                        setHasUserAdjustedPrimaryTreaty(true);
                        setGenerateInvoice(!!existingSession.invoice);

                       // --- FIX STARTS HERE ---
    // Get the applied_treaty_limit directly from the fetched session data
    const sessionAppliedTreatyLimit = parseFloat(existingSession.applied_treaty_limit || 0);

    // Initialize initialOriginalTreatyLimit with the session's value
    let initialOriginalTreatyLimitForCurrentRun = sessionAppliedTreatyLimit;
    let initialDeductibleForCurrentRun = parseFloat(existingSession.retained_amount || 0); // Use session's deductible as default

    // Correctly check if the session's applied_treaty_limit is 0
    if (sessionAppliedTreatyLimit === 0) { // THIS IS THE CORRECTED CONDITION
        console.warn("Existing session's applied_treaty_limit is 0. Attempting to fetch from master treaty table.");

        // Safety check to ensure we have IDs to fetch treaty data
        if (!businessClassId) {
            console.error("Missing Business Class ID for treaty lookup during session edit fallback.");
            setNotification({ message: "Missing Business Class ID. Cannot fetch treaty data fallback.", type: "error" });
        } else {
            const treatyEndpoint = categoryId
                ? `${API_BASE_URL}/treaties/by-product/${businessClassId}?categoryId=${categoryId}`
                : `${API_BASE_URL}/treaties/by-product/${businessClassId}`;

            console.log("Attempting to fetch treaties from:", treatyEndpoint);
            console.log("With Business Class ID:", businessClassId, "and Category ID:", categoryId);

            try {
                const treatyResponse = await axios.get(
                    treatyEndpoint,
                    { headers: { 'Authorization': `Bearer ${authToken}` } }
                );

                console.log("Treaty API Response:", treatyResponse.data);

                if (treatyResponse.data && Array.isArray(treatyResponse.data) && treatyResponse.data.length > 0 && treatyResponse.data[0].layers.length > 0) {
                    const firstLayer = treatyResponse.data[0].layers[0];
                    // Update our temporary variables with values from the master treaty
                    initialDeductibleForCurrentRun = parseFloat(firstLayer.deductible || 0);
                    initialOriginalTreatyLimitForCurrentRun = parseFloat(firstLayer.layer_cover || 0);
                    setMatchedTreatySections(treatyResponse.data); // Update matched treaty sections if new data found
                    setNotification({ message: "Loaded existing session, but re-fetched treaty limit from master treaty data.", type: "info" });
                } else {
                    setMatchedTreatySections([]);
                    setNotification({ message: "Loaded existing session, but no active treaty found in master data for Business Class/Category. Manual entry required.", type: "warning" });
                }
            } catch (treatyFetchError) {
                console.error("Error re-fetching treaty data for zero limit:", treatyFetchError.response ? treatyFetchError.response.data : treatyFetchError.message);
                setNotification({ message: `Error re-fetching treaty: ${treatyFetchError.response?.data?.message || treatyFetchError.message}`, type: "error" });
                // If fetching treaty fails, leave initialOriginalTreatyLimitForCurrentRun as 0 or its last value
            }
        }
    }

    // Finally, set the state with the determined values for this run
    setOriginalTreatyLayerMaxCover(initialOriginalTreatyLimitForCurrentRun);
    // If the deductible was 0 from session and was updated by treaty, apply it.
    // If session deductible was non-zero, it was already set above, so this might be redundant
    // unless you *always* want treaty deductible to override if fetched.
    // For now, keeping it set here to ensure the most recent source is used.
    setAdjustedDeductible(initialDeductibleForCurrentRun);

    console.log("DEBUG: originalTreatyLayerMaxCover set (after existing session check):", initialOriginalTreatyLimitForCurrentRun);
    // --- FIX ENDS HERE ---

                        const mappedOtherReinsurerAllocations = existingSession.reinsurer_allocations.map(adj => {
                            const reinsurer = fetchedReinsurers.find(r => r.id == adj.reinsurer_id);
                            return {
                                _id: otherReinsurerAllocationIdCounter++,
                                id: adj.id || null,
                                reinsurerId: adj.reinsurer_id,
                                reinsurerName: reinsurer ? reinsurer.name : `Unknown Reinsurer (${adj.reinsurer_id})`,
                                allocatedAmount: parseFloat(adj.amount || 0)
                            };
                        });
                        setOtherReinsurerAllocations(mappedOtherReinsurerAllocations);

                        const mappedCedingCompanyAllocations = existingSession.ceding_company_allocations.map(adj => {
                            const cedingCompany = cedingCompaniesResponse.data.find(c => c.id == adj.ceding_company_id);
                            return {
                                _id: cedingCompanyAllocationIdCounter++,
                                id: adj.id || null,
                                cedingCompanyId: adj.ceding_company_id,
                                cedingCompanyName: cedingCompany ? cedingCompany.name : `Unknown Ceding Company (${adj.ceding_company_id})`,
                                allocatedAmount: parseFloat(adj.amount || 0)
                            };
                        });
                        setCedingCompanyAllocations(mappedCedingCompanyAllocations);

                    } else {
                        setError(sessionResponse.data.message || "Failed to load existing reinsurance session.");
                        setEditingSessionId(null);
                    }
                } else {
                    // This block runs for NEW sessions
                    if (!businessClassId || !categoryId) {
                        setError("Missing Business Class ID or Category ID for new session creation. Cannot fetch treaty data.");
                        setLoading(false);
                        return;
                    }

                    const treatyEndpoint = categoryId
                        ? `${API_BASE_URL}/treaties/by-product/${businessClassId}?categoryId=${categoryId}`
                        : `${API_BASE_URL}/treaties/by-product/${businessClassId}`;

                        console.log("Attempting to fetch treaties from:", treatyEndpoint);
                        console.log("With Business Class ID:", businessClassId, "and Category ID:", categoryId);

                    const treatyResponse = await axios.get(
                        treatyEndpoint,
                        { headers: { 'Authorization': `Bearer ${authToken}` } }
                    );

                    console.log("Treaty API Response:", treatyResponse.data);

                    let initialDeductible = 0;
                    let initialOriginalTreatyLimit = 0;

                    if (treatyResponse.data && Array.isArray(treatyResponse.data)) {
                        setMatchedTreatySections(treatyResponse.data); // This is where the treaty data is set!
                        if (treatyResponse.data.length > 0 && treatyResponse.data[0].layers.length > 0) {
                            const firstLayer = treatyResponse.data[0].layers[0];
                            initialDeductible = parseFloat(firstLayer.deductible || 0);
                            initialOriginalTreatyLimit = parseFloat(firstLayer.layer_cover || 0);
                        }
                    } else {
                        setMatchedTreatySections([]);
                        setNotification({ message: "No matching treaty sections found for this Business Class/Category combination.", type: "info" });
                    }

                    setAdjustedDeductible(initialDeductible);
                    setOriginalTreatyLayerMaxCover(initialOriginalTreatyLimit);
                    console.log("DEBUG: originalTreatyLayerMaxCover set in useEffect (after API fetch):", initialOriginalTreatyLimit); // Added

                    const policyCoverPrice = currentPolicyDetails.cover_details?.price_from_cover || 0;
                    const availableAfterRetention = Math.max(0, policyCoverPrice - initialDeductible);
                    const initialCededToPrimary = Math.min(availableAfterRetention, initialOriginalTreatyLimit);

                    if (fetchedReinsurers.length > 0) {
                        setPrimaryReinsurerId(String(fetchedReinsurers[0].id));
                    }
                    setAmountCededToPrimaryTreaty(initialCededToPrimary);
                    setHasUserAdjustedPrimaryTreaty(false);

                    setOtherReinsurerAllocations([]);
                    setCedingCompanyAllocations([]);
                }

            } catch (err) {
                console.error("Error loading reinsurance data:", err.response ? err.response.data : err.message);
                setError(`Failed to load reinsurance data: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };

        if (authToken && policyId) {
            loadReinsuranceData();
        }
    }, [ authToken, policyId, businessClassId, categoryId, businessClassName, categoryName, subCategoryId, subCategoryName, specificCoverTypeId, specificCoverTypeName, coverPrice, coverPremium, editingSessionId]);


    // 4. Memoized Calculations (useMemo)
    const policyCoverPrice = policyDetails?.cover_details?.price_from_cover || 0;
    const amountAvailableAfterRetention = useMemo(() => {
        return Math.max(0, policyCoverPrice - adjustedDeductible);
    }, [policyCoverPrice, adjustedDeductible]);

    const remainingForOtherReinsurers = useMemo(() => {
        return Math.max(0, amountAvailableAfterRetention - amountCededToPrimaryTreaty);
    }, [amountAvailableAfterRetention, amountCededToPrimaryTreaty]);

    const totalAllocatedToOtherReinsurers = useMemo(() => {
        return otherReinsurerAllocations.reduce((sum, alloc) => sum + alloc.allocatedAmount, 0);
    }, [otherReinsurerAllocations]);

    const remainingForCedingCompanies = useMemo(() => {
        return Math.max(0, remainingForOtherReinsurers - totalAllocatedToOtherReinsurers);
    }, [remainingForOtherReinsurers, totalAllocatedToOtherReinsurers]);

    const totalAllocatedToCedingCompanies = useMemo(() => {
        return cedingCompanyAllocations.reduce((sum, alloc) => sum + alloc.allocatedAmount, 0);
    }, [cedingCompanyAllocations]);

    const finalRemainingAmount = useMemo(() => {
        return Math.max(0, remainingForCedingCompanies - totalAllocatedToCedingCompanies);
    }, [remainingForCedingCompanies, totalAllocatedToCedingCompanies]);


    // 5. Event Handlers
    const handleDeductibleChange = (e) => {
        setAdjustedDeductible(parseFloat(e.target.value) || 0);
        setHasUserAdjustedPrimaryTreaty(false);
    };

    const handlePrimaryReinsurerIdChange = (e) => {
        setPrimaryReinsurerId(e.target.value);
    };

    const handleAmountCededToPrimaryTreatyChange = (e) => {
        setAmountCededToPrimaryTreaty(parseFloat(e.target.value) || 0);
        setHasUserAdjustedPrimaryTreaty(true);
    };

    const handleAddOtherReinsurerAllocation = () => {
        setOtherReinsurerAllocations(prev => [...prev, { _id: otherReinsurerAllocationIdCounter++, id: null, reinsurerId: '', allocatedAmount: 0 }]);
    };

    const handleRemoveOtherReinsurerAllocation = (idToRemove) => {
        setOtherReinsurerAllocations(prev => prev.filter(alloc => alloc._id !== idToRemove));
    };

    const handleOtherReinsurerAllocationChange = (idToUpdate, field, value) => {
        setOtherReinsurerAllocations(prev =>
            prev.map(alloc =>
                alloc._id === idToUpdate
                    ? { ...alloc, [field]: (field === 'allocatedAmount' ? (parseFloat(value) || 0) : value) }
                    : alloc
            )
        );
    };

    const handleAddCedingCompanyAllocation = () => {
        setCedingCompanyAllocations(prev => [...prev, { _id: cedingCompanyAllocationIdCounter++, id: null, cedingCompanyId: '', allocatedAmount: 0 }]);
    };

    const handleRemoveCedingCompanyAllocation = (idToRemove) => {
        setCedingCompanyAllocations(prev => prev.filter(alloc => alloc._id !== idToRemove));
    };

    const handleCedingCompanyAllocationChange = (idToUpdate, field, value) => {
        setCedingCompanyAllocations(prev =>
            prev.map(alloc =>
                alloc._id === idToUpdate
                    ? { ...alloc, [field]: (field === 'allocatedAmount' ? (parseFloat(value) || 0) : value) }
                    : alloc
            )
        );
    };

    // Memoized lists of available reinsurers/ceding companies for dropdowns
    const availableOtherReinsurers = useMemo(() => {
        const selectedOtherReinsurerIds = otherReinsurerAllocations
            .map(alloc => String(alloc.reinsurerId))
            .filter(id => id);
        return reinsurers.filter(r => String(r.id) !== primaryReinsurerId && !selectedOtherReinsurerIds.includes(String(r.id)));
    }, [reinsurers, primaryReinsurerId, otherReinsurerAllocations]);

    const availableCedingCompanies = useMemo(() => {
        const selectedCedingCompanyIds = cedingCompanyAllocations
            .map(alloc => String(alloc.cedingCompanyId))
            .filter(id => id);
        return cedingCompanies.filter(c => !selectedCedingCompanyIds.includes(String(c.id)));
    }, [cedingCompanies, cedingCompanyAllocations]);


    const handleSubmit = async () => {
        console.log("editingSessionId before API call:", editingSessionId);

        console.log("DEBUG: originalTreatyLayerMaxCover RIGHT BEFORE PAYLOAD:", originalTreatyLayerMaxCover); // Added

        if (!authToken || !policyDetails) {
            setNotification({ message: "Authentication or policy details missing.", type: "error" });
            return;
        }

        setNotification(null); // Clear previous notifications

        // Validation checks
        if (!primaryReinsurerId) {
            setNotification({ message: "Please select a Primary Reinsurance Company.", type: "error" });
            return;
        }

        if (amountCededToPrimaryTreaty > originalTreatyLayerMaxCover && originalTreatyLayerMaxCover > 0) {
            setNotification({ message: `Error: 'Amount Ceded to Primary Reinsurer' (${formatAmount(amountCededToPrimaryTreaty)}) cannot exceed the Treaty's Original Max Reinsurer Cover (${formatAmount(originalTreatyLayerMaxCover)}).`, type: "error" });
            return;
        }
        if (amountCededToPrimaryTreaty > amountAvailableAfterRetention) {
            setNotification({ message: `Error: 'Amount Ceded to Primary Reinsurer' (${formatAmount(amountCededToPrimaryTreaty)}) cannot exceed the amount available after Company Retention (${formatAmount(amountAvailableAfterRetention)}).`, type: "error" });
            return;
        }

        if (totalAllocatedToOtherReinsurers > remainingForOtherReinsurers + 0.01) {
            setNotification({ message: `Error: Total allocated to other reinsurers (${formatAmount(totalAllocatedToOtherReinsurers)}) exceeds the 'Remaining for Other Reinsurers' (${formatAmount(remainingForOtherReinsurers)}). Please adjust.`, type: "error" });
            return;
        }

        if (totalAllocatedToCedingCompanies > remainingForCedingCompanies + 0.01) {
            setNotification({ message: `Error: Total allocated to ceding companies (${formatAmount(totalAllocatedToCedingCompanies)}) exceeds the 'Remaining for Ceding Companies' (${formatAmount(remainingForCedingCompanies)}). Please adjust.`, type: "error" });
            return;
        }

        if (finalRemainingAmount < -0.01) { // Allow for tiny floating point inaccuracies
            setNotification({ message: `Error: Over-allocation detected. Final remaining amount is ${formatAmount(finalRemainingAmount)}. Please adjust.`, type: "error" });
            return;
        }


        try {
            // Filter out allocations with zero amount or no selected ID
            const filteredOtherReinsurerAllocations = otherReinsurerAllocations.filter(
                alloc => alloc.allocatedAmount > 0 && alloc.reinsurerId
            ).map(alloc => ({
                id: alloc.id, // Include existing ID for updates
                reinsurer_id: alloc.reinsurerId,
                amount: alloc.allocatedAmount
            }));

            const filteredCedingCompanyAllocations = cedingCompanyAllocations.filter(
                alloc => alloc.allocatedAmount > 0 && alloc.cedingCompanyId
            ).map(alloc => ({
                id: alloc.id, // Include existing ID for updates
                ceding_company_id: alloc.cedingCompanyId,
                amount: alloc.allocatedAmount
            }));

            const totalCededToAllReinsurers = amountCededToPrimaryTreaty + totalAllocatedToOtherReinsurers;


            const payload = {
                policy_id: policyDetails.policy_id,
                retained_amount: adjustedDeductible, // Using retained_amount for consistency with backend

                primary_reinsurer_id: primaryReinsurerId,
                primary_reinsurer_ceded_amount: amountCededToPrimaryTreaty,

                ceded_amount: totalCededToAllReinsurers,
                excess_amount: finalRemainingAmount, // This seems to be the remaining amount, if positive
                applied_treaty_limit: originalTreatyLayerMaxCover, // Using applied_treaty_limit

                reinsurer_allocations: filteredOtherReinsurerAllocations,
                ceding_company_allocations: filteredCedingCompanyAllocations,

                final_remaining_amount: finalRemainingAmount, // Redundant if excess_amount covers it, but kept for clarity

                generate_invoice: generateInvoice,
            };

            console.log("PAYLOAD BEING SENT:", payload); // <<< ADD THIS LINE
            console.log("Type of applied_treaty_limit in payload:", typeof payload.applied_treaty_limit); // <<< ADD THIS LINE

            let response;
            if (editingSessionId) {
                // PUT request for updating an existing session
                response = await axios.put(
                    `${API_BASE_URL}/reinsurance-sessions/${editingSessionId}`,
                    payload,
                    { headers: { 'Authorization': `Bearer ${authToken}` } }
                );
            } else {
                // POST request for creating a new session
                response = await axios.post(
                    `${API_BASE_URL}/reinsurance-sessions`,
                    payload,
                    { headers: { 'Authorization': `Bearer ${authToken}` } }
                );
            }

            if (response.data.success) {
                setNotification({ message: response.data.message || "Reinsurance details saved successfully!", type: "success" });
                // Redirect to the reinsurance listing page after successful save
                router.push('/dashboard/underwriters/reinsurance/reinsure');
            } else {
                setNotification({ message: response.data.message || "Failed to save reinsurance details.", type: "error" });
            }
        } catch (err) {
            console.error("Error saving reinsurance:", err.response ? err.response.data : err.message);
            setNotification({ message: `Error saving reinsurance: ${err.response?.data?.message || err.message}`, type: "error" });
        }
    };

    // 6. Conditional Loading/Error/No Policy States
    if (loading) {
        return <DashboardLayout><div className="text-center p-4">Loading reinsurance session...</div></DashboardLayout>;
    }

    if (error) {
        return <DashboardLayout><div className="text-center p-4 text-red-500">{error}</div></DashboardLayout>;
    }

    if (!policyDetails) {
        return <DashboardLayout><div className="text-center p-4 text-red-500">Policy details not found. Please go back and select a policy.</div></DashboardLayout>;
    }

    // Determine primary reinsurer name for display
    const primaryReinsurerName = reinsurers.find(r => String(r.id) === primaryReinsurerId)?.name || 'N/A';

    // 7. Rendered UI
    return (
        <DashboardLayout>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    {/* Page Title */}
                    <h2 className="mb-3 font-bold text-xl">
                        {editingSessionId ? 'Edit Reinsurance Session' : 'New Reinsurance Session'}
                        {policyDetails.policy_number && ` for Policy: ${policyDetails.policy_number}`}
                        {editingSessionNo && ` (Session: ${editingSessionNo})`}
                    </h2>

                    {/* Notification Display */}
                    {notification && (
                        <div
                            className={`mb-4 px-4 py-2 rounded ${
                                notification.type === "success"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                            }`}
                        >
                            {notification.message}
                        </div>
                    )}

                    {/* User and Agent Details Block - Adjusted for two columns */}
                    <div className="row mb-4">
                        <div className="col-md-6 mb-md-0 mb-4"> {/* Left column for User Details */}
                            {(customerName || customerEmail || customerPhone) && (
                                <div className="card shadow-lg rounded-lg p-4 h-100">
                                    <h5 className="card-title mb-3">User Details</h5>
                                    <div className="row">
                                        <div className="col-12 mb-2">
                                            <strong>Name:</strong> {customerName || 'N/A'}
                                        </div>
                                        <div className="col-12 mb-2">
                                            <strong>Email:</strong> {customerEmail || 'N/A'}
                                        </div>
                                        <div className="col-12 mb-2">
                                            <strong>Phone:</strong> {customerPhone || 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="col-md-6"> {/* Right column for Agent Details */}
                            {(agentName || agentEmail || agentPhone) && (
                                <div className="card shadow-lg rounded-lg p-4 h-100">
                                    <h5 className="card-title mb-3">Agent Details</h5>
                                    <div className="row">
                                        <div className="col-12 mb-2">
                                            <strong>Name:</strong> {agentName || 'N/A'}
                                        </div>
                                        <div className="col-12 mb-2">
                                            <strong>Email:</strong> {agentEmail || 'N/A'}
                                        </div>
                                        <div className="col-12 mb-2">
                                            <strong>Phone:</strong> {agentPhone || 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Car Information Block (if applicable for auto policies) - Adjusted for two columns */}
                    {parsedCarDetails && Object.keys(parsedCarDetails).length > 0 && (
                        <div className="card shadow-lg rounded-lg p-4 mb-4">
                            <h5 className="card-title mb-3">Car Information</h5>
                            <div className="row">
                                {Object.entries(parsedCarDetails).map(([key, value]) => (
                                    <div key={key} className="col-md-6 mb-2"> {/* Each detail in its own column */}
                                        <strong>{key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}:</strong> {
                                            typeof value === 'object' && value !== null
                                                ? JSON.stringify(value)
                                                : (value || 'N/A')
                                        }
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Policy Details Block - Adjusted for two columns */}
                    <div className="card shadow-lg rounded-lg p-4 mb-4">
                        <h5 className="card-title mb-3">Policy Details</h5>
                        <div className="row"> {/* Added a row here */}
                            <div className="col-md-6 mb-2">
                                <strong>Business Class:</strong> {policyDetails.business_class_name}
                            </div>
                            <div className="col-md-6 mb-2">
                                <strong>Category:</strong> {policyDetails.category_name}
                            </div>
                            <div className="col-md-6 mb-2">
                                <strong>Sub-Category:</strong> {policyDetails.sub_category_name}
                            </div>
                            <div className="col-md-6 mb-2">
                                <strong>Specific Cover Type:</strong> {policyDetails.specific_cover_type_name}
                            </div>
                            <div className="col-md-6 mb-2">
                                <strong>Policy Cover Price:</strong> {formatAmount(policyDetails.cover_details?.price_from_cover)}
                            </div>
                            <div className="col-md-6 mb-2">
                                <strong>Policy Premium:</strong> {formatAmount(policyDetails.cover_details?.premium_from_cover)}
                            </div>
                        </div>
                    </div>

                    {/* Matched Treaty Information Table - This section is designed to be full-width, not two columns */}
                    {matchedTreatySections.length > 0 && (
                        <div className="card shadow-lg rounded-lg p-4 mb-4">
                            <h5 className="card-title mb-3">Matched Treaty Information</h5>
                            {matchedTreatySections.map((section, index) => (
                                <div key={section.id} className="mb-4 p-3 border rounded bg-light">
                                    <h6>Treaty Section {index + 1}: {section.treaty_type_specific}</h6>
                                    <p><strong>Business Class:</strong> {section.product?.name || 'N/A'}</p>
                                    <p><strong>Category:</strong> {section.category?.name || 'N/A'}</p>

                                    {section.layers && section.layers.length > 0 && (
                                        <div className="mt-3">
                                            <h6 className="fw-semibold">Layers:</h6>
                                            <div className="table-responsive">
                                                <table className="table table-bordered table-striped">
                                                    <thead>
                                                        <tr>
                                                            <th>Layer #</th>
                                                            <th>Deductible</th>
                                                            <th>Treatys Max Reinsurer Cover (Original Limit)</th>
                                                            <th>XS</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {section.layers.map((layer, lIdx) => (
                                                            <tr key={layer.id || lIdx}>
                                                                <td>{layer.layer_number}</td>
                                                                <td>{formatAmount(layer.deductible)}</td>
                                                                <td>{formatAmount(layer.layer_cover)}</td>
                                                                <td>{layer.xs || 'N/A'}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                    {/* Message when no treaty found */}
                    {matchedTreatySections.length === 0 && (
                        <div className="card shadow-lg rounded-lg p-4 mb-4">
                            <h5 className="card-title mb-3">Matched Treaty Information</h5>
                            <p>No active treaty found for this Business Class/Category combination. Please ensure treaties are configured for Business Class: {policyDetails.business_class_name} and Category: {policyDetails.category_name}.</p>
                        </div>
                    )}

                    {/* Reinsurance Calculations Section - Adjusted to bring back two columns for inputs */}
                    <div className="card shadow-lg rounded-lg p-4 mb-4">
                        <h5 className="card-title mb-3">Reinsurance Calculations</h5>

                        <div className="row"> {/* Start a row for two-column layout */}
                            {/* Policy Cover Price */}
                            <div className="col-md-6 mb-3">
                                <label htmlFor="policyCoverPrice" className="form-label">Policy Cover Price</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="policyCoverPrice"
                                    value={formatAmount(policyCoverPrice)}
                                    readOnly
                                    disabled
                                />
                            </div>

                            {/* Adjusted Deductible / Company Retention */}
                            <div className="col-md-6 mb-3">
                                <label htmlFor="adjustedDeductible" className="form-label">Company Retention (Adjusted Deductible)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    id="adjustedDeductible"
                                    value={adjustedDeductible}
                                    onChange={handleDeductibleChange}
                                    placeholder="Enter deductible"
                                />
                            </div>
                        </div> {/* End of row */}

                        <div className="row"> {/* New row for the next pair */}
                            {/* Amount Available After Company Retention */}
                            <div className="col-md-6 mb-3">
                                <label htmlFor="amountAvailableAfterRetention" className="form-label">Amount Available After Company Retention</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="amountAvailableAfterRetention"
                                    value={formatAmount(amountAvailableAfterRetention)}
                                    readOnly
                                    disabled
                                />
                            </div>

                            {/* Treaty's Original Max Reinsurer Cover */}
                            <div className="col-md-6 mb-3">
                                <label htmlFor="originalTreatyLayerMaxCover" className="form-label">Treatys Original Max Reinsurer Cover (Limit)</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="originalTreatyLayerMaxCover"
                                    value={formatAmount(originalTreatyLayerMaxCover)}
                                    readOnly
                                    disabled
                                />
                            </div>
                        </div> {/* End of row */}


                        {/* Primary Reinsurer Allocation */}
                        <h6 className="mt-4 mb-3">Primary Reinsurer Allocation</h6>
                        <div className="row"> {/* Start a row for primary reinsurer */}
                            <div className="col-md-6 mb-3">
                                <label htmlFor="primaryReinsurer" className="form-label">Primary Reinsurance Company</label>
                                <select
                                    className="form-select"
                                    id="primaryReinsurer"
                                    value={primaryReinsurerId}
                                    onChange={handlePrimaryReinsurerIdChange}
                                >
                                    <option value="">Select Primary Reinsurer</option>
                                    {reinsurers.map(reinsurer => (
                                        <option key={reinsurer.id} value={reinsurer.id}>
                                            {reinsurer.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label htmlFor="amountCededToPrimaryTreaty" className="form-label">Amount Ceded to Primary Reinsurer</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    id="amountCededToPrimaryTreaty"
                                    value={amountCededToPrimaryTreaty}
                                    onChange={handleAmountCededToPrimaryTreatyChange}
                                    placeholder="Enter amount"
                                />
                                {amountCededToPrimaryTreaty > amountAvailableAfterRetention && (
                                    <p className="text-danger mt-1">
                                        Amount exceeds available after retention ({formatAmount(amountAvailableAfterRetention)}).
                                    </p>
                                )}
                                {amountCededToPrimaryTreaty > originalTreatyLayerMaxCover && originalTreatyLayerMaxCover > 0 && (
                                    <p className="text-danger mt-1">
                                        Amount exceeds treatys max cover ({formatAmount(originalTreatyLayerMaxCover)}).
                                    </p>
                                )}
                            </div>
                        </div> {/* End of row */}

                        {/* Remaining for Other Reinsurers */}
                        <div className="mb-3"> {/* This should typically be full width */}
                            <label htmlFor="remainingForOtherReinsurers" className="form-label">Remaining for Other Reinsurers</label>
                            <input
                                type="text"
                                className="form-control"
                                id="remainingForOtherReinsurers"
                                value={formatAmount(remainingForOtherReinsurers)}
                                readOnly
                                disabled
                            />
                        </div>

                        {/* Other Reinsurer Allocations */}
                        <h6 className="mt-4 mb-3">Other Reinsurer Allocations</h6>
                        {otherReinsurerAllocations.map(alloc => (
                            <div key={alloc._id} className="row g-2 mb-3 align-items-end"> {/* Each allocation row */}
                                <div className="col-md-6">
                                    <label className="form-label">Reinsurer</label>
                                    <select
                                        className="form-select"
                                        value={alloc.reinsurerId}
                                        onChange={(e) => handleOtherReinsurerAllocationChange(alloc._id, 'reinsurerId', e.target.value)}
                                    >
                                        <option value="">Select Reinsurer</option>
                                        {/* Show currently selected reinsurer even if not in available list */}
                                        {availableOtherReinsurers.concat(reinsurers.filter(r => String(r.id) === String(alloc.reinsurerId))).map(reinsurer => (
                                            <option key={reinsurer.id} value={reinsurer.id}>
                                                {reinsurer.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Allocated Amount</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={alloc.allocatedAmount}
                                        onChange={(e) => handleOtherReinsurerAllocationChange(alloc._id, 'allocatedAmount', e.target.value)}
                                        placeholder="Amount"
                                    />
                                </div>
                                <div className="col-md-2">
                                    <button
                                        type="button"
                                        className="btn btn-danger w-100"
                                        onClick={() => handleRemoveOtherReinsurerAllocation(alloc._id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button type="button" className="btn btn-primary" onClick={handleAddOtherReinsurerAllocation}>
                            Add Other Reinsurer
                        </button>

                        <div className="mb-3 mt-3"> {/* Full width for totals */}
                            <label htmlFor="totalAllocatedToOtherReinsurers" className="form-label">Total Allocated to Other Reinsurers</label>
                            <input
                                type="text"
                                className="form-control"
                                id="totalAllocatedToOtherReinsurers"
                                value={formatAmount(totalAllocatedToOtherReinsurers)}
                                readOnly
                                disabled
                            />
                            {totalAllocatedToOtherReinsurers > remainingForOtherReinsurers + 0.01 && (
                                <p className="text-danger mt-1">
                                    Total allocation exceeds remaining amount.
                                </p>
                            )}
                        </div>

                        {/* Remaining for Ceding Companies */}
                        <div className="mb-3"> {/* Full width */}
                            <label htmlFor="remainingForCedingCompanies" className="form-label">Remaining for Ceding Companies</label>
                            <input
                                type="text"
                                className="form-control"
                                id="remainingForCedingCompanies"
                                value={formatAmount(remainingForCedingCompanies)}
                                readOnly
                                disabled
                            />
                        </div>

                        {/* Ceding Company Allocations */}
                        <h6 className="mt-4 mb-3">Ceding Company Allocations</h6>
                        {cedingCompanyAllocations.map(alloc => (
                            <div key={alloc._id} className="row g-2 mb-3 align-items-end"> {/* Each allocation row */}
                                <div className="col-md-6">
                                    <label className="form-label">Ceding Company</label>
                                    <select
                                        className="form-select"
                                        value={alloc.cedingCompanyId}
                                        onChange={(e) => handleCedingCompanyAllocationChange(alloc._id, 'cedingCompanyId', e.target.value)}
                                    >
                                        <option value="">Select Ceding Company</option>
                                        {/* Show currently selected ceding company even if not in available list */}
                                        {availableCedingCompanies.concat(cedingCompanies.filter(c => String(c.id) === String(alloc.cedingCompanyId))).map(cedingCo => (
                                            <option key={cedingCo.id} value={cedingCo.id}>
                                                {cedingCo.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Allocated Amount</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={alloc.allocatedAmount}
                                        onChange={(e) => handleCedingCompanyAllocationChange(alloc._id, 'allocatedAmount', e.target.value)}
                                        placeholder="Amount"
                                    />
                                </div>
                                <div className="col-md-2">
                                    <button
                                        type="button"
                                        className="btn btn-danger w-100"
                                        onClick={() => handleRemoveCedingCompanyAllocation(alloc._id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button type="button" className="btn btn-primary" onClick={handleAddCedingCompanyAllocation}>
                            Add Ceding Company
                        </button>

                        <div className="mb-3 mt-3"> {/* Full width for totals */}
                            <label htmlFor="totalAllocatedToCedingCompanies" className="form-label">Total Allocated to Ceding Companies</label>
                            <input
                                type="text"
                                className="form-control"
                                id="totalAllocatedToCedingCompanies"
                                value={formatAmount(totalAllocatedToCedingCompanies)}
                                readOnly
                                disabled
                            />
                            {totalAllocatedToCedingCompanies > remainingForCedingCompanies + 0.01 && (
                                <p className="text-danger mt-1">
                                    Total allocation exceeds remaining amount.
                                </p>
                            )}
                        </div>

                        {/* Final Remaining Amount */}
                        <div className="mb-3"> {/* Full width */}
                            <label htmlFor="finalRemainingAmount" className="form-label">Final Remaining Amount (Excess/Deficit)</label>
                            <input
                                type="text"
                                className={`form-control ${finalRemainingAmount < -0.01 ? 'border-danger' : ''}`}
                                id="finalRemainingAmount"
                                value={formatAmount(finalRemainingAmount)}
                                readOnly
                                disabled
                            />
                            {finalRemainingAmount < -0.01 && (
                                <p className="text-danger mt-1">
                                    Over-allocated! Please adjust allocations.
                                </p>
                            )}
                        </div>

                        {/* Generate Invoice Checkbox */}
                        <div className="form-check mb-3">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="generateInvoice"
                                checked={generateInvoice}
                                onChange={(e) => setGenerateInvoice(e.target.checked)}
                            />
                            <label className="form-check-label" htmlFor="generateInvoice">
                                Generate Invoice
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="button"
                            className="btn btn-success"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? "Saving..." : (editingSessionId ? "Update Reinsurance Session" : "Create Reinsurance Session")}
                        </button>
                    </div>

                </div>
            </div>
        </DashboardLayout>
    );
};

export default ReinsuranceSession;