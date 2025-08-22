import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '@utils/api'; // Ensure this path is correct
import { formatAmount } from '@components/formatAmount'; // Your utility for currency formatting
import Link from 'next/link';
import { useRouter } from 'next/router';

// IMPORTANT: Ensure Bootstrap's CSS and JS are loaded globally for styling and functionality.
// If using Next.js with Bootstrap, you typically import Bootstrap CSS in _app.js:
// import 'bootstrap/dist/css/bootstrap.min.css';
// And for Bootstrap JS functionality (like collapse, modals etc.), you might load it like this in _app.js
// or use a component library like react-bootstrap:
// import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const ClaimDetails = () => {
    const router = useRouter();
    const { claimId } = router.query; // Get claimId from URL

    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // States for Documents (uploading new ones)
    const [showAddDocumentsForm, setShowAddDocumentsForm] = useState(false);
    const [newDocuments, setNewDocuments] = useState([]);
    const [addDocumentsError, setAddDocumentsError] = useState(null);
    const [addDocumentsSuccess, setAddDocumentsSuccess] = useState(null);

    // States for Adjuster Notes
    const [currentAssignedUserNotes, setCurrentAssignedUserNotes] = useState('');
    const [isEditingNotes, setIsEditingNotes] = useState(false);
    const [notesUpdateError, setNotesUpdateError] = useState(null);
    const [notesUpdateSuccess, setNotesUpdateSuccess] = useState(null);

    // Local state for editing adjuster revised data sections (captures NEW edits)
    // This state will *only* contain fields that the user has actively changed since entering edit mode for a section.
    const [adjusterRevisedFormData, setAdjusterRevisedFormData] = useState({});

    // States to control section editing on the left panel
    const [isEditingDriverDetails, setIsEditingDriverDetails] = useState(false);
    const [isEditingAccidentDetails, setIsEditingAccidentDetails] = useState(false);
    const [isEditingDamageRepairDetails, setIsEditingDamageRepairDetails] = useState(false);
    const [isEditingOtherPropertyDamage, setIsEditingOtherPropertyDamage] = useState(false);
    const [isEditingInjuredPersons, setIsEditingInjuredPersons] = useState(false);
    const [isEditingWitnesses, setIsEditingWitnesses] = useState(false);
    const [isEditingMiscellaneous, setIsEditingMiscellaneous] = useState(false);

    const [formDataUpdateError, setFormDataUpdateError] = useState(null); // Used for adjusterRevisedFormData saves
    const [formDataUpdateSuccess, setFormDataUpdateSuccess] = useState(null); // Used for adjusterRevisedFormData saves

    // States for Invoices (now for multiple entries)
    const [showAddInvoicesForm, setShowAddInvoicesForm] = useState(false);
    const [newInvoices, setNewInvoices] = useState([{
        invoice_number: '',
        total_amount: '',
        description: '',
        invoice_date: '',
        breakdown: [{ item: '', cost: '' }]
    }]);
    const [addInvoicesError, setAddInvoicesError] = useState(null);
    const [addInvoicesSuccess, setAddInvoicesSuccess] = useState(null);

    // States for Assignment Panel
    const [allAdjusters, setAllAdjusters] = useState([]);
    const [selectedAdjusterId, setSelectedAdjusterId] = useState('');
    const [showAssignForm, setShowAssignForm] = useState(false);
    const [assignmentError, setAssignmentError] = useState(null);
    const [assignmentSuccess, setAssignmentSuccess] = useState(null);

    const userRole = useRef('');
    const currentUserId = useRef(''); // To store the logged-in user's ID

    useEffect(() => {
        userRole.current = localStorage.getItem('role');
        const user = localStorage.getItem('user');
        if (user) {
            currentUserId.current = JSON.parse(user).id;
        }
    }, []);

    const fetchClaimDetails = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/claims/${claimId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch claim details');
            }

            const data = await response.json();
            setClaim(data);

            // Initialize notes from the fetched assignment's notes
            const currentAssignment = data.assignments?.find(
                assignment => String(assignment.assigned_to_user_id) === String(currentUserId.current) &&
                               (assignment.status === 'accepted' || assignment.status === 'pending')
            );

            if (currentAssignment) {
                setCurrentAssignedUserNotes(currentAssignment.assigned_user_notes || '');
            } else {
                setCurrentAssignedUserNotes('');
            }

        } catch (err) {
            console.error('Error fetching claim details:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch all adjusters for assignment
    const fetchAllAdjusters = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/users/adjusters`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch adjusters');
            }
            const data = await response.json();
            setAllAdjusters(data);
        } catch (err) {
            console.error('Error fetching adjusters:', err);
            // Optionally set an error state for adjusters fetch
        }
    };


    useEffect(() => {
        if (claimId) {
            fetchClaimDetails();
            if (userRole.current === 'Managers') {
                fetchAllAdjusters(); // Only fetch adjusters if current user is a manager
            }
        }
    }, [claimId, userRole.current]); // Re-fetch if claimId or userRole changes

    // Helper to get the current user's active assignment
    const getCurrentUserAssignment = () => {
        if (!claim || !claim.assignments || !currentUserId.current) return null;
        return claim.assignments.find(
            assignment => String(assignment.assigned_to_user_id) === String(currentUserId.current) &&
                           (assignment.status === 'accepted' || assignment.status === 'pending')
        );
    };

    // --- Define currentUserAssignment and isCurrentUserAssigned here ---
    const currentUserAssignment = getCurrentUserAssignment();
    const isLossAdjuster = userRole.current === 'Loss Adjusters';
    const isManager = userRole.current === 'Managers';
    const isCurrentUserAssigned = currentUserAssignment !== null;
    // --- END Definition ---

    const originalFormData = claim?.form_data || {};
    // Revised data comes from currentUserAssignment (only the one assigned to the current user)
    const displayRevisedData = currentUserAssignment?.adjuster_revised_data || {}; // This is for display in the dedicated panel


    // Handlers for Documents
    const handleDocumentChange = (index, e) => {
        const file = e.target.files[0];
        const list = [...newDocuments];
        list[index] = { file, description: '' }; // Store file object, description will be added separately if needed
        setNewDocuments(list);
    };

    const handleAddDocumentField = () => {
        setNewDocuments([...newDocuments, null]); // Add a placeholder for a new file input
    };

    const handleRemoveDocumentField = (index) => {
        const list = [...newDocuments];
        list.splice(index, 1);
        setNewDocuments(list);
    };

    const handleUploadDocuments = async (e) => {
        e.preventDefault();
        setAddDocumentsError(null);
        setAddDocumentsSuccess(null);
    
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('claim_id', claimId);
            newDocuments.forEach((doc, index) => {
                if (doc && doc.file) {
                    formData.append(`documents[${index}]`, doc.file);
                }
            });
    
            // This is the corrected line.
            // The URL now includes the claimId to match the Laravel route.
            const response = await fetch(`${API_BASE_URL}/claims/${claimId}/documents/store`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
                body: formData,
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to upload documents');
            }
    
            setAddDocumentsSuccess('Documents uploaded successfully!');
            setNewDocuments([]); // Reset form
            setShowAddDocumentsForm(false);
            fetchClaimDetails(); // Refresh claim data
        } catch (err) {
            console.error('Error uploading documents:', err);
            setAddDocumentsError(err.message);
        }
    };
    // Handler for Adjuster Notes
    const handleUpdateAssignedUserNotes = async () => {
        setNotesUpdateError(null);
        setNotesUpdateSuccess(null);
    
        if (!currentUserAssignment) {
            setNotesUpdateError('No active assignment found for the current user.');
            return;
        }
    
        try {
            const token = localStorage.getItem('token');
            // Corrected URL to match the Laravel route
            const response = await fetch(`${API_BASE_URL}/claim-assignments/${currentUserAssignment.id}/update-notes`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    assigned_user_notes: currentAssignedUserNotes,
                }),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update notes');
            }
    
            setNotesUpdateSuccess('Notes updated successfully!');
            setIsEditingNotes(false);
            fetchClaimDetails(); // Refresh claim data to ensure consistency
        } catch (err) {
            console.error('Error updating notes:', err);
            setNotesUpdateError(err.message);
        }
    };

    // --- Section Editing Functions for ADJUSTER REVISED DATA ---
    // When an edit button is clicked for a section
    const handleEditSection = (setter, sectionFieldNames) => {
        setter(true);
        // Clear any previous local edits for this section.
        // We want adjusterRevisedFormData to *only* contain new changes made in this session.
        const clearExistingSectionEdits = { ...adjusterRevisedFormData };
        sectionFieldNames.forEach(key => {
            delete clearExistingSectionEdits[key];
        });
        setAdjusterRevisedFormData(clearExistingSectionEdits);
    };

    const handleSaveAdjusterRevisedData = async (sectionKeys, setIsEditingState) => {
        setFormDataUpdateError(null);
        setFormDataUpdateSuccess(null);

        if (!currentUserAssignment) {
            setFormDataUpdateError('No active assignment found to save revised data.');
            return;
        }

        // Filter adjusterRevisedFormData to only send relevant keys for this section
        // AND only send keys that were actually changed/present in adjusterRevisedFormData
        const changesForThisSection = {};
        sectionKeys.forEach(key => {
            // Check if the field was touched by the user in this edit session
            if (adjusterRevisedFormData.hasOwnProperty(key)) {
                changesForThisSection[key] = adjusterRevisedFormData[key];
            }
        });

        if (Object.keys(changesForThisSection).length === 0) {
            setFormDataUpdateSuccess('No changes detected for this section. Exiting edit mode.');
            setIsEditingState(false);
            // Clean up local state for this section after no changes
            const resetAdjusterRevisedFormData = { ...adjusterRevisedFormData };
            sectionKeys.forEach(key => delete resetAdjusterRevisedFormData[key]);
            setAdjusterRevisedFormData(resetAdjusterRevisedFormData);
            return;
        }


        // Merge only the changed fields for this section with the *existing* revised data from the server.
        // This ensures that previous revisions to other sections (already saved on the server) are preserved.
        const updatedRevisedData = {
            ...displayRevisedData, // Start with all existing revised data from the server (currentUserAssignment?.adjuster_revised_data)
            ...changesForThisSection // Overlay with ONLY the fields that were changed in THIS section's edit session
        };

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/claims/${claimId}/update-adjuster-data`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    adjuster_revised_data: updatedRevisedData, // Send the merged object containing only changed fields + previous revised
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.message || (data.errors ? Object.values(data.errors).flat().join(', ') : 'Failed to update revised claim data.');
                throw new Error(errorMessage);
            }

            setFormDataUpdateSuccess('Claim details revised successfully!');
            setIsEditingState(false);
            // Clear adjusterRevisedFormData for the just-saved section to avoid carrying over unsaved state
            const resetAdjusterRevisedFormData = { ...adjusterRevisedFormData };
            sectionKeys.forEach(key => delete resetAdjusterRevisedFormData[key]);
            setAdjusterRevisedFormData(resetAdjusterRevisedFormData);

            fetchClaimDetails(); // Re-fetch to display the updated revised data in the right panel
        } catch (err) {
            setFormDataUpdateError(err.message);
            console.error('Error updating revised form data:', err);
        }
    };

    const handleCancelAdjusterRevisedEdit = (setter, sectionFieldNames) => {
        setter(false);
        // Clear the local adjusterRevisedFormData for the fields in this section
        // so that if user re-enters edit mode, it starts fresh from original data.
        const resetAdjusterRevisedFormData = { ...adjusterRevisedFormData };
        sectionFieldNames.forEach(key => delete resetAdjusterRevisedFormData[key]);
        setAdjusterRevisedFormData(resetAdjusterRevisedFormData);
    };

    // Handler to update the local state for adjuster revised data inputs during edit
    // This function now populates `adjusterRevisedFormData` with *only* the field being changed.
    const handleAdjusterRevisedFieldChange = (e) => {
        const { name, value } = e.target;
        setAdjusterRevisedFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // Renders the input field or text based on edit mode for the main panel
    const renderInputField = (fieldName, type = "text", rows = 1) => {
        const isEditing = (
            (fieldName.startsWith('driver') && isEditingDriverDetails) ||
            (fieldName.startsWith('accident') && isEditingAccidentDetails) ||
            (fieldName.startsWith('damage') && isEditingDamageRepairDetails) ||
            (fieldName.startsWith('estimatedRepairCost') && isEditingDamageRepairDetails) ||
            (fieldName.startsWith('garage') && isEditingDamageRepairDetails) ||
            (fieldName.startsWith('vehicleInUsableCondition') && isEditingDamageRepairDetails) ||
            (fieldName.startsWith('towed') && isEditingDamageRepairDetails) ||
            (fieldName.startsWith('otherPropertyDamage') && isEditingOtherPropertyDamage) ||
            (fieldName.startsWith('thirdParty') && isEditingOtherPropertyDamage) ||
            (fieldName.startsWith('injured') && isEditingInjuredPersons) ||
            (fieldName.startsWith('injuries') && isEditingInjuredPersons) ||
            (fieldName.startsWith('takenToHospital') && isEditingInjuredPersons) ||
            (fieldName.startsWith('hospital') && isEditingInjuredPersons) ||
            (fieldName.startsWith('witness') && isEditingWitnesses) ||
            (fieldName.startsWith('additionalInformation') && isEditingMiscellaneous)
        );

        // Always display originalFormData values when not in edit mode
        const displayValue = originalFormData[fieldName] || 'N/A';

        if (isEditing) {
            // When editing, the input field should display:
            // 1. The value from `adjusterRevisedFormData` if the user has typed something (i.e., it exists in `adjusterRevisedFormData`).
            // 2. Otherwise, the `originalFormData` value.
            const inputValue = adjusterRevisedFormData.hasOwnProperty(fieldName)
                ? adjusterRevisedFormData[fieldName]
                : originalFormData[fieldName] || '';

            if (type === "textarea") {
                return (
                    <textarea
                        name={fieldName}
                        className="form-control"
                        value={inputValue}
                        onChange={handleAdjusterRevisedFieldChange}
                        rows={rows}
                    ></textarea>
                );
            }
            return (
                <input
                    type={type}
                    name={fieldName}
                    className="form-control"
                    value={inputValue}
                    onChange={handleAdjusterRevisedFieldChange}
                />
            );
        }
        // When not editing, always show the originalFormData
        return <p className="mb-0">{displayValue}</p>;
    };

    const renderEditControls = (isEditing, setIsEditing, onSave, onCancel, sectionFieldNames) => (
        <div className="d-flex justify-content-end">
            {!isEditing ? (
                <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleEditSection(setIsEditing, sectionFieldNames)}
                    disabled={!isLossAdjuster || !isCurrentUserAssigned || currentUserAssignment?.status === 'declined'} // Disable if not adjuster, not assigned, or declined
                >
                    <i className="ti ti-edit me-1"></i> Edit
                </button>
            ) : (
                <>
                    <button
                        className="btn btn-sm btn-success me-2"
                        onClick={onSave}
                    >
                        <i className="ti ti-device-floppy me-1"></i> Save
                    </button>
                    <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => onCancel(setIsEditing, sectionFieldNames)}
                    >
                        Cancel
                    </button>
                </>
            )}
        </div>
    );
    // --- End Section Editing Functions ---

    // --- Invoice Form Handlers (for multiple invoices with breakdown) ---
    const handleInvoiceChange = (invoiceIndex, field, value) => {
        const updatedInvoices = [...newInvoices];
        updatedInvoices[invoiceIndex][field] = value;
        setNewInvoices(updatedInvoices);
    };

    const handleInvoiceBreakdownChange = (invoiceIndex, breakdownItemIndex, field, value) => {
        const updatedInvoices = [...newInvoices];
        const updatedBreakdown = [...updatedInvoices[invoiceIndex].breakdown];
        updatedBreakdown[breakdownItemIndex][field] = value;
        updatedInvoices[invoiceIndex].breakdown = updatedBreakdown;
        setNewInvoices(updatedInvoices);
    };
    const addInvoiceBreakdownItem = (invoiceIndex) => {
        const updatedInvoices = [...newInvoices];
        updatedInvoices[invoiceIndex].breakdown.push({ item: '', cost: '' });
        setNewInvoices(updatedInvoices);
    };

    const removeInvoiceBreakdownItem = (invoiceIndex, breakdownItemIndex) => {
        const updatedInvoices = [...newInvoices];
        updatedInvoices[invoiceIndex].breakdown = updatedInvoices[invoiceIndex].breakdown.filter((_, i) => i !== breakdownItemIndex);
        setNewInvoices(updatedInvoices);
    };

    const addInvoiceRow = () => {
        setNewInvoices([...newInvoices, {
            invoice_number: '',
            total_amount: '',
            description: '',
            invoice_date: '',
            breakdown: [{ item: '', cost: '' }]
        }]);
    };

    const removeInvoiceRow = (index) => {
        const updatedInvoices = newInvoices.filter((_, i) => i !== index);
        setNewInvoices(updatedInvoices);
    };

    const handleAddInvoices = async (e) => {
        e.preventDefault();
        setAddInvoicesError(null);
        setAddInvoicesSuccess(null);

        const invoicesToSend = newInvoices.filter(inv => inv.invoice_number && parseFloat(inv.total_amount) > 0 && inv.invoice_date);
        if (invoicesToSend.length === 0) {
            setAddInvoicesError('Please add at least one complete invoice (number, amount, date).');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/claims/${claimId}/invoices`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    invoices: invoicesToSend.map(inv => ({
                        ...inv,
                        breakdown: inv.breakdown.filter(item => item.item && item.cost),
                        status: inv.status || 'pending',
                    }))
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.message ||
                (data.errors ? Object.values(data.errors).flat().join(', ') : 'Failed to add invoices.');
                throw new Error(errorMessage);
            }

            setAddInvoicesSuccess('Invoices added successfully!');
            setShowAddInvoicesForm(false);
            setNewInvoices([{ // Reset form to initial state
                invoice_number: '',
                total_amount: '',
                description: '',
                invoice_date: '',
                breakdown: [{ item: '', cost: '' }]
            }]);
            fetchClaimDetails();
        } catch (err) {
            setAddInvoicesError(err.message);
            console.error('Error adding invoices:', err);
        }
    };

    // --- Assignment Handlers ---
    const handleAssignAdjuster = async () => {
        setAssignmentError(null);
        setAssignmentSuccess(null);

        if (!selectedAdjusterId) {
            setAssignmentError('Please select an adjuster.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/claims/${claimId}/assign`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    adjuster_id: selectedAdjusterId,
                    claim_id: claimId
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to assign claim.');
            }

            setAssignmentSuccess(`Claim assigned to ${data.assigned_to_user.firstname} ${data.assigned_to_user.lastname} successfully!`);
            setShowAssignForm(false);
            setSelectedAdjusterId('');
            fetchClaimDetails(); // Refresh claim details to update assignment status
        } catch (err) {
            setAssignmentError(err.message);
            console.error('Error assigning adjuster:', err);
        }
    };

    const handleAcceptDeclineAssignment = async (status) => {
        setAssignmentError(null);
        setAssignmentSuccess(null);

        if (!currentUserAssignment) {
            setAssignmentError('No active assignment to update.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/assignments/${currentUserAssignment.id}/update-status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ status }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Failed to ${status} assignment.`);
            }

            setAssignmentSuccess(`Assignment ${status} successfully!`);
            fetchClaimDetails(); // Refresh claim details
        } catch (err) {
            setAssignmentError(err.message);
            console.error(`Error ${status} assignment:`, err);
        }
    };


    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading claim details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger" role="alert">
                    Error: {error}
                </div>
                <Link href="/dashboard/thirdparty" className="btn btn-label-secondary mt-3">
                    <i className="ti ti-arrow-left me-1"></i> Back to Claims List
                </Link>
            </div>
        );
    }

    if (!claim) {
        return (
            <div className="container mt-5">
                <div className="alert alert-info" role="alert">
                    No claim details found for this ID.
                </div>
                <Link href="/dashboard/thirdparty" className="btn btn-label-secondary mt-3">
                    <i className="ti ti-arrow-left me-1"></i> Back to Claims List
                </Link>
            </div>
        );
    }

    // Helper to format keys for display (e.g., "witnessName" -> "Witness Name")
    const formatKeyForDisplay = (key) => {
        return key
            .replace(/([A-Z])/g, ' $1') // Add space before capital letters
            .replace(/^./, str => str.toUpperCase()) // Capitalize the first letter
            .trim();
    };


    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">
                <span className="text-muted fw-light">Claims /</span> Details
            </h4>

            <div className="row">
                {/* Left Column - Main Claim Details (ALWAYS ORIGINAL DATA) */}
                <div className="col-lg-8">
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0"><i className="ti ti-file-text me-2"></i> Claim #{claim.id} Details (Original Data)</h5>
                        </div>
                        <div className="card-body">
                            <p><strong>Claim Type:</strong> {claim.claim_type || 'N/A'}</p>
                            <p><strong>Status:</strong> <span className={`badge bg-label-${claim.status === 'pending' ? 'warning' : claim.status === 'approved' ? 'success' : 'info'}`}>{claim.status.replace(/_/g, ' ')}</span></p>
                            <p><strong>Submitted By:</strong> {claim.user?.firstname} {claim.user?.lastname} ({claim.user?.email})</p>
                            <p><strong>Submitted At:</strong> {new Date(claim.submitted_at).toLocaleString()}</p>
                            <hr />

                            {/* Insured & Policy Details - NOT EDITABLE */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Insured & Policy Details</h6>
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-6">
                                        <label className="form-label">Insured Name:</label>
                                        <p className="mb-0">{originalFormData.insuredName || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Insured Address:</label>
                                        <p className="mb-0">{originalFormData.insuredAddress || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Occupation:</label>
                                        <p className="mb-0">{originalFormData.occupation || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Telephone No.:</label>
                                        <p className="mb-0">{originalFormData.telephoneNo || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Policy No.:</label>
                                        <p className="mb-0">{originalFormData.policyNo || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Last Premium Payment Date:</label>
                                        <p className="mb-0">{originalFormData.lastPremiumPaymentDate || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Vehicle Details - NOT EDITABLE */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Vehicle Details</h6>
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-6">
                                        <label className="form-label">Vehicle Make:</label>
                                        <p className="mb-0">{originalFormData.vehicleMake || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">HP or CC:</label>
                                        <p className="mb-0">{originalFormData.hpOrCc || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Registered Letters/Numbers:</label>
                                        <p className="mb-0">{originalFormData.registeredLettersNumbers || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">License Category:</label>
                                        <p className="mb-0">{originalFormData.licenseCategory || 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Vehicle Purpose:</label>
                                        <p className="mb-0">{originalFormData.vehiclePurpose || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Driver Details - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Driver Details</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingDriverDetails,
                                        setIsEditingDriverDetails,
                                        () => handleSaveAdjusterRevisedData(
                                            ['driverName', 'driverAge', 'driverAddress', 'driverHoldsLicense', 'driverConvicted', 'drivingDurationThisType', 'drivingDurationOtherType', 'driverRelationship'],
                                            setIsEditingDriverDetails
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['driverName', 'driverAge', 'driverAddress', 'driverHoldsLicense', 'driverConvicted', 'drivingDurationThisType', 'drivingDurationOtherType', 'driverRelationship']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-6">
                                        <label className="form-label">Driver Name:</label>
                                        {renderInputField('driverName')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driver Age:</label>
                                        {renderInputField('driverAge', 'number')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driver Address:</label>
                                        {renderInputField('driverAddress')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driver Holds License:</label>
                                        {renderInputField('driverHoldsLicense')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driver Convicted:</label>
                                        {renderInputField('driverConvicted')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driving Duration (This Type):</label>
                                        {renderInputField('drivingDurationThisType')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driving Duration (Other Type):</label>
                                        {renderInputField('drivingDurationOtherType')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Driver Relationship:</label>
                                        {renderInputField('driverRelationship')}
                                    </div>
                                </div>
                            </div>

                            {/* Accident Details - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Accident Details</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingAccidentDetails,
                                        setIsEditingAccidentDetails,
                                        () => handleSaveAdjusterRevisedData(
                                            ['accidentDate', 'accidentTime', 'vehicleInUseWithPermission', 'exactLocation', 'descriptionOfAccident'],
                                            setIsEditingAccidentDetails
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['accidentDate', 'accidentTime', 'vehicleInUseWithPermission', 'exactLocation', 'descriptionOfAccident']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-6">
                                        <label className="form-label">Accident Date:</label>
                                        {renderInputField('accidentDate', 'date')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Accident Time:</label>
                                        {renderInputField('accidentTime', 'time')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Vehicle In Use With Permission:</label>
                                        {renderInputField('vehicleInUseWithPermission')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Exact Location:</label>
                                        {renderInputField('exactLocation')}
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Description of Accident:</label>
                                        {renderInputField('descriptionOfAccident', 'textarea', 3)}
                                    </div>
                                </div>
                            </div>

                            {/* Damage & Repair Details - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Damage & Repair Details</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingDamageRepairDetails,
                                        setIsEditingDamageRepairDetails,
                                        () => handleSaveAdjusterRevisedData(
                                            ['damageDescription', 'estimatedRepairCost', 'garageName', 'garageAddress', 'garageContact', 'vehicleInUsableCondition', 'towedAway', 'whereTowed', 'towedDate'],
                                            setIsEditingDamageRepairDetails
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['damageDescription', 'estimatedRepairCost', 'garageName', 'garageAddress', 'garageContact', 'vehicleInUsableCondition', 'towedAway', 'whereTowed', 'towedDate']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-12">
                                        <label className="form-label">Damage Description:</label>
                                        {renderInputField('damageDescription', 'textarea', 3)}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Estimated Repair Cost:</label>
                                        {renderInputField('estimatedRepairCost', 'number')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Garage Name:</label>
                                        {renderInputField('garageName')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Garage Address:</label>
                                        {renderInputField('garageAddress')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Garage Contact:</label>
                                        {renderInputField('garageContact')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Vehicle In Usable Condition:</label>
                                        {renderInputField('vehicleInUsableCondition')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Towed Away:</label>
                                        {renderInputField('towedAway')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Where Towed:</label>
                                        {renderInputField('whereTowed')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Towed Date:</label>
                                        {renderInputField('towedDate', 'date')}
                                    </div>
                                </div>
                            </div>

                            {/* Other Property Damage - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Other Property Damage</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingOtherPropertyDamage,
                                        setIsEditingOtherPropertyDamage,
                                        () => handleSaveAdjusterRevisedData(
                                            ['otherPropertyDamageDescription', 'thirdPartyName', 'thirdPartyAddress', 'thirdPartyContact', 'thirdPartyInsured', 'thirdPartyPolicyNo'],
                                            setIsEditingOtherPropertyDamage
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['otherPropertyDamageDescription', 'thirdPartyName', 'thirdPartyAddress', 'thirdPartyContact', 'thirdPartyInsured', 'thirdPartyPolicyNo']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-12">
                                        <label className="form-label">Other Property Damage Description:</label>
                                        {renderInputField('otherPropertyDamageDescription', 'textarea', 3)}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Third Party Name:</label>
                                        {renderInputField('thirdPartyName')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Third Party Address:</label>
                                        {renderInputField('thirdPartyAddress')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Third Party Contact:</label>
                                        {renderInputField('thirdPartyContact')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Third Party Insured:</label>
                                        {renderInputField('thirdPartyInsured')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Third Party Policy No.:</label>
                                        {renderInputField('thirdPartyPolicyNo')}
                                    </div>
                                </div>
                            </div>

                            {/* Injured Persons - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Injured Persons</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingInjuredPersons,
                                        setIsEditingInjuredPersons,
                                        () => handleSaveAdjusterRevisedData(
                                            ['injuredPersons', 'injuriesDescription', 'takenToHospital', 'hospitalName', 'hospitalAddress'],
                                            setIsEditingInjuredPersons
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['injuredPersons', 'injuriesDescription', 'takenToHospital', 'hospitalName', 'hospitalAddress']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-12">
                                        <label className="form-label">Injured Persons:</label>
                                        {renderInputField('injuredPersons', 'textarea', 3)}
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Injuries Description:</label>
                                        {renderInputField('injuriesDescription', 'textarea', 3)}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Taken to Hospital:</label>
                                        {renderInputField('takenToHospital')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Hospital Name:</label>
                                        {renderInputField('hospitalName')}
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Hospital Address:</label>
                                        {renderInputField('hospitalAddress', 'textarea', 3)}
                                    </div>
                                </div>
                            </div>

                            {/* Witnesses - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Witnesses</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingWitnesses,
                                        setIsEditingWitnesses,
                                        () => handleSaveAdjusterRevisedData(
                                            ['witnessName', 'witnessAddress', 'witnessContact'],
                                            setIsEditingWitnesses
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['witnessName', 'witnessAddress', 'witnessContact']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-6">
                                        <label className="form-label">Witness Name:</label>
                                        {renderInputField('witnessName')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Witness Address:</label>
                                        {renderInputField('witnessAddress')}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Witness Contact:</label>
                                        {renderInputField('witnessContact')}
                                    </div>
                                </div>
                            </div>

                            {/* Miscellaneous - EDITABLE (Shows Original, Saves Revised) */}
                            <div className="mb-4 p-3 border rounded">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-primary mb-0">Miscellaneous</h6>
                                    {isLossAdjuster && isCurrentUserAssigned && renderEditControls(
                                        isEditingMiscellaneous,
                                        setIsEditingMiscellaneous,
                                        () => handleSaveAdjusterRevisedData(
                                            ['additionalInformation'],
                                            setIsEditingMiscellaneous
                                        ),
                                        (setter, fieldNames) => handleCancelAdjusterRevisedEdit(setter, fieldNames),
                                        ['additionalInformation']
                                    )}
                                </div>
                                <div className="row g-2">
                                    <div className="col-md-12">
                                        <label className="form-label">Additional Information:</label>
                                        {renderInputField('additionalInformation', 'textarea', 3)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Assignment, Documents, Adjuster Notes, Invoices */}
                <div className="col-lg-4">
                    {/* Assignment Panel */}
                    {(isManager || isLossAdjuster) && ( // Show for Managers and Loss Adjusters
                        <div className="card shadow-sm mb-4">
                            <div className="card-header bg-primary text-white">
                                <h5 className="mb-0"><i className="ti ti-user-check me-2"></i> Assignment Details</h5>
                            </div>
                            <div className="card-body">
                                {assignmentError && <div className="alert alert-danger">{assignmentError}</div>}
                                {assignmentSuccess && <div className="alert alert-success">{assignmentSuccess}</div>}

                                {claim.assignments && claim.assignments.length > 0 ? (
                                    <>
                                        {claim.assignments.map(assignment => (
                                            <div key={assignment.id} className="mb-3 p-2 border rounded">
                                                <p className="mb-1"><strong>Assigned To:</strong> {assignment.assigned_to_user?.firstname} {assignment.assigned_to_user?.lastname}</p>
                                                <p className="mb-1"><strong>Email:</strong> {assignment.assigned_to_user?.email}</p>
                                                <p className="mb-1"><strong>Status:</strong> <span className={`badge bg-label-${assignment.status === 'pending' ? 'warning' : assignment.status === 'accepted' ? 'success' : 'danger'}`}>{assignment.status}</span></p>
                                                <p className="mb-1"><strong>Assigned On:</strong> {new Date(assignment.assigned_at).toLocaleString()}</p>
                                                {assignment.accepted_at && <p className="mb-1"><strong>Accepted On:</strong> {new Date(assignment.accepted_at).toLocaleString()}</p>}
                                                {assignment.declined_at && <p className="mb-1"><strong>Declined On:</strong> {new Date(assignment.declined_at).toLocaleString()}</p>}
                                                {assignment.notes && <p className="mb-1"><strong>Manager's Note:</strong> {assignment.notes}</p>}
                                                {assignment.assigned_user_notes && <p className="mb-1"><strong>Adjuster's Initial Note:</strong> {assignment.assigned_user_notes}</p>}

                                            </div>
                                        ))}
                                    </>
                                ) : (
                                    <p>No adjusters currently assigned to this claim.</p>
                                )}

                                {isManager && (
                                    <div className="mt-3">
                                        <button className="btn btn-sm btn-outline-primary w-100 mb-2" onClick={() => setShowAssignForm(!showAssignForm)}>
                                            <i className="ti ti-user-plus me-1"></i> {claim.assignments && claim.assignments.length > 0 ? 'Reassign Claim' : 'Assign Adjuster'}
                                        </button>
                                        {showAssignForm && (
                                            <div className="p-3 border rounded bg-light">
                                                <div className="mb-3">
                                                    <label htmlFor="adjusterSelect" className="form-label">Select Adjuster:</label>
                                                    <select
                                                        id="adjusterSelect"
                                                        className="form-select"
                                                        value={selectedAdjusterId}
                                                        onChange={(e) => setSelectedAdjusterId(e.target.value)}
                                                    >
                                                        <option value="">-- Select an Adjuster --</option>
                                                        {allAdjusters.map(adjuster => (
                                                            <option key={adjuster.id} value={adjuster.id}>
                                                                {adjuster.firstname} {adjuster.lastname} ({adjuster.email})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <button className="btn btn-primary w-100" onClick={handleAssignAdjuster}>
                                                    Assign Claim
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {isLossAdjuster && isCurrentUserAssigned && currentUserAssignment.status === 'pending' && (
                                    <div className="d-flex justify-content-center mt-3">
                                        <button className="btn btn-success me-2" onClick={() => handleAcceptDeclineAssignment('accepted')}>
                                            <i className="ti ti-check me-1"></i> Accept Assignment
                                        </button>
                                        <button className="btn btn-danger" onClick={() => handleAcceptDeclineAssignment('declined')}>
                                            <i className="ti ti-x me-1"></i> Decline Assignment
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Adjuster Revised Data Summary Panel (ONLY shows revised data) */}
                    {isLossAdjuster && isCurrentUserAssigned && Object.keys(displayRevisedData).length > 0 && (
                        <div className="card shadow-sm mb-4">
                            <div className="card-header bg-danger text-white">
                                <h5 className="mb-0"><i className="ti ti-checklist me-2"></i> Adjuster Revised Data Summary</h5>
                            </div>
                            <div className="card-body">
                                <p className="text-muted">This panel shows all data points revised by the currently assigned adjuster.</p>
                                <ul className="list-group list-group-flush">
                                    {Object.entries(displayRevisedData).map(([key, value]) => (
                                        <li key={key} className="list-group-item d-flex justify-content-between align-items-start">
                                            <strong>{formatKeyForDisplay(key)}:</strong>
                                            <span>{value || 'N/A'}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}


                    {/* Adjuster Notes */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-info text-white">
                            <h5 className="mb-0"><i className="ti ti-notes me-2"></i> Adjuster Notes</h5>
                        </div>
                        <div className="card-body">
                            {notesUpdateError && <div className="alert alert-danger">{notesUpdateError}</div>}
                            {notesUpdateSuccess && <div className="alert alert-success">{notesUpdateSuccess}</div>}
                            {!isEditingNotes ? (
                                <p className="mb-0">{currentAssignedUserNotes || 'No notes available.'}</p>
                            ) : (
                                <textarea
                                    className="form-control"
                                    rows="5"
                                    value={currentAssignedUserNotes}
                                    onChange={(e) => setCurrentAssignedUserNotes(e.target.value)}
                                ></textarea>
                            )}
                            {isLossAdjuster && isCurrentUserAssigned && (
                                <div className="d-flex justify-content-end mt-3">
                                    {!isEditingNotes ? (
                                        <button
                                            className="btn btn-sm btn-outline-info"
                                            onClick={() => setIsEditingNotes(true)}
                                            disabled={currentUserAssignment?.status === 'declined'} // Disable if assignment declined
                                        >
                                            <i className="ti ti-edit me-1"></i> Edit Notes
                                        </button>
                                    ) : (
                                        <>
                                            <button className="btn btn-sm btn-success me-2" onClick={handleUpdateAssignedUserNotes}>
                                                <i className="ti ti-device-floppy me-1"></i> Save Notes
                                            </button>
                                            <button className="btn btn-sm btn-secondary" onClick={() => setIsEditingNotes(false)}>
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                   {/* Documents Section */}
<div className="card shadow-sm mb-4">
    <div className="card-header bg-warning text-white">
        <h5 className="mb-0"><i className="ti ti-file-upload me-2"></i> Documents</h5>
    </div>
    <div className="card-body">
        {/* All Documents (uploaded by others) */}
        <div className="mb-4">
            <h6 className="text-primary mb-3">Documents</h6>
            {claim.documents && claim.documents.filter(doc => String(doc.uploader_id) !== String(currentUserId.current)).length > 0 ? (
                <ul className="list-group list-group-flush">
                    {claim.documents.filter(doc => String(doc.uploader_id) !== String(currentUserId.current)).map(doc => (
                        <li key={doc.id} className="list-group-item d-flex justify-content-between align-items-center">
                            <span>{doc.document_name}</span>
                            <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                                <i className="ti ti-download me-1"></i> Download
                            </a>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No documents uploaded by others.</p>
            )}
        </div>

        {/* My Documents (uploaded by current user) */}
        <div className="mb-4">
            <h6 className="text-primary mb-3">My Documents</h6>
            {claim.documents && claim.documents.filter(doc => String(doc.uploader_id) === String(currentUserId.current)).length > 0 ? (
                <ul className="list-group list-group-flush">
                    {claim.documents.filter(doc => String(doc.uploader_id) === String(currentUserId.current)).map(doc => (
                        <li key={doc.id} className="list-group-item d-flex justify-content-between align-items-center">
                            <span>{doc.document_name}</span>
                            <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                                <i className="ti ti-download me-1"></i> Download
                            </a>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>You haven't uploaded any documents yet.</p>
            )}
        </div>

        {isLossAdjuster && isCurrentUserAssigned && currentUserAssignment?.status !== 'declined' && (
            <div className="mt-3">
                <button className="btn btn-sm btn-outline-success w-100" onClick={() => setShowAddDocumentsForm(!showAddDocumentsForm)}>
                    <i className="ti ti-plus me-1"></i> {showAddDocumentsForm ? 'Hide Upload Form' : 'Upload New Document(s)'}
                </button>

                {showAddDocumentsForm && (
                    <form onSubmit={handleUploadDocuments} className="mt-3 p-3 border rounded bg-light">
                        {addDocumentsError && <div className="alert alert-danger">{addDocumentsError}</div>}
                        {addDocumentsSuccess && <div className="alert alert-success">{addDocumentsSuccess}</div>}
                        {newDocuments.map((doc, index) => (
                            <div key={index} className="mb-3 d-flex align-items-center">
                                <input
                                    type="file"
                                    className="form-control me-2"
                                    onChange={(e) => handleDocumentChange(index, e)}
                                    required
                                />
                                <button type="button" className="btn btn-sm btn-danger" onClick={() => handleRemoveDocumentField(index)}>
                                    <i className="ti ti-trash"></i> Remove
                                </button>
                            </div>
                        ))}
                        <button type="button" className="btn btn-sm btn-outline-secondary me-2" onClick={handleAddDocumentField}>
                            Add More Files
                        </button>
                        <button type="submit" className="btn btn-sm btn-primary">
                            Upload Selected
                        </button>
                    </form>
                )}
            </div>
        )}
    </div>
</div>
                    {/* Invoices Section */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-success text-white">
                            <h5 className="mb-0"><i className="ti ti-receipt me-2"></i> Invoices</h5>
                        </div>
                        <div className="card-body">
                            {claim.invoices && claim.invoices.length > 0 ? (
                                <div className="accordion accordion-flush" id="invoicesAccordion">
                                    {claim.invoices.map((invoice, index) => (
                                        <div className="accordion-item" key={invoice.id || `new-invoice-${index}`}>
                                            <h2 className="accordion-header" id={`heading${index}`}>
                                                <button
                                                    className="accordion-button collapsed"
                                                    type="button"
                                                    data-bs-toggle="collapse"
                                                    data-bs-target={`#collapse${index}`}
                                                    aria-expanded="false"
                                                    aria-controls={`collapse${index}`}
                                                >
                                                    Invoice #{invoice.invoice_number} ({formatAmount(invoice.total_amount)}) - {new Date(invoice.invoice_date).toLocaleDateString()}
                                                </button>
                                            </h2>
                                            <div
                                                id={`collapse${index}`}
                                                className="accordion-collapse collapse"
                                                aria-labelledby={`heading${index}`}
                                                data-bs-parent="#invoicesAccordion"
                                            >
                                                <div className="accordion-body">
                                                    <p><strong>Description:</strong> {invoice.description || 'N/A'}</p>
                                                    <h6>Breakdown:</h6>
                                                    {invoice.breakdown && invoice.breakdown.length > 0 ? (
                                                        <ul className="list-group list-group-flush">
                                                            {invoice.breakdown.map((item, itemIndex) => (
                                                                <li key={itemIndex} className="list-group-item d-flex justify-content-between align-items-center">
                                                                    <span>{item.item}</span>
                                                                    <span>{formatAmount(item.cost)}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <p>No breakdown items.</p>
                                                    )}
                                                    <p className="fw-bold mt-2">Status: <span className={`badge bg-label-${invoice.status === 'pending' ? 'warning' : invoice.status === 'paid' ? 'success' : 'secondary'}`}>{invoice.status}</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p>No invoices added yet.</p>
                            )}

                            {isLossAdjuster && isCurrentUserAssigned && currentUserAssignment?.status !== 'declined' && (
                                <div className="mt-3">
                                    <button className="btn btn-sm btn-outline-success w-100" onClick={() => setShowAddInvoicesForm(!showAddInvoicesForm)}>
                                        <i className="ti ti-plus me-1"></i> {showAddInvoicesForm ? 'Hide Invoice Form' : 'Add New Invoice(s)'}
                                    </button>

                                    {showAddInvoicesForm && (
                                        <form onSubmit={handleAddInvoices} className="mt-3 p-3 border rounded bg-light">
                                            {addInvoicesError && <div className="alert alert-danger">{addInvoicesError}</div>}
                                            {addInvoicesSuccess && <div className="alert alert-success">{addInvoicesSuccess}</div>}
                                            {newInvoices.map((invoice, invoiceIndex) => (
                                                <div key={invoiceIndex} className="mb-4 p-3 border rounded bg-white">
                                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                                        <h6>Invoice {invoiceIndex + 1}</h6>
                                                        {newInvoices.length > 1 && (
                                                            <button type="button" className="btn btn-sm btn-danger" onClick={() => removeInvoiceRow(invoiceIndex)}>
                                                                <i className="ti ti-trash"></i> Remove Invoice
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="mb-3">
                                                        <label className="form-label">Invoice Number:</label>
                                                        <input type="text" className="form-control" value={invoice.invoice_number} onChange={(e) => handleInvoiceChange(invoiceIndex, 'invoice_number', e.target.value)} required />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label className="form-label">Total Amount:</label>
                                                        <input type="number" step="0.01" className="form-control" value={invoice.total_amount} onChange={(e) => handleInvoiceChange(invoiceIndex, 'total_amount', e.target.value)} required />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label className="form-label">Description:</label>
                                                        <input type="text" className="form-control" value={invoice.description} onChange={(e) => handleInvoiceChange(invoiceIndex, 'description', e.target.value)} />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label className="form-label">Invoice Date:</label>
                                                        <input type="date" className="form-control" value={invoice.invoice_date} onChange={(e) => handleInvoiceChange(invoiceIndex, 'invoice_date', e.target.value)} required />
                                                    </div>

                                                    <h6>Breakdown Items:</h6>
                                                    {invoice.breakdown.map((item, breakdownItemIndex) => (
                                                        <div key={breakdownItemIndex} className="d-flex mb-2">
                                                            <input
                                                                type="text"
                                                                placeholder="Item"
                                                                className="form-control me-2"
                                                                value={item.item}
                                                                onChange={(e) => handleInvoiceBreakdownChange(invoiceIndex, breakdownItemIndex, 'item', e.target.value)}
                                                            />
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                placeholder="Cost"
                                                                className="form-control me-2"
                                                                value={item.cost}
                                                                onChange={(e) => handleInvoiceBreakdownChange(invoiceIndex, breakdownItemIndex, 'cost', e.target.value)}
                                                            />
                                                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeInvoiceBreakdownItem(invoiceIndex, breakdownItemIndex)}>
                                                                <i className="ti ti-x"></i>
                                                            </button>
                                                        </div>
                                                    ))}
                                                    <button type="button" className="btn btn-sm btn-outline-secondary mt-2" onClick={() => addInvoiceBreakdownItem(invoiceIndex)}>
                                                        Add Breakdown Item
                                                    </button>
                                                </div>
                                            ))}
                                            <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={addInvoiceRow}>
                                                Add Another Invoice
                                            </button>
                                            <button type="submit" className="btn btn-sm btn-success">
                                                Submit All Invoices
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClaimDetails;