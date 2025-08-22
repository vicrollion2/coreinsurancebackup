// src/pages/dashboard/underwriters/extended-policies/[id].jsx (New Page)
import DashboardLayout from "@components/layoutunderwriter"; // Assuming this path is correct
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { formatAmount } from "@components/formatAmount"; // Ensure this path is correct
import Link from "next/link"; // For "View Customer" link

// Assuming @utils/api.js exists with fetchData and API_BASE_URL
/*
export const API_BASE_URL = 'http://127.0.0.1:8000/api'; // Your actual API base URL

export const fetchData = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token"); // Get token
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch data');
  }
  return response.json();
};
*/
import { fetchData, API_BASE_URL } from "@utils/api";

const ExtendedPolicyDetailsPage = () => {
  const router = useRouter();
  const { id } = router.query; // This 'id' will be the extended policy ID

  const [extendedPolicy, setExtendedPolicy] = useState({});
  const [user, setUser] = useState({});
  const [agent, setAgent] = useState({});
  const [product, setProduct] = useState({});
  const [cover, setCover] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  // States for Payment Information
  const [paymentStatus, setPaymentStatus] = useState("pending"); // Default status
  const [methodOfPayment, setMethodOfPayment] = useState("");

  // States for Approver Selection Modal
  const [showApproverSelectionModal, setShowApproverSelectionModal] = useState(false);
  const [availableApprovers, setAvailableApprovers] = useState([]); // List of users with approval roles
  const [selectedApproverIds, setSelectedApproverIds] = useState([]); // IDs of selected approvers
  const [approverOrder, setApproverOrder] = useState({}); // Stores order for selected approvers {approverId: orderNum}
  const [approverSelectionLoading, setApproverSelectionLoading] = useState(false);

  // General purpose modal states
  const [showModal, setShowModal] = useState(false);
  const [isModalSuccess, setIsModalSuccess] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false); // For overall success messages

  // NEW STATE: For setting new extended pricing
  const [newExtendedPricing, setNewExtendedPricing] = useState('');


  // Load token once on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setAuthToken(storedToken);
    }
  }, []);

  // Function to fetch extended policy data
  const loadExtendedPolicy = useCallback(async () => {
    if (!id || !authToken) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetchData(`external-policies/${id}`, { // Use the provided endpoint
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (response?.data) {
        // IMPORTANT: Assuming response.data is an array containing the single policy object
        const policyData = Array.isArray(response.data) && response.data.length > 0 ? response.data[0] : response.data;

        setExtendedPolicy(policyData);
        setUser(policyData.user || {});
        setAgent(policyData.agent || {});
        setProduct(policyData.product || {});
        setCover(policyData.cover || {});
        setNewExtendedPricing(policyData.extended_pricing || ''); // Initialize with current pricing

        // Initialize payment status from the latest invoice if available
        if (policyData.invoices && policyData.invoices.length > 0) {
            setPaymentStatus(policyData.invoices[0].status || 'pending');
            // Assuming method_of_payment might be on invoice or just a local state
            // If it's on invoice, update here: setMethodOfPayment(policyData.invoices[0].method_of_payment || '');
        } else {
            setPaymentStatus('pending'); // Reset if no invoices
        }

      } else {
        setExtendedPolicy({});
        setUser({});
        setAgent({});
        setProduct({});
        setCover({});
        setError("Extended policy data not found.");
      }
    } catch (err) {
      console.error("Error fetching extended policy:", err);
      setError(err.message || "Failed to load extended policy data.");
      setExtendedPolicy({});
      setUser({});
      setAgent({});
      setProduct({});
      setCover({});
    } finally {
      setLoading(false);
    }
  }, [id, authToken]);

  // Fetch available approvers from the new API endpoint (reused from underwriting page)
  const fetchAvailableApprovers = useCallback(async () => {
    if (!authToken) return;
    setApproverSelectionLoading(true);
    try {
      const response = await fetchData(`roles-with-approvers`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (response?.data) {
        setAvailableApprovers(response.data);
      } else {
        setAvailableApprovers([]);
        console.warn("No approvers data received from API.");
      }
    } catch (err) {
      console.error("Error fetching available approvers:", err);
      setAvailableApprovers([]);
      setModalMessage(err.message || "Failed to load available approvers.");
      setIsModalSuccess(false);
      setShowModal(true);
    } finally {
      setApproverSelectionLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    loadExtendedPolicy();
  }, [loadExtendedPolicy]);

  // Parse policy details (for vehicles) from the JSON string
  const policyDetails = extendedPolicy.policy_details ? JSON.parse(extendedPolicy.policy_details) : [];
  // Assuming extended policies also have underwriting_actions for approvals
  const currentUnderwritingActions = extendedPolicy.underwriting_actions || [];


  // Function to open the approver selection modal (reused from underwriting page)
  const openApproverSelectionModal = () => {
    fetchAvailableApprovers(); // Fetch approvers when modal opens
    setShowApproverSelectionModal(true);
    setSelectedApproverIds([]); // Clear previous selections
    setApproverOrder({}); // Clear previous order
  };

  // Handle "Send for Approval" button click
  const handleSendForApproval = () => {
    // For extended policies, we might not have a "price below 5%" warning.
    // So, we directly open the approver selection modal.
    openApproverSelectionModal();
  };

  // NEW: handleApproverSelect function definition
  const handleApproverSelect = (approverId) => {
    setSelectedApproverIds(prev =>
      prev.includes(approverId)
        ? prev.filter(id => id !== approverId)
        : [...prev, approverId]
    );
  };

  // NEW: handleApproverOrderChange function definition
  const handleApproverOrderChange = (approverId, order) => {
    setApproverOrder(prev => ({
      ...prev,
      [approverId]: parseInt(order) // Ensure it's a number
    }));
  };

  // Function to submit the selected approvers (reused from underwriting page)
  const submitSelectedApprovers = async () => {
    if (selectedApproverIds.length === 0) {
      setModalMessage("Please select at least one approver.");
      setIsModalSuccess(false);
      setShowModal(true);
      return;
    }

    const allOrdersAssigned = selectedApproverIds.every(id => approverOrder[id] > 0);
    if (!allOrdersAssigned) {
      setModalMessage("Please set an approval order for all selected approvers.");
      setIsModalSuccess(false);
      setShowModal(true);
      return;
    }

    const orderedApprovers = selectedApproverIds
      .map(id => availableApprovers.find(a => a.id === id))
      .filter(Boolean)
      .sort((a, b) => (approverOrder[a.id] || 0) - (approverOrder[b.id] || 0));

    if (orderedApprovers.length === 0) {
        setModalMessage("No valid approvers selected or ordered.");
        setIsModalSuccess(false);
        setShowModal(true);
        return;
    }

    setShowApproverSelectionModal(false);
    setLoading(true);

    if (!authToken) {
      setModalMessage("Authentication token is missing. Please log in again.");
      setIsModalSuccess(false);
      setShowModal(true);
      setLoading(false);
      return;
    }

    // Determine the amount to send: newExtendedPricing if valid, else original extended_pricing
    const amountToSend = parseFloat(newExtendedPricing) > 0 ? parseFloat(newExtendedPricing) : parseFloat(extendedPolicy.extended_pricing || 0);


    try {
      for (let i = 0; i < orderedApprovers.length; i++) {
        const approver = orderedApprovers[i];
        const formData = new FormData();
        // IMPORTANT: Assuming your /underwriting-policy-actions endpoint
        // can handle an 'extended_policy_id' or has a unified ID for approvals.
        // If not, you might need a separate backend endpoint for extended policy approvals.
        formData.append("extended_policy_id", id); // Use extended policy ID here
        formData.append("underwriter_id", user.id); // Assuming the current user is the underwriter
        formData.append("action", "pending");
        formData.append("remarks", `Extended Policy sent for approval to ${approver.name}. Order: ${i + 1}`);
        formData.append("amount", amountToSend); // Use the determined amount here
        formData.append("approval_id", approver.id);
        formData.append("approval_order", i + 1);

        const response = await fetch(`${API_BASE_URL}/underwriting-policy-actions`, { // Reusing endpoint
          method: "POST",
          headers: { 'Authorization': `Bearer ${authToken}` },
          body: formData,
        });

        if (!response.ok) {
          const errorResult = await response.json();
          throw new Error(errorResult.message || `Failed to submit approval for approver ${approver.name}`);
        }
      }

      setModalMessage("Extended Policy approval process initiated successfully!");
      setIsModalSuccess(true);
      setShowModal(true);
      loadExtendedPolicy(); // Refresh policy data
    } catch (err) {
      console.error("Error submitting extended policy approvals:", err);
      setModalMessage(err.message || "Failed to submit approval. Please try again.");
      setIsModalSuccess(false);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };


  // Handle "Send Invoice to Client" button click (adapted for extended policy)
  const handleSendInvoice = async () => {
    if (!id) {
      setModalMessage("Extended Policy ID is missing!");
      setIsModalSuccess(false);
      setShowModal(true);
      return;
    }
    if (!authToken) {
      setModalMessage("Authentication token is missing. Please log in again.");
      setIsModalSuccess(false);
      setShowModal(true);
      return;
    }

    setLoading(true); // Reusing general loading state

    // Determine the pricing to send: newExtendedPricing if valid, else original extended_pricing
    const pricingToSend = parseFloat(newExtendedPricing) > 0 ? parseFloat(newExtendedPricing) : parseFloat(extendedPolicy.extended_pricing || 0);

    const requestData = {
      extended_policy_id: id, // Use extended policy ID
      pricing: pricingToSend, // Use the determined pricing here
      // You might need a 'pricing_type' if your backend differentiates for extended policies
      // pricing_type: 'amount', // Assuming it's always an amount for extended policies
    };

    try {
      // IMPORTANT: Assuming your /invoices/send-to-client endpoint
      // can handle an 'extended_policy_id' or has a unified ID.
      // If not, you might need a separate backend endpoint for extended policy invoices.
      const response = await fetch(`${API_BASE_URL}/invoices/send-to-client`, { // Reusing endpoint
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`,
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to send invoice for extended policy");
      }

      setModalMessage(result.message || "Invoice for extended policy sent to client successfully!");
      setIsModalSuccess(true);
      setShowModal(true);
      loadExtendedPolicy(); // Refresh data
    } catch (error) {
      console.error("Error sending extended policy invoice:", error);
      setModalMessage("Failed to send extended policy invoice. " + error.message);
      setIsModalSuccess(false);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalizeExtendedCover = async () => {
    // Implement actual finalization logic for extended cover here
    // This could be another API call to mark the extended policy as 'finalized' or 'active'
    setModalMessage("Finalizing extended cover (Implementation Pending).");
    setIsModalSuccess(true);
    setShowModal(true);
  };

  // Removed handleUpdateExtendedPricing as it's no longer needed.
  // The value entered in the input will automatically be used by Send for Approval/Invoice.


  // Render loading or error states
  if (loading && !extendedPolicy.id) {
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y text-center">
          Loading extended policy data...
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y text-center text-danger">
          Error: {error}
        </div>
      </DashboardLayout>
    );
  }

  // Once data is loaded, render the full UI
  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="app-ecommerce">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
            <div>
              <h4 className="mb-1">Extended Policy Details - #{extendedPolicy.id}</h4>
              <p className="mb-0">Details for this extended policy.</p>
            </div>
            <div className="d-flex align-content-center flex-wrap gap-4">
              <button className="btn btn-outline-secondary" onClick={handleSendInvoice}>
                {loading ? ( // Reusing general loading state
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>{" "}
                    Sending...
                  </>
                ) : (
                  "Send Invoice to Client"
                )}
              </button>

              <button className="btn btn-outline-primary" onClick={handleSendForApproval}>
                {loading ? ( // Reusing general loading state
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>{" "}
                    Processing...
                  </>
                ) : (
                  "Send for Approval"
                )}
              </button>

              <button
                type="button"
                className="btn btn-success"
                onClick={handleFinalizeExtendedCover}
                disabled={loading || extendedPolicy.status !== "pending" || paymentStatus !== "paid"} // Only enable if payment is paid AND status is pending
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>{" "}
                    Finalizing...
                  </>
                ) : (
                  "Finalize Extended Cover"
                )}
              </button>
            </div>
          </div>

          <div className="row">
            {/* Left Side: Policy Details, Customer Details, Vehicle Details */}
            <div className="col-12 col-lg-8">
              {/* Extended Policy Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Extended Policy Information</h5> {/* Changed title */}
                </div>
                <div className="card-body">
                  <div className="mb-3"><strong>Policy Type:</strong> {product.description || "N/A"}</div>
                  <div className="mb-3"><strong>Product Name:</strong> {product.name || "N/A"}</div>
                  <div className="mb-3"><strong>Cover Type:</strong> {cover.cover_type || "N/A"}</div>
                  <div className="mb-3"><strong>Extended Cover Amount:</strong> ₦{formatAmount(extendedPolicy.extended_cover || 0)}</div>
                  <div className="mb-3"><strong>Extended Pricing:</strong> ₦{formatAmount(extendedPolicy.extended_pricing || 0)}</div>
                  <div className="mb-3"><strong>Current Status:</strong> <span className={`badge bg-label-${
                                extendedPolicy.status === 'pending' ? 'warning' :
                                extendedPolicy.status === 'active' ? 'success' : 'danger'
                            }`}>{extendedPolicy.status?.replace(/_/g, ' ').toUpperCase() || 'N/A'}</span></div>
                   <div className="mb-3"><strong>Created At:</strong> {new Date(extendedPolicy.created_at).toLocaleString()}</div>
                </div>
              </div>

              {/* Customer and Agent Details in Tabs */}
              <div className="card mb-4">
                <div className="card-header pb-0">
                  <ul className="nav nav-tabs card-header-tabs" id="myExtendedPolicyTab" role="tablist">
                    <li className="nav-item">
                      <button className="nav-link active" id="ext-customer-tab" data-bs-toggle="tab" data-bs-target="#extCustomerDetails" type="button" role="tab" aria-controls="extCustomerDetails" aria-selected="true">Customer Details</button>
                    </li>
                    <li className="nav-item">
                      <button className="nav-link" id="ext-agent-tab" data-bs-toggle="tab" data-bs-target="#extAgentDetails" type="button" role="tab" aria-controls="extAgentDetails" aria-selected="false">Agent Details</button>
                    </li>
                  </ul>
                </div>
                <div className="card-body">
                  <div className="tab-content" id="myExtendedPolicyTabContent">
                    <div className="tab-pane fade show active" id="extCustomerDetails" role="tabpanel" aria-labelledby="ext-customer-tab">
                      {Object.values(user).some((value) => value !== null) ? (
                        <div className="row">
                          <div className="col-md-6 mb-3"><strong>Full Name:</strong> <p>{`${user.firstname || ''} ${user.lastname || ''}`}</p></div>
                          <div className="col-md-6 mb-3"><strong>Email:</strong> <p>{user.email || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Phone:</strong> <p>{user.phone || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>User Type:</strong> <p>{user.user_type || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Address:</strong> <p>{user.address || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Location:</strong> <p>{user.location || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>State:</strong> <p>{user.state || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Country:</strong> <p>{user.country || 'N/A'}</p></div>
                          <div className="col-12">
                             <Link href={`/customers/${user.id}`} className="btn btn-sm btn-outline-primary">View Full Customer Profile</Link>
                          </div>
                        </div>
                      ) : (
                        <p>Customer details not available.</p>
                      )}
                    </div>
                    <div className="tab-pane fade" id="extAgentDetails" role="tabpanel" aria-labelledby="ext-agent-tab">
                      {Object.values(agent).some((value) => value !== null) ? (
                        <div className="row">
                          <div className="col-md-6 mb-3"><strong>Full Name:</strong> <p>{`${agent.firstname || ''} ${agent.lastname || ''}`}</p></div>
                          <div className="col-md-6 mb-3"><strong>Email:</strong> <p>{agent.email || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Phone:</strong> <p>{agent.phone || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Agent Code:</strong> <p>{agent.agent_code || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>User Type:</strong> <p>{agent.user_type || 'N/A'}</p></div>
                          <div className="col-md-6 mb-3"><strong>Address:</strong> <p>{agent.address || 'N/A'}</p></div>
                           <div className="col-12">
                             <Link href={`/agents/${agent.id}`} className="btn btn-sm btn-outline-info">View Full Agent Profile</Link>
                          </div>
                        </div>
                      ) : (
                        <p>Agent details not available.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>


              {/* Vehicle Details Section */}
              {policyDetails.length > 0 && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Vehicle Details</h5>
                  </div>
                  <div className="card-body">
                    {policyDetails.map((policyDetail, index) => (
                      <div key={index} className="mb-4 pb-2 border-bottom">
                        <h6 className="fw-bold">Vehicle #{index + 1}</h6>
                        <div className="row">
                          <div className="col-md-6 mb-2"><strong>Registration No:</strong> <p>{policyDetail.registrationNo || "N/A"}</p></div>
                          <div className="col-md-6 mb-2"><strong>Model:</strong> <p>{policyDetail.model || "N/A"}</p></div>
                          <div className="col-md-6 mb-2"><strong>Color:</strong> <p>{policyDetail.color || "N/A"}</p></div>
                          <div className="col-md-6 mb-2"><strong>Year:</strong> <p>{policyDetail.year || "N/A"}</p></div>
                          <div className="col-md-6 mb-2"><strong>Engine Number:</strong> <p>{policyDetail.engineNumber || "N/A"}</p></div>
                          <div className="col-md-6 mb-2"><strong>Chassis Number:</strong> <p>{policyDetail.chasisNumber || "N/A"}</p></div>
                          <div className="col-md-6 mb-2"><strong>Vehicle Price:</strong> <p>₦{formatAmount(policyDetail.vehiclePrice || 0)}</p></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Side Cards */}
            <div className="col-12 col-lg-4">

              {/* Pricing Information (adapted for extended policy) */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Pricing Information</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <strong>Extended Cover:</strong> ₦{formatAmount(extendedPolicy.extended_cover || 0)}
                  </div>
                  <div className="mb-3">
                    <strong>Current Extended Pricing:</strong> ₦{formatAmount(extendedPolicy.extended_pricing || 0)}
                  </div>
                  <p className="text-muted small">These are the fixed cover and pricing amounts for this extended policy.</p>

                  <div className="mt-4 border-top pt-3">
                    <h6>Set New Extended Pricing</h6>
                    <div className="input-group mb-3">
                      <span className="input-group-text">₦</span>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Enter new pricing amount"
                        value={newExtendedPricing}
                        onChange={(e) => setNewExtendedPricing(e.target.value)}
                      />
                    </div>
                    {/* Removed the Update Pricing button */}
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Payment Information</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <label htmlFor="paymentStatus" className="form-label">Status</label>
                    <select
                      id="paymentStatus"
                      className="form-select"
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="under_approval">Under Approval</option>
                      <option value="paid">Paid</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {paymentStatus === "paid" && (
                    <div className="mt-3">
                      <label htmlFor="methodOfPayment" className="form-label">Method of Payment</label>
                      <select
                        id="methodOfPayment"
                        className="form-select"
                        value={methodOfPayment}
                        onChange={(e) => setMethodOfPayment(e.target.value)}
                      >
                        <option value="">Select Method</option>
                        <option value="Cash">Cash</option>
                        <option value="Transfer">Transfer</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>

               {/* Approval Process - UPDATED TO DISPLAY DYNAMIC ACTIONS */}
<div className="card mb-4">
  <div className="card-header">
    <h5 className="card-title mb-0">Approval Process History</h5>
  </div>
  <div className="card-body">
    {currentUnderwritingActions.length === 0 ? (
      <p>No approval actions recorded yet.</p>
    ) : (
      <ul className="list-unstyled mb-0">
        {currentUnderwritingActions
          .sort((a, b) => (a.approval_order || 0) - (b.approval_order || 0))
          .map((action, index) => {
            const match = action.remarks?.match(/Policy sent for approval to (.+?) \(.+?\)\. Order: \d+/);
            const approverName = match ? match[1] : 'N/A';

            return (
              <li key={action.id || index} className="mb-2 pb-2 border-bottom">
                <div>
                  <strong>Action:</strong> {action.action} <br />
                  <strong>Approver:</strong> {approverName} <br />
                  <strong>Remarks:</strong> {action.remarks} <br />
                  {action.approval_id && (
                    <>
                      <strong>Approver ID:</strong> {action.approval_id} <br />
                    </>
                  )}
                  {action.approval_order && (
                    <>
                      <strong>Order:</strong> {action.approval_order} <br />
                    </>
                  )}
                  <strong>Date:</strong> {new Date(action.created_at).toLocaleString()}
                </div>
              </li>
            );
          })}
      </ul>
    )}

    {extendedPolicy.approvals && extendedPolicy.approvals.length > 0 && (
      <div className="mt-3">
        <h6>Overall Policy Approvals:</h6>
        <ul className="list-unstyled small">
          {extendedPolicy.approvals.map((approval, idx) => (
            <li key={idx}>
              <strong>{approval.type || 'Approval'}:</strong> {approval.status} by{' '}
              {approval.approver_name || 'N/A'} on {new Date(approval.created_at).toLocaleDateString()}
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
</div>

              {/* Invoices Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Invoices Information</h5>
                </div>
                <div className="card-body">
                  {extendedPolicy.invoices && extendedPolicy.invoices.length > 0 ? (
                    extendedPolicy.invoices.map((invoice) => (
                      <div key={invoice.id} className="mb-3 pb-2 border-bottom">
                        <p><strong>Invoice ID:</strong> {invoice.id}</p>
                        <p>
                          <strong>Customer Suggested Price Rate:</strong>
                          {invoice.suggested_price_rate === "0.00" || !invoice.suggested_price_rate ? (
                            " No rate suggested yet"
                          ) : (
                            ` ₦${formatAmount(invoice.suggested_price_rate)}`
                          )}
                        </p>
                        <p><strong>New Price Rate:</strong> ₦{formatAmount(invoice.new_price_rate)}</p>
                        {invoice.remarks && <p><strong>Remarks:</strong> {invoice.remarks}</p>}
                        <p><strong>Created At:</strong> {new Date(invoice.created_at).toLocaleString()}</p>
                        <p><strong>Status:</strong> <span className={`badge ${
                                invoice.status === 'Paid' ? 'bg-label-success' : 'bg-label-warning'
                            }`}>{invoice.status}</span></p>
                      </div>
                    ))
                  ) : (
                    <p>No invoices available for this extended policy.</p>
                  )}
                </div>
              </div>

                {/* Summary for Extended Policy */}
                <div className="card mb-4">
                    <div className="card-header">
                    <h5 className="card-title mb-0">Extended Policy Summary</h5>
                    </div>
                    <div className="card-body">
                    <p>Overall summary and remarks about this extended policy.</p>
                    {/* Add more dynamic content here based on extendedPolicy.summary or other derived data */}
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Approver Selection Modal (Reused) */}
        {showApproverSelectionModal && (
            <div className="modal show d-flex justify-content-center align-items-center" style={{ display: "block", background: "rgba(0,0,0,0.5)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%" }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content shadow-lg">
                  <div className="modal-header bg-info text-white">
                    <h5 className="modal-title">Select Approvers</h5>
                    <button type="button" className="btn-close btn-close-white" onClick={() => setShowApproverSelectionModal(false)} aria-label="Close"></button>
                  </div>
                  <div className="modal-body">
                    {approverSelectionLoading ? (
                      <div className="text-center">Loading approvers...</div>
                    ) : availableApprovers.length > 0 ? (
                      <div>
                        <p>Select the users who need to approve this policy and set their approval order.</p>
                        <table className="table table-bordered table-striped mt-3">
                          <thead>
                            <tr>
                              <th>Select</th>
                              <th>Approver Name</th>
                              <th>Role</th>
                              <th>Approval Order</th>
                            </tr>
                          </thead>
                          <tbody>
                            {availableApprovers.map(approver => (
                              <tr key={approver.id}>
                                <td>
                                  <input
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={selectedApproverIds.includes(approver.id)}
                                    onChange={() => handleApproverSelect(approver.id)}
                                  />
                                </td>
                                <td>{approver.name}</td>
                                <td>{approver.role}</td>
                                <td>
                                  {selectedApproverIds.includes(approver.id) && (
                                    <select
                                      className="form-select form-select-sm"
                                      value={approverOrder[approver.id] || ''}
                                      onChange={(e) => handleApproverOrderChange(approver.id, e.target.value)}
                                    >
                                      <option value="">Order</option>
                                      {selectedApproverIds.map((_, index) => (
                                        <option key={index + 1} value={index + 1}>
                                          {index + 1}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-center text-muted">No eligible approvers found.</p>
                    )}
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={() => setShowApproverSelectionModal(false)}>Cancel</button>
                    <button
                      className="btn btn-primary"
                      onClick={submitSelectedApprovers}
                      disabled={selectedApproverIds.length === 0 || !Object.values(approverOrder).every(order => order > 0 && Object.keys(approverOrder).length === selectedApproverIds.length)}
                    >
                      Submit Approval Request
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* General Purpose Modal (for success/error messages) */}
          <div className={`modal fade ${showModal ? "show d-block" : ""}`} tabIndex="-1" role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className={`modal-header ${isModalSuccess ? "bg-success text-white" : "bg-danger text-white"}`}>
                  <h5 className="modal-title">{isModalSuccess ? "Success" : "Error"}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)} aria-label="Close">
                  </button>
                </div>
                <div className="modal-body">
                  <p>{modalMessage}</p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                </div>
              </div>
            </div>
         

          {/* Success Modal (specific for final process initiation) */}
          {showSuccessModal && (
            <div className="modal show d-flex justify-content-center align-items-center" style={{ display: "block", background: "rgba(0,0,0,0.5)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%" }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content shadow-lg">
                  <div className="modal-header bg-success text-white">
                    <h5 className="modal-title">Success</h5>
                    <button type="button" className="btn-close" onClick={() => setShowSuccessModal(false)} aria-label="Close"></button>
                  </div>
                  <div className="modal-body">
                    <p>Process initiated successfully!</p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-success" onClick={() => setShowSuccessModal(false)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </DashboardLayout>
  );
};

export default ExtendedPolicyDetailsPage;