import DashboardLayout from '@components/layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { FaBuilding, FaPhone, FaMapMarkerAlt, FaShieldAlt, FaCalendarAlt, FaMoneyBillWave, FaUser, FaCar, FaEdit, FaExclamationTriangle, FaTimesCircle, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';

// Utility functions (can be shared or duplicated if needed)
const formatAmount = (value) => {
    if (value === null || value === undefined) return "N/A";
    const num = parseFloat(value);
    if (isNaN(num)) return "N/A";
    return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatPercentage = (value) => {
    if (value === null || value === undefined || isNaN(value) || !isFinite(value)) return "N/A";
    return `${value.toFixed(2)}%`;
};

const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
        console.error("Error formatting date:", dateString, e);
        return "Invalid Date";
    }
};

const ViewReinsurance = () => {
    const router = useRouter();
    const { policyId } = router.query;
    const [sessionData, setSessionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [authToken, setAuthToken] = useState(null);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setAuthToken(storedToken);
        } else {
            setError("Authentication token not found. Please log in.");
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const fetchReinsuranceSession = async () => {
            if (!authToken || !policyId) {
                if (!policyId) setError("Policy ID is missing.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            try {
                const response = await axios.get(`${API_BASE_URL}/reinsurance-sessions/policy/${policyId}`, {
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });

                if (response.data.success) {
                    setSessionData(response.data.session);
                } else {
                    setError(response.data.message || "Failed to fetch reinsurance session details.");
                }
            } catch (err) {
                console.error("Error fetching reinsurance session:", err.response ? err.response.data : err.message);
                setError(`Failed to fetch reinsurance session: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchReinsuranceSession();
    }, [authToken, policyId]);

    const handleEditSession = () => {
        if (sessionData) {
            router.push({
                pathname: '/dashboard/underwriters/reinsurance/reinsurance-session',
                query: {
                    policyId: sessionData.policy_id,
                    sessionId: sessionData.id,
                    policyNumber: sessionData.policy?.policy_no,
                    businessClassId: sessionData.policy?.product?.parent?.parent?.id,
                    businessClassName: sessionData.policy?.product?.parent?.parent?.name,
                    categoryId: sessionData.policy?.product?.parent?.id,
                    categoryName: sessionData.policy?.product?.parent?.name,
                    subCategoryId: sessionData.policy?.product?.id,
                    subCategoryName: sessionData.policy?.product?.name,
                    specificCoverTypeId: sessionData.policy?.product?.id,
                    specificCoverTypeName: sessionData.policy?.product?.name,
                    coverPrice: sessionData.policy?.cover?.price,
                    coverPremium: sessionData.policy?.cover?.premium,
                },
            });
        }
    };


    if (loading) {
        return <DashboardLayout><div className="text-center p-4">Loading reinsurance session details...</div></DashboardLayout>;
    }

    if (error) {
        return <DashboardLayout><div className="text-center p-4 text-red-500">{error}</div></DashboardLayout>;
    }

    if (!sessionData) {
        return <DashboardLayout><div className="text-center p-4 text-gray-500">No reinsurance session found for this policy.</div></DashboardLayout>;
    }

    const {
        policy,
        coverage_amount,
        premium_amount,
        retained_amount,
        transferred_amount,
        actual_transfer_pct,
        initial_transfer_pct,
        difference_pct,
        status,
        notes,
        applied_treaty_limit,
        user,
        adjustments,
        reinsuranceClaims
    } = sessionData;

    const policyNumber = policy?.policy_no || "N/A";
    const customerName = policy?.user ? `${policy.user.firstname} ${policy.user.lastname}` : "N/A";
    const agentName = policy?.agent ? `${policy.agent.firstname} ${policy.agent.lastname}` : "N/A";
    const coverPrice = parseFloat(policy?.cover?.price ?? 0);
    const policyPremium = parseFloat(policy?.cover?.premium ?? 0); // Total policy premium

    let carDetails = [];
    try {
        if (policy?.policy_details) {
            const parsedDetails = JSON.parse(policy.policy_details);
            if (Array.isArray(parsedDetails)) {
                carDetails = parsedDetails;
            } else if (typeof parsedDetails === 'object' && parsedDetails !== null) {
                carDetails = [parsedDetails];
            }
        }
    } catch (e) {
        console.error("Error parsing policy_details:", e);
        carDetails = [];
    }

    let fullCoverageType = policy?.product?.parent?.parent?.name || 'N/A';
    if (policy?.product?.parent?.name && policy.product.parent.name !== 'N/A') {
        fullCoverageType += ` > ${policy.product.parent.name}`;
    }
    if (policy?.product?.name && policy.product.name !== 'N/A') {
        fullCoverageType += ` > ${policy.product.name}`;
    }

    // Filter adjustments into separate arrays for easier rendering
    const reinsurerAdjustments = adjustments?.filter(adj => adj.adjustment_type === 'facultative_allocation') || [];
    const cedingCompanyAdjustments = adjustments?.filter(adj => adj.adjustment_type === 'ceding_company_allocation') || [];

    // --- Premium Breakdown Calculations (with percentages) ---
    const totalCoverage = parseFloat(coverage_amount || 0); // Use 0 for division check

    // Company's Retained Premium
    const companyPremiumShare = policyPremium * (parseFloat(retained_amount || 0) / (totalCoverage || 1));
    const companyPremiumPct = (policyPremium > 0) ? (companyPremiumShare / policyPremium) * 100 : 0;

    // Primary Treaty Reinsurer Premium
    const primaryReinsurerPremiumShare = policyPremium * (parseFloat(transferred_amount || 0) / (totalCoverage || 1));
    const primaryReinsurerPremiumPct = (policyPremium > 0) ? (primaryReinsurerPremiumShare / policyPremium) * 100 : 0;

    // Enhanced Facultative Reinsurer Allocations (with calculated premium shares and percentages)
    const enhancedReinsurerAdjustments = reinsurerAdjustments.map(adj => {
        const premiumShare = adj.amount * (policyPremium / (totalCoverage || 1));
        const premiumPct = (policyPremium > 0) ? (premiumShare / policyPremium) * 100 : 0;
        return { ...adj, premium_share: premiumShare, premium_pct: premiumPct };
    });
    const totalAllocatedFacultativePremium = enhancedReinsurerAdjustments.reduce((sum, adj) => sum + adj.premium_share, 0);
    const totalAllocatedFacultativePremiumPct = (policyPremium > 0) ? (totalAllocatedFacultativePremium / policyPremium) * 100 : 0;


    // Enhanced Ceding Company Allocations (with calculated premium shares and percentages)
    const enhancedCedingCompanyAdjustments = cedingCompanyAdjustments.map(adj => {
        const premiumShare = adj.amount * (policyPremium / (totalCoverage || 1));
        const premiumPct = (policyPremium > 0) ? (premiumShare / policyPremium) * 100 : 0;
        return { ...adj, premium_share: premiumShare, premium_pct: premiumPct };
    });
    const totalAllocatedCedingCompanyPremium = enhancedCedingCompanyAdjustments.reduce((sum, adj) => sum + adj.premium_share, 0);
    const totalAllocatedCedingCompanyPremiumPct = (policyPremium > 0) ? (totalAllocatedCedingCompanyPremium / policyPremium) * 100 : 0;


    // Calculate overall total allocated premium for verification
    const grandTotalAllocatedPremium = companyPremiumShare + primaryReinsurerPremiumShare + totalAllocatedFacultativePremium + totalAllocatedCedingCompanyPremium;
    const grandTotalAllocatedPremiumPct = (policyPremium > 0) ? (grandTotalAllocatedPremium / policyPremium) * 100 : 0;

    // Check for premium allocation discrepancy
    const premiumAllocationMismatch = policyPremium > 0 && Math.abs(grandTotalAllocatedPremium - policyPremium) > 0.01; // Allow small floating point error

    // Verification of Coverage Allocation (the root cause of premium mismatch)
    const sumOfAllocatedCoverages =
        parseFloat(retained_amount || 0) +
        parseFloat(transferred_amount || 0) +
        enhancedReinsurerAdjustments.reduce((sum, adj) => sum + adj.amount, 0) +
        enhancedCedingCompanyAdjustments.reduce((sum, adj) => sum + adj.amount, 0);
    const coverageAllocationMismatch = totalCoverage > 0 && Math.abs(sumOfAllocatedCoverages - totalCoverage) > 0.01; // Allow for floating point errors


    return (
        <DashboardLayout>
            <div className="container py-4">
                <h2 className="text-primary mb-4">Reinsurance Session Details: {policyNumber}</h2>

                {/* Discrepancy Warning */}
                {premiumAllocationMismatch && (
                    <div className="alert alert-danger d-flex align-items-center mb-4" role="alert">
                        <FaTimesCircle className="flex-shrink-0 me-2" size={24} />
                        <div>
                            <strong>Premium Allocation Mismatch!</strong> The total allocated premium ({formatAmount(grandTotalAllocatedPremium)})
                            does not equal the policy's total premium ({formatAmount(policyPremium)}).
                            {coverageAllocationMismatch && (
                                <p className="mb-0 mt-1">This is likely because the sum of allocated coverage amounts
                                    ({formatAmount(sumOfAllocatedCoverages)}) does not equal the total policy coverage
                                    ({formatAmount(totalCoverage)}). Please review your backend data for consistency.
                                </p>
                            )}
                        </div>
                    </div>
                )}
                {!premiumAllocationMismatch && policyPremium > 0 && (
                    <div className="alert alert-success d-flex align-items-center mb-4" role="alert">
                        <FaCheckCircle className="flex-shrink-0 me-2" size={24} />
                        <div>
                            Premium allocation sums up correctly to {formatAmount(policyPremium)}.
                        </div>
                    </div>
                )}


                <div className="row g-4">
                    {/* Policy Details */}
                    <div className="col-md-6">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-info">Policy Information</h5>
                            <hr />
                            <p><strong>Policy Number:</strong> {policyNumber}</p>
                            <p><strong>Customer:</strong> {customerName}</p>
                            <p><strong>Agent:</strong> {agentName}</p>
                            <p><strong>Coverage Type:</strong> {fullCoverageType}</p>
                            <p><strong>Policy Cover Price:</strong> {formatAmount(coverPrice)}</p>
                            <p><strong>Policy Premium:</strong> {formatAmount(policyPremium)}</p>
                            <p><FaCalendarAlt className="me-2" /> <strong>Policy Created:</strong> {formatDate(policy?.start_date)}</p>
                            <p><FaCalendarAlt className="me-2" /> <strong>Policy Expiry:</strong> {formatDate(policy?.end_date)}</p>
                            <p><strong>Policy Status:</strong> {policy?.status || 'N/A'}</p>
                        </div>
                    </div>

                    {/* Car Details (from policy_details JSON) */}
                    {carDetails.length > 0 && (
                        <div className="col-md-6">
                            <div className="card p-3 shadow-sm border-bottom">
                                <h5 className="text-info">Vehicle Details</h5>
                                <hr />
                                {carDetails.map((car, idx) => (
                                    <div key={idx} className="mb-2">
                                        <p><FaCar className="me-2" /> <strong>Registration No:</strong> {car.registrationNo || 'N/A'}</p>
                                        <p><strong>Model:</strong> {car.model || 'N/A'}</p>
                                        <p><strong>Color:</strong> {car.color || 'N/A'}</p>
                                        <p><strong>Year:</strong> {car.year || 'N/A'}</p>
                                        <p><strong>Engine No:</strong> {car.engineNumber || 'N/A'}</p>
                                        <p><strong>Chasis No:</strong> {car.chasisNumber || 'N/A'}</p>
                                        <p><strong>Vehicle Price:</strong> {formatAmount(car.vehiclePrice)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Reinsurance Session Overview */}
                    <div className="col-md-6">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-info">Reinsurance Session Overview</h5>
                            <hr />
                            <p><strong>Session ID:</strong> {sessionData.session_id}</p>
                            <p><FaUser className="me-2" /> <strong>Created By:</strong> {user ? `${user.firstname} ${user.lastname}` : 'N/A'}</p>
                            <p><strong>Status:</strong> {status}</p>
                            <p><strong>Company Retention (Coverage):</strong> {formatAmount(retained_amount)}</p>
                            <p><strong>Amount Ceded to Primary Treaty Layer (Coverage):</strong> {formatAmount(applied_treaty_limit)}</p>
                            <p><strong>Total Coverage Amount:</strong> {formatAmount(coverage_amount)}</p>
                            <p><strong>Total Premium Amount:</strong> {formatAmount(premium_amount)}</p>
                            <p><strong>Notes:</strong> {notes || 'N/A'}</p>
                        </div>
                    </div>

                    {/* Transfer & Allocation Details */}
                    <div className="col-md-6">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-info">Reinsurance Transfer & Allocation (Coverage)</h5>
                            <hr />
                            <p><strong>Transferred Amount (to Primary Treaty):</strong> {formatAmount(transferred_amount)}</p>
                            <p><strong>Actual Transfer Percentage:</strong> {parseFloat(actual_transfer_pct) !== null ? `${parseFloat(actual_transfer_pct).toFixed(2)}%` : 'N/A'}</p>
                            <p><strong>Initial Transfer Percentage:</strong> {parseFloat(initial_transfer_pct) !== null ? `${parseFloat(initial_transfer_pct).toFixed(2)}%` : 'N/A'}</p>
                            <p><strong>Transfer Difference:</strong> {parseFloat(difference_pct) !== null ? `${parseFloat(difference_pct).toFixed(2)}%` : 'N/A'}</p>
                            <p><strong>Remaining for Facultative/Other Placement:</strong> {formatAmount(sessionData.excess_amount)}</p>

                            {enhancedReinsurerAdjustments.length > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border"> {/* Demarcation for Facultative Coverage */}
                                    <h5 className="text-primary mb-3">Facultative Reinsurer Allocations (Coverage):</h5>
                                    <ul className="list-unstyled ms-3">
                                        {enhancedReinsurerAdjustments.map(adj => (
                                            <li key={adj.id}>
                                                <strong>{adj.reinsurer?.name || 'N/A'}:</strong> {formatAmount(adj.amount)} ({adj.percentage !== null ? `${parseFloat(adj.percentage).toFixed(2)}%` : 'N/A'}{/* This is % of excess_amount */})
                                                {adj.user && <span className="text-muted small ms-2">(Allocated by: {adj.user.firstname} {adj.user.lastname || 'N/A'})</span>}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {enhancedReinsurerAdjustments.length === 0 && (
                                <p className="text-muted">No facultative reinsurer allocations made for this session.</p>
                            )}

                            {enhancedCedingCompanyAdjustments.length > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border"> {/* Demarcation for Ceding Company Coverage */}
                                    <h5 className="text-primary mb-3">Ceding Company Allocations (Coverage):</h5>
                                    <ul className="list-unstyled ms-3">
                                        {enhancedCedingCompanyAdjustments.map(adj => (
                                            <li key={adj.id}>
                                                <strong>{adj.ceding_company?.name || 'N/A'}:</strong> {formatAmount(adj.amount)}
                                                {adj.user && <span className="text-muted small ms-2">(Allocated by: {adj.user.firstname} {adj.user.lastname || 'N/A'})</span>}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {enhancedCedingCompanyAdjustments.length === 0 && (
                                <p className="text-muted">No ceding company allocations made for this session.</p>
                            )}
                        </div>
                    </div>

                    {/* Premium Breakdown */}
                    <div className="col-md-12">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-success"><FaMoneyBillWave className="me-2" /> Premium Breakdown</h5>
                            <hr />
                            <p>
                                <strong>Company's Retained Premium:</strong> {formatAmount(companyPremiumShare)} ({formatPercentage(companyPremiumPct)})
                            </p>
                            <p>
                                <strong>Primary Treaty Reinsurer Premium:</strong> {formatAmount(primaryReinsurerPremiumShare)} ({formatPercentage(primaryReinsurerPremiumPct)})
                            </p>

                            {enhancedReinsurerAdjustments.length > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border"> {/* Demarcation for Facultative Premium */}
                                    <h5 className="text-primary mb-3">Facultative Reinsurer Premium Breakdown:</h5>
                                    <ul className="list-unstyled ms-3">
                                        {enhancedReinsurerAdjustments.map(adj => (
                                            <li key={`reins-prem-${adj.id}`} className="mb-1">
                                                <strong>{adj.reinsurer?.name || 'N/A'}:</strong> {formatAmount(adj.premium_share)} ({formatPercentage(adj.premium_pct)})
                                            </li>
                                        ))}
                                        <li className="fw-bold mt-2 pt-2 border-top">
                                            <strong>Total Facultative Reinsurer Premium:</strong> {formatAmount(totalAllocatedFacultativePremium)} ({formatPercentage(totalAllocatedFacultativePremiumPct)})
                                        </li>
                                    </ul>
                                </div>
                            )}
                            {enhancedReinsurerAdjustments.length === 0 && (
                                <p className="text-muted">No facultative reinsurer premium allocated.</p>
                            )}

                            {enhancedCedingCompanyAdjustments.length > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border"> {/* Demarcation for Ceding Company Premium */}
                                    <h5 className="text-primary mb-3">Ceding Company Premium Breakdown:</h5>
                                    <ul className="list-unstyled ms-3">
                                        {enhancedCedingCompanyAdjustments.map(adj => (
                                            <li key={`ceding-prem-${adj.id}`} className="mb-1">
                                                <strong>{adj.ceding_company?.name || 'N/A'}:</strong> {formatAmount(adj.premium_share)} ({formatPercentage(adj.premium_pct)})
                                            </li>
                                        ))}
                                        <li className="fw-bold mt-2 pt-2 border-top">
                                            <strong>Total Ceding Company Premium:</strong> {formatAmount(totalAllocatedCedingCompanyPremium)} ({formatPercentage(totalAllocatedCedingCompanyPremiumPct)})
                                        </li>
                                    </ul>
                                </div>
                            )}
                            {enhancedCedingCompanyAdjustments.length === 0 && (
                                <p className="text-muted">No ceding company premium allocated.</p>
                            )}

                            <p className="fw-bold mt-3">
                                <strong>Total Premium Allocated:</strong> {formatAmount(grandTotalAllocatedPremium)} ({formatPercentage(grandTotalAllocatedPremiumPct)})
                            </p>
                        </div>
                    </div>


                    {/* Reinsurance Claims Information */}
                    <div className="col-md-12">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-danger"><FaExclamationTriangle className="me-2" /> Reinsurance Claims</h5>
                            <hr />
                            {reinsuranceClaims && reinsuranceClaims.length > 0 ? (
                                <div className="table-responsive">
                                    <table className="table table-striped table-hover">
                                        <thead>
                                            <tr>
                                                <th>Session No.</th>
                                                <th>Claim No.</th>
                                                <th>Insured Name</th>
                                                <th>Policy No.</th>
                                                <th>Date of Loss</th>
                                                <th>Class of Business</th>
                                                <th>Nature of Loss</th>
                                                <th>Total Loss Paid</th>
                                                <th>Ceedant Proportion</th>
                                                <th>Reinsurer Proportion</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reinsuranceClaims.map(claim => {
                                                const totalLossPaid = parseFloat(claim.total_loss_paid || 0);
                                                const companyRetainedAmount = parseFloat(retained_amount || 0);
                                                const cededToPrimaryTreaty = parseFloat(transferred_amount || 0);
                                                const totalCoverage = parseFloat(coverage_amount || 0);

                                                let ceedantLossShare = 0;
                                                let reinsurerLossShare = 0;

                                                if (totalCoverage > 0) {
                                                    const ceedantCoverageRatio = companyRetainedAmount / totalCoverage;
                                                    const reinsurerCoverageRatio = cededToPrimaryTreaty / totalCoverage;

                                                    ceedantLossShare = totalLossPaid * ceedantCoverageRatio;
                                                    reinsurerLossShare = totalLossPaid * reinsurerCoverageRatio;
                                                } else {
                                                    ceedantLossShare = totalLossPaid;
                                                    reinsurerLossShare = 0;
                                                }

                                                return (
                                                    <tr key={claim.id}>
                                                        <td>{sessionData.session_id}</td>
                                                        <td>{claim.claim_number || 'N/A'}</td>
                                                        <td>{claim.user ? `${claim.user.firstname} ${claim.user.lastname}` : 'N/A'}</td>
                                                        <td>{policyNumber}</td>
                                                        <td>{formatDate(claim.date_of_loss)}</td>
                                                        <td>{claim.class_of_business || fullCoverageType}</td>
                                                        <td>{claim.nature_of_loss || 'N/A'}</td>
                                                        <td>{formatAmount(totalLossPaid)}</td>
                                                        <td>{formatAmount(ceedantLossShare)}</td>
                                                        <td>{formatAmount(reinsurerLossShare)}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-muted">No reinsurance claims associated with this session.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Edit Button */}
                <div className="text-end mt-4">
                    <button
                        type="button"
                        className="btn btn-primary me-2"
                        onClick={handleEditSession}
                    >
                        <FaEdit className="me-1" /> Edit Reinsurance Session
                    </button>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ViewReinsurance;