import React, { useState, useEffect, useCallback } from 'react'; // Import useCallback
import DashboardAgent from '@components/layoutagents';
import { fetchData } from '@utils/api';
import { API_BASE_URL, API_DOCUMENT_URL } from "@utils/api";
import Link from 'next/link';
import { FaFilePdf, FaImage, FaExclamationCircle, FaUpload } from 'react-icons/fa';

const AgentProfilePage = () => {
    const [agentDetails, setAgentDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [uploadingDoc, setUploadingDoc] = useState(null);
    const [uploadError, setUploadError] = useState(null);

    // Define fetchAgentDocuments using useCallback so it can be used in useEffect and handleFileUpload
    const fetchAgentDocuments = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchData(`agent/me/documents`);
            if (data.success) {
                setAgentDetails(data.data);
            } else {
                setError(data.message || "Failed to load your document information.");
            }
        } catch (err) {
            console.error("Error fetching agent documents:", err);
            setError("Failed to load your document information. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []); // No dependencies for useCallback, as it doesn't depend on props/state that change

    useEffect(() => {
        fetchAgentDocuments();
    }, [fetchAgentDocuments]); // Add fetchAgentDocuments to useEffect's dependency array

    // Helper to format document names
    const formatDocumentName = (key) => {
        return key.replace(/_/g, ' ')
            .replace(/\b\w/g, char => char.toUpperCase());
    };

    // Helper to render document based on type
    const renderFileIcon = (fullUrl) => {
        if (!fullUrl) return null;
        const extension = fullUrl.split('.').pop().toLowerCase();
        if (['pdf'].includes(extension)) {
            return <FaFilePdf className="text-danger" size={24} />;
        } else if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension)) {
            return <FaImage className="text-primary" size={24} />;
        }
        return null;
    };

    const handleFileUpload = async (documentType, file) => {
        setUploadingDoc(documentType);
        setUploadError(null);

        if (!file) {
            setUploadError("Please select a file to upload.");
            setUploadingDoc(null);
            return;
        }

        const formData = new FormData();
        formData.append('document_type', documentType);
        formData.append('document_file', file);

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`${API_BASE_URL}/agent/documents/reupload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                await fetchAgentDocuments(); // Call the re-fetch function here
            } else {
                // If the error structure from backend is like { errors: { document_file: ["message"] } }
                const errorMessage = result.message || result.errors?.document_file?.[0] || "Failed to upload document.";
                setUploadError(errorMessage);
            }
        } catch (err) {
            console.error("Upload error:", err);
            setUploadError("An error occurred during upload.");
        } finally {
            setUploadingDoc(null);
        }
    };

    if (loading) {
        return (
            <DashboardAgent>
                <div className="content-wrapper">
                    <div className="container-xxl flex-grow-1 container-p-y">
                        <h2 className="mb-3 font-bold text-xl">My Profile & Documents</h2>
                        <p>Loading your documents...</p>
                    </div>
                </div>
            </DashboardAgent>
        );
    }

    if (error) {
        return (
            <DashboardAgent>
                <div className="content-wrapper">
                    <div className="container-xxl flex-grow-1 container-p-y">
                        <h2 className="mb-3 font-bold text-xl">My Profile & Documents</h2>
                        <p className="text-red-500">{error}</p>
                        <Link href="/dashboard/agent/policies" className="btn btn-secondary mt-3">
                            Back to Policies
                        </Link>
                    </div>
                </div>
            </DashboardAgent>
        );
    }

    if (!agentDetails || !agentDetails.agent) {
        return (
            <DashboardAgent>
                <div className="content-wrapper">
                    <div className="container-xxl flex-grow-1 container-p-y">
                        <h2 className="mb-3 font-bold text-xl">My Profile & Documents</h2>
                        <p>Agent profile data not found.</p>
                        <Link href="/dashboard/agent/policies" className="btn btn-secondary mt-3">
                            Back to Policies
                        </Link>
                    </div>
                </div>
            </DashboardAgent>
        );
    }

    const { agent, documents, issues } = agentDetails;

    const documentKeys = [
        'id_card', 'utility_bill', 'passport_photo', 'proof_of_education',
        'change_of_name', 'license_file', 'guarantor_photo', 'work_id_card',
        'guarantor_id_document', 'guarantor_utility_bill'
    ];

    const isFlaggedForReupload = (docKey) => {
        // Ensure issues.fields_to_reupload is treated as an array from the backend
        const fieldsToReupload = Array.isArray(issues?.fields_to_reupload) ? issues.fields_to_reupload : [];
        return (issues && (issues.reuploaded === false || issues.reuploaded === 0) && fieldsToReupload.includes(docKey));
    };


    return (
        <DashboardAgent>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-4 font-bold text-2xl">My Profile & Documents</h2>

                    <div className="card mb-4">
                        <div className="card-body">
                            <h5 className="card-title font-semibold mb-3">Personal Information</h5>
                            <div className="mb-2"><strong>Name:</strong> {agent.user?.firstname} {agent.user?.lastname}</div>
                            <div className="mb-2"><strong>Email:</strong> {agent.user?.email}</div>
                            <div className="mb-2"><strong>Phone:</strong> {agent.user?.phone || 'N/A'}</div>
                            <div className="mb-2"><strong>Status:</strong> {agent.approved === 1 ? <span className="badge bg-success">Approved</span> : <span className="badge bg-warning">Pending Approval</span>}</div>
                        </div>
                    </div>

                    <div className="card mb-4">
                        <div className="card-body">
                            <h5 className="card-title font-semibold mb-3">My Documents</h5>

                            {issues && (issues.reuploaded === false || issues.reuploaded === 0) && (
                                <div className="alert alert-warning d-flex align-items-center mb-4" role="alert">
                                    <FaExclamationCircle className="me-2 text-warning" size={20} />
                                    <div>
                                        <h6 className="alert-heading fw-bold mb-1">Action Required: Document Reupload!</h6>
                                        <p className="mb-0">{issues.message || "Some of your documents require reupload due to an issue."}</p>
                                        {issues.fields_to_reupload && issues.fields_to_reupload.length > 0 && (
                                            <p className="mb-0 mt-2">
                                                Please reupload the following:
                                                {issues.fields_to_reupload.map((field) => ( // Removed index as it's not used
                                                    <span key={field} className="badge bg-danger rounded-pill ms-2">
                                                        {formatDocumentName(field)}
                                                    </span>
                                                ))}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {uploadError && (
                                <div className="alert alert-danger mt-3" role="alert">
                                    {uploadError}
                                </div>
                            )}

                            <div className="row">
                                {documentKeys.map(docKey => {
                                    const relativePath = agent[docKey];
                                    // Use API_DOCUMENT_URL for the base path to documents if it's separate,
                                    // otherwise use API_BASE_URL (which usually contains the full domain)
                                    const fullUrl = relativePath ? `${API_DOCUMENT_URL}/storage/${relativePath}` : null;

                                    const documentName = formatDocumentName(docKey);
                                    const flagged = isFlaggedForReupload(docKey);

                                    return (
                                        <div className="col-md-6 mb-4" key={docKey}>
                                            <div className="d-flex align-items-center border p-3 rounded-md shadow-sm">
                                                <div className="me-3 flex-shrink-0">
                                                    {renderFileIcon(fullUrl)}
                                                </div>
                                                <div className="flex-grow-1">
                                                    <h6 className="mb-1 font-semibold">{documentName}</h6>
                                                    {fullUrl ? (
                                                        <a href={fullUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                                                            View Uploaded Document
                                                        </a>
                                                    ) : (
                                                        <span className="text-red-500 text-sm">Not Uploaded</span>
                                                    )}
                                                </div>
                                                {flagged && (
                                                    <span className="badge bg-danger rounded-pill text-xs px-2 py-1 ms-auto">
                                                        Reupload Required
                                                    </span>
                                                )}
                                                <div className="ms-3 flex-shrink-0">
                                                    <label htmlFor={`file-upload-${docKey}`} className="btn btn-sm btn-outline-primary d-flex align-items-center cursor-pointer">
                                                        <FaUpload className="me-1" />
                                                        {uploadingDoc === docKey ? 'Uploading...' : 'Upload'}
                                                        <input
                                                            id={`file-upload-${docKey}`}
                                                            type="file"
                                                            className="d-none"
                                                            onChange={(e) => handleFileUpload(docKey, e.target.files[0])}
                                                            disabled={uploadingDoc === docKey}
                                                            accept=".jpeg,.png,.pdf,.jpg"
                                                        />
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {(!issues || issues.reuploaded === true || issues.reuploaded === 1) && (
                                <p className="text-muted mt-4">
                                    All your documents are currently up to date, or previous reupload requests have been noted.
                                </p>
                            )}
                        </div>
                    </div>

                    <Link href="/dashboard/agent/policies" className="btn btn-secondary mt-3">
                        Back to Policies
                    </Link>
                </div>
            </div>
        </DashboardAgent>
    );
};

export default AgentProfilePage;