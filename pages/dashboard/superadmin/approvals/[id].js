import DashboardLayout from "@components/layout";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { API_BASE_URL, API_DOCUMENT_URL } from "@utils/api";
import { getToken } from "@utils/auth";
import Link from "next/link";
import { FaFilePdf, FaImage } from "react-icons/fa"; // Keep these if you want to use them for icons

const AgentDetails = () => {
  const router = useRouter();
  const { id } = router.query;
  const [agentDetailsData, setAgentDetailsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showReuploadMessageModal, setShowReuploadMessageModal] = useState(false);
  const [approveStatus, setApproveStatus] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reuploadDocs, setReuploadDocs] = useState({});
  const [reuploadMessage, setReuploadMessage] = useState("");
  const [showDesignationModal, setShowDesignationModal] = useState(false); // New state for designation modal
  const [selectedDesignation, setSelectedDesignation] = useState(null); // New state for selected designation

  const token = getToken();

  const fetchAgentDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/agents/${id}/documents`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(`Failed to fetch agent details: ${errorData.message || response.statusText}`);
        return;
      }

      const data = await response.json();
      setAgentDetailsData(data.data);
      setApproveStatus(data.data.agent.approved === "1");
      setReuploadDocs({}); // Clear selections on data refresh
      setReuploadMessage(""); // Clear message on data refresh
    } catch (err) {
      console.error("Error fetching agent details:", err);
      setError("Failed to fetch agent details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id || !token) {
      return;
    }
    fetchAgentDetails();
  }, [id, token]);

  const toggleReupload = (docKey) => {
    setReuploadDocs((prev) => ({
      ...prev,
      [docKey]: !prev[docKey],
    }));
  };

  const formatDocumentName = (key) => {
    return key.replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  };

  const badgeBaseStyle = {
    marginLeft: '0.75rem',
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '1rem',
    whiteSpace: 'nowrap',
  };

  const reuploadedBadgeStyle = {
    ...badgeBaseStyle,
    backgroundColor: '#D1FAE5',
    color: '#065F46',
  };

  const notReuploadedBadgeStyle = {
    ...badgeBaseStyle,
    backgroundColor: '#FEE2E2',
    color: '#991B1B',
  };

  // --- Approval Modal Handlers ---
  const handleApproveToggle = () => {
    setApproveStatus((prev) => !prev);
  };

  const handleOpenApproveModal = () => {
    setShowApproveModal(true);
    setApproveStatus(agentDetailsData?.agent?.approved === "1");
  };

  const handleCloseApproveModal = () => {
    setShowApproveModal(false);
  };

  const handleSaveApproval = async (designationId = null) => {
    setSaving(true);
    try {
      const payload = { approved: approveStatus ? 1 : 0 };
      if (designationId) {
        payload.designation_id = designationId;
      }

      const response = await fetch(`${API_BASE_URL}/admin/agents/${id}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(`Failed to update approval: ${errorData.message || response.statusText}`);
      } else {
        fetchAgentDetails();
        handleCloseApproveModal();
        handleCloseDesignationModal(); // Close designation modal after successful approval
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating approval.");
    } finally {
      setSaving(false);
    }
  };

  // --- Designation Modal Handlers ---
  const handleOpenDesignationModal = () => {
    setShowDesignationModal(true);
  };

  const handleCloseDesignationModal = () => {
    setShowDesignationModal(false);
    setSelectedDesignation(null); // Clear selection on close
  };

  const handleDesignationSelect = (id) => {
    setSelectedDesignation(id);
  };

  const handleContinueApproval = () => {
    handleSaveApproval(selectedDesignation);
  };

  // --- Reupload Message Modal Handlers ---
  const handleOpenReuploadMessageModal = () => {
    const selectedFields = Object.keys(reuploadDocs).filter((key) => reuploadDocs[key]);
    if (selectedFields.length === 0) {
      alert("Please select at least one document to mark for reupload.");
      return;
    }
    setShowReuploadMessageModal(true);
  };

  const handleCloseReuploadMessageModal = () => {
    setShowReuploadMessageModal(false);
    setReuploadMessage(""); // Clear message when closing
  };

  const handleConfirmReupload = async () => {
    setSaving(true);
    const selectedFields = Object.keys(reuploadDocs).filter((key) => reuploadDocs[key]);

    console.log(reuploadMessage);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/agents/${agentDetailsData.agent.id}/reupload-documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reupload: selectedFields,
          message: reuploadMessage // Include the message here
        }),
      });

      const result = await response.json();
      if (response.ok) {
        alert('Documents marked successfully.');
        handleCloseReuploadMessageModal();
        fetchAgentDetails(); // Re-fetch to update UI and hide controls if conditions change
      } else {
        alert(result.message || 'Failed to mark documents.');
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred.');
    } finally {
      setSaving(false);
    }
  };

  const renderDocumentDisplay = (relativePath, docKey, documentName, showReuploadControlsOverall) => {
    if (!relativePath) {
      return (
        <div
          key={docKey}
          className="mb-3 pb-3 border-b border-gray-300"
          style={{ cursor: 'default' }}
        >
          <hr className="my-3 border-gray-300" />
          <p>
            <strong>{documentName}:</strong>{" "}
            <span style={{ color: '#EF4444' }}>Not Uploaded</span>
          </p>
        </div>
      );
    }

    const fullUrl = `${API_DOCUMENT_URL}/${relativePath}`;
    let shouldShowThisDocumentsCheckbox = false;
    if (showReuploadControlsOverall) {
      shouldShowThisDocumentsCheckbox = true;
    }

    return (
      <div
        key={docKey}
        className="mb-3 pb-3 border-b border-gray-300"
        style={{ cursor: 'default' }}
      >
        <hr className="my-3 border-gray-300" />
        <p>
          <strong>{documentName}:</strong>{" "}
          <a href={fullUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            View Document
          </a>
        </p>
        {shouldShowThisDocumentsCheckbox && (
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={!!reuploadDocs[docKey]}
              onChange={() => toggleReupload(docKey)}
            />
            <span className="text-sm">Mark for Reupload</span>
          </label>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <h2 className="mb-3 font-bold text-xl">Agent Details</h2>
            <p>Loading agent details...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <h2 className="mb-3 font-bold text-xl">Agent Details</h2>
            <p className="text-red-500">{error}</p>
            <Link href="/dashboard/admin/agents" className="btn btn-secondary mt-3">
              Back to Agents
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!agentDetailsData) {
    return (
      <DashboardLayout>
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <h2 className="mb-3 font-bold text-xl">Agent Details</h2>
            <p>Agent not found.</p>
            <Link href="/dashboard/admin/agents" className="btn btn-secondary mt-3">
              Back to Agents
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const { agent, documents, issues } = agentDetailsData;
  const isLicensed = agent?.has_license === 1;
  const isApproved = agent?.approved === "1";

  let showReuploadControls = false;
  if (agent.approved === "1") {
    showReuploadControls = false;
  } else {
    if (issues) {
      showReuploadControls = (issues.reuploaded === true || issues.reuploaded === 1);
    } else {
      showReuploadControls = true;
    }
  }

  
  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2 className="mb-2 font-bold text-xl">Agent Details</h2>
          <div className="mb-3">
            <span
              className={`badge ${isLicensed ? 'bg-success' : 'bg-warning'} mr-4 pt-2 pb-2 pr-4 `} style={{ marginRight: '10px' }}
            >
              {isLicensed ? 'Licensed' : 'Not Licensed'}
            </span>
            <span
              className={`badge ${isApproved ? 'bg-success' : 'bg-warning'} ml-2 pt-2 pb-2`}
            >
              {isApproved ? 'Approved' : 'Not Approved'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title font-semibold mb-3">Personal Information</h5>
                <div className="mb-2"><strong>First Name:</strong> {agent.user?.firstname || "N/A"}</div>
                <div className="mb-2"><strong>Last Name:</strong> {agent.user?.lastname || "N/A"}</div>
                <div className="mb-2"><strong>Phone:</strong> {agent.user?.phone || "N/A"}</div>
                <div className="mb-2"><strong>Email:</strong> {agent.user?.email || "N/A"}</div>
                <div className="mb-2"><strong>Date Created:</strong> {agent.user?.created_at ? new Date(agent.user.created_at).toLocaleDateString() : "N/A"}</div>
                {agent.user?.address && <div className="mb-2"><strong>Address:</strong> {agent.user.address}</div>}
                {agent.user?.dob && <div className="mb-2"><strong>Date of Birth:</strong> {new Date(agent.user.dob).toLocaleDateString()}</div>}
                {agent.user?.next_of_kin && <div className="mb-2"><strong>Next of Kin:</strong> {agent.user.next_of_kin}</div>}
                {agent.user?.next_of_kin_phone && <div className="mb-2"><strong>Next of Kin Phone:</strong> {agent.user.next_of_kin_phone}</div>}
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h5 className="card-title font-semibold mb-3">Agent Specific Information</h5>
                {Object.keys(agent)
                  .filter(key => !['user_id', 'id', 'id_card', 'utility_bill', 'passport_photo', 'proof_of_education', 'change_of_name', 'license_file', 'guarantor_photo', 'work_id_card', 'guarantor_id_document', 'guarantor_utility_bill', 'approved_date', 'user', 'created_at', 'updated_at', 'designation_id'].includes(key))
                  .map(key => (
                    <div className="mb-2" key={key}>
                      <strong>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</strong> {agent[key] !== null ? (typeof agent[key] === 'boolean' ? (agent[key] ? 'Yes' : 'No') : agent[key].toString()) : 'N/A'}
                    </div>
                  ))}
                <div className="mb-3">
                  <strong>Has License:</strong>{" "}
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                      agent.has_license === "1" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {agent.has_license === "1" ? "Yes" : "No"}
                  </span>
                </div>
                <div className="mb-2"><strong>Approved:</strong> {agent.approved === "1" ? "Yes" : (agent.approved === 0 ? "No" : "Pending")}</div>
                {agent.approved_date && <div className="mb-2"><strong>Approved Date:</strong> {new Date(agent.approved_date).toLocaleDateString()}</div>}
                {agent.designation_id && (
                  <div className="mb-2">
                    <strong>Designation ID:</strong> {agent.designation_id}
                    {/* You might want to fetch and display the actual designation name here */}
                  </div>
                )}

                {/* Approve button - Modified to open designation modal */}
                <button
                  onClick={handleOpenDesignationModal}
                  className="btn btn-primary mt-3"
                >
                  {agent.approved === "1" ? "Update Approval" : "Approve Agent"}
                </button>
              </div>
            </div>
          </div>

          {/* Document Issues Card */}
          {issues && (
            <div className="card mb-4"> {/* Added mb-4 for spacing */}
              <div className="card-body">
                <h5 className="card-title font-semibold mb-3">Document Issues
                  {/* Badge Conditional Rendering */}
                  {issues.reuploaded === true || issues.reuploaded === 1 ? (
                    <span style={reuploadedBadgeStyle}>
                      Reuploaded
                    </span>
                  ) : (
                    <span style={notReuploadedBadgeStyle}>
                      Not Yet Reuploaded
                    </span>
                  )}
                </h5>
                <p className="mb-3 text-gray-700"><strong>Message:</strong> {issues.issue_description}</p> {/* Corrected to issue_description */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <strong>Documents:</strong>  {issues.fields_to_reupload.map((field, index) => (
                    <span key={index} className="bg-yellow-200 text-yellow-900 text-sm font-semibold px-3 py-1 rounded-full">
                      {formatDocumentName(field)}
                    </span>
                  ))}
                </div>

                {/* Display Reuploaded Documents */}
                {issues.reuploaded_document_paths && issues.reuploaded_document_paths.length > 0 && (
                  <div className="mb-4">
                    <h6 className="font-semibold mb-2">Reuploaded Documents:</h6>
                    {issues.reuploaded_document_paths.map((doc, index) => (
                      <div key={index} className="mb-2">
                        <p>
                          <strong>{formatDocumentName(doc.document_type)}:</strong>{" "}
                          <a
                            href={`${API_DOCUMENT_URL}/${doc.path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            View Document
                          </a>
                          <span className="text-sm text-gray-500 ml-2">
                            (Reuploaded: {new Date(doc.reuploaded_at).toLocaleDateString()} {new Date(doc.reuploaded_at).toLocaleTimeString()})
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {issues.resolved_at && (
                  <p className="text-sm text-gray-500">
                    Resolved On: {new Date(issues.resolved_at).toLocaleDateString()} at {new Date(issues.resolved_at).toLocaleTimeString()}
                    {issues.resolution_notes && ` (Notes: ${issues.resolution_notes})`}
                  </p>
                )}
                <p className="text-sm text-gray-500">
                  Issued On: {new Date(issues.created_at).toLocaleDateString()} at {new Date(issues.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          )}


          <div className="card">
            <div className="card-body">
              <h5 className="card-title font-semibold mb-3">Uploaded Documents</h5>


              {/* Render documents, passing the global showReuploadControls state */}
              {renderDocumentDisplay(agent.id_card, 'id_card', 'ID Card', showReuploadControls)}
              {renderDocumentDisplay(agent.utility_bill, 'utility_bill', 'Utility Bill', showReuploadControls)}
              {renderDocumentDisplay(agent.passport_photo, 'passport_photo', 'Passport Photo', showReuploadControls)}
              {renderDocumentDisplay(agent.proof_of_education, 'proof_of_education', 'Proof of Education', showReuploadControls)}
              {renderDocumentDisplay(agent.change_of_name, 'change_of_name', 'Change of Name', showReuploadControls)}
              {renderDocumentDisplay(agent.license_file, 'license_file', 'License File', showReuploadControls)}
              {renderDocumentDisplay(agent.guarantor_photo, 'guarantor_photo', 'Guarantor Photo', showReuploadControls)}
              {renderDocumentDisplay(agent.work_id_card, 'work_id_card', 'Work ID Card', showReuploadControls)}
              {renderDocumentDisplay(agent.guarantor_id_document, 'guarantor_id_document', 'Guarantor ID Document', showReuploadControls)}
              {renderDocumentDisplay(agent.guarantor_utility_bill, 'guarantor_utility_bill', 'Guarantor Utility Bill', showReuploadControls)}

              {/* Conditionally render the "Mark Selected for Reupload" button */}
              {showReuploadControls && (
                <button
                  onClick={handleOpenReuploadMessageModal}
                  className="btn btn-warning mt-4"
                >
                  Mark Selected for Reupload
                </button>
              )}


            </div>
          </div>

          <Link href="/dashboard/superadmin/approvals/agents" className="btn btn-secondary mt-3">
            Back to Agents
          </Link>
          {/* --- Designation Modal --- */}
          {showDesignationModal && (
            <div className="modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="modal-content bg-white rounded-lg shadow-lg p-6 w-96">
                <h3 className="text-xl font-semibold mb-4">Choose Designation</h3>
                <div className="mb-4">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="agency-manager"
                      name="designation"
                      value="9"
                      className="form-radio h-5 w-5 text-indigo-600"
                      onChange={() => handleDesignationSelect(9)}
                      checked={selectedDesignation === 9}
                    />
                    <label htmlFor="agency-manager" className="ml-2 text-gray-700">Agency Manager</label>
                  </div>
                  <div className="flex items-center mt-2">
                    <input
                      type="radio"
                      id="unit-manager"
                      name="designation"
                      value="10"
                      className="form-radio h-5 w-5 text-indigo-600"
                      onChange={() => handleDesignationSelect(10)}
                      checked={selectedDesignation === 10}
                    />
                    <label htmlFor="unit-manager" className="ml-2 text-gray-700">Unit Manager</label>
                  </div>
                  <div className="flex items-center mt-2">
                    <input
                      type="radio"
                      id="financial-advisor"
                      name="designation"
                      value="11"
                      className="form-radio h-5 w-5 text-indigo-600"
                      onChange={() => handleDesignationSelect(11)}
                      checked={selectedDesignation === 11}
                    />
                    <label htmlFor="financial-advisor" className="ml-2 text-gray-700">Financial Advisor</label>
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleCloseDesignationModal}
                    className="btn btn-secondary"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleContinueApproval}
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* --- Approval Modal --- */}
          {showApproveModal && (
            <div className="modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="modal-content bg-white rounded-lg shadow-lg p-6 w-96">
                <h3 className="text-xl font-semibold mb-4">Approve Agent</h3>
                <div className="flex items-center mb-4">
                  <label htmlFor="approveSwitch" className="mr-3 font-medium">
                    Approve Agent:
                  </label>
                  <input
                    id="approveSwitch"
                    type="checkbox"
                    checked={approveStatus}
                    onChange={handleApproveToggle}
                    className="toggle-checkbox w-12 h-6"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleCloseApproveModal}
                    className="btn btn-secondary"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      handleCloseApproveModal();
                      handleOpenDesignationModal(); // Open designation modal instead of direct approval
                    }}
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    Continue to Approve
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* --- Reupload Message Modal --- */}
          {showReuploadMessageModal && (
            <div className="modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="modal-content bg-white rounded-lg shadow-lg p-6 w-96">
                <h3 className="text-xl font-semibold mb-4">Provide Reupload Reason</h3>
                <div className="col-12 mb-4">
                  <label htmlFor="reuploadMessage" className="block text-sm font-medium text-gray-700 mb-2">
                    Message to Agent
                  </label>
                </div>
                <div className=" col-12 mb-4">
                  <textarea
                    id="reuploadMessage"
                    rows="7"
                    cols="25"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                    value={reuploadMessage}
                    onChange={(e) => setReuploadMessage(e.target.value)}
                    placeholder="Enter reason for reupload..."
                  ></textarea>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleCloseReuploadMessageModal}
                    className="btn btn-secondary"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmReupload}
                    className="btn btn-warning"
                    disabled={saving || !reuploadMessage.trim()} // Disable if no message
                  >
                    {saving ? "Sending..." : "Confirm Reupload"}
                  </button>
                </div>
              </div>
            </div>
          )}
            {/* Custom styles for toggle and modal content */}
            <style jsx>{`
            .modal {
              display: flex;
              justify-content: center;
              align-items: center;
            }
            .modal-content {
              position: relative;
              width: 90%; /* Adjust as needed */
              max-width: 500px; /* Maximum width */
            }
            .badge {
              display: inline-block;
              padding: 0.25em 0.6em;
              font-size: 0.75em;
              font-weight: 700;
              line-height: 1;
              text-align: center;
              white-space: nowrap;
              vertical-align: baseline;
              border-radius: 0.25rem;
            }
            .bg-success {
              background-color: #198754;
              color: white;
            }
            .bg-warning {
              background-color: #ffc107;
              color: #000;
            }
            .toggle-checkbox {
              appearance: none;
              width: 40px;
              height: 20px;
              background: #ddd;
              border-radius: 9999px;
              position: relative;
              cursor: pointer;
              outline: none;
              transition: background-color 0.2s ease-in-out;
            }

            .toggle-checkbox:checked {
              background-color: #4CAF50;
            }

            .toggle-checkbox::before {
              content: '';
              position: absolute;
              width: 16px;
              height: 16px;
              border-radius: 50%;
              background-color: white;
              top: 2px;
              left: 2px;
              transition: transform 0.2s ease-in-out;
            }

            .toggle-checkbox:checked::before {
              transform: translateX(20px);
            }
          `}</style>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AgentDetails;