import DashboardLayout from "@components/layoutunderwriter"; // Assuming this path is correct
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { formatAmount } from "@components/formatAmount"; // Ensure this path is correct
import Image from "next/image"; // For optimized image handling
import Link from "next/link"; // For "View Customer" link
import { fetchData, API_BASE_URL } from "@utils/api";

const ManageUnderwriting = () => {
  const router = useRouter();
  const { id } = router.query;

  const [policies, setPolicies] = useState({});
  const [user, setUser] = useState({});
  const [agent, setAgent] = useState({}); // New state for agent details
  const [loading, setLoading] = useState(true); // Initial loading state
  const [error, setError] = useState(null); // State for API errors

  const [selectedImage, setSelectedImage] = useState(null); // For image lightbox
  const [loadingInvoice, setLoadingInvoice] = useState(false);

  const [pricePercentage, setPricePercentage] = useState(5);
  const [customPriceAmount, setCustomPriceAmount] = useState(''); // New state for custom amount
  const [pricingMethod, setPricingMethod] = useState('percentage'); // 'percentage' or 'amount'

  const [showPriceDropdowns, setShowPriceDropdowns] = useState(false);
  const [priceDetails, setPriceDetails] = useState([]); // Array to hold individual prices (if applicable)

  const [showApprovalModal, setShowApprovalModal] = useState(false); // Warning modal for low price
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [methodOfPayment, setMethodOfPayment] = useState("");

  const [showModal, setShowModal] = useState(false); // General purpose modal
  const [isModalSuccess, setIsModalSuccess] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  // Authentication token state
  const [authToken, setAuthToken] = useState(null);
  // State for success modal
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // States for Approver Selection Modal
  const [showApproverSelectionModal, setShowApproverSelectionModal] = useState(false);
  const [availableApprovers, setAvailableApprovers] = useState([]); // List of users with approval roles
  const [selectedApproverIds, setSelectedApproverIds] = useState([]); // IDs of selected approvers
  const [approverOrder, setApproverOrder] = useState({}); // Stores order for selected approvers
  const [approverSelectionLoading, setApproverSelectionLoading] = useState(false);

  // Load token once on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setAuthToken(storedToken);
    }
  }, []);

  // Function to fetch policies data
  const loadPolicies = useCallback(async () => {
    if (!id || !authToken) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetchData(`underwriting-policies/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (response?.data) {
        setPolicies(response.data);
        setUser(response.data.user || {});
        setAgent(response.data.agent || {});
        // Initialize priceDetails based on sum assured
        const parsedPolicyDetails = response.data.policy_details || {};
        const initialPriceDetails = [parseFloat(response.data.premium || 0)];
        setPriceDetails(initialPriceDetails);

        // Set initial payment status from the latest invoice if available
        if (response.data.invoices && response.data.invoices.length > 0) {
          setPaymentStatus(response.data.invoices[0].status || 'pending');
        }
      } else {
        setPolicies({});
        setUser({});
        setAgent({});
        setError("Policy data not found.");
      }
    } catch (err) {
      console.error("Error fetching policies:", err);
      setError(err.message || "Failed to load policy data.");
      setPolicies({});
      setUser({});
      setAgent({});
    } finally {
      setLoading(false);
    }
  }, [id, authToken]);

  // Fetch available approvers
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
    loadPolicies();
  }, [loadPolicies]);

  // Parse policy details and image batches
  const policyDetails = policies.policy_details || {};
  const imageBatches = policies.image_batches || [];
  const underwritingActions = policies.underwriting_actions || [];

  // Find specific approvals
  const mdApproval = underwritingActions.find(action => action.approval_id === "105");
  const edApproval = underwritingActions.find(action => action.approval_id === "106");

  const handleSetPrice = () => {
    if (!showPriceDropdowns) {
      // Initialize with current premium
      setPriceDetails([parseFloat(policies.premium || 0)]);
    }
    setShowPriceDropdowns(!showPriceDropdowns);
  };

  const handlePriceChange = (index, value) => {
    const updatedPrices = [...priceDetails];
    updatedPrices[index] = value;
    setPriceDetails(updatedPrices);
  };

  const openApproverSelectionModal = () => {
    fetchAvailableApprovers();
    setShowApproverSelectionModal(true);
    setSelectedApproverIds([]);
    setApproverOrder({});
  };

  const handleFinalizeUnderwriting = () => {
    const anyPriceBelowMin = priceDetails.some(price => price < (policies.premium * 0.05)); // 5% of premium
    if (anyPriceBelowMin && policies.status !== 'awaiting_approval' && policies.status !== 'approved') {
      setShowApprovalModal(true)

    } else {
      openApproverSelectionModal();
    }
  };

  const handleProceedToApproverSelectionFromWarning = () => {
    setShowApprovalModal(false);
    openApproverSelectionModal();
  };

  const handleApproverSelect = (approverId) => {
    setSelectedApproverIds(prev =>
      prev.includes(approverId)
        ? prev.filter(id => id !== approverId)
        : [...prev, approverId]
    );
  };

  const handleApproverOrderChange = (approverId, order) => {
    setApproverOrder(prev => ({
      ...prev,
      [approverId]: parseInt(order)
    }));
  };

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

    try {
      for (let i = 0; i < orderedApprovers.length; i++) {
        const approver = orderedApprovers[i];
        const formData = new FormData();
        formData.append("underwriting_policy_id", id);
        formData.append("underwriter_id", user.id);
        formData.append("action", "pending");
        formData.append("remarks", `Policy sent for approval to ${approver.name}. Order: ${i + 1}`);
        formData.append("amount", pricePercentage);
        formData.append("approval_id", approver.id);
        formData.append("approval_order", i + 1);

        const response = await fetch(`${API_BASE_URL}/underwriting-policy-actions`, {
          method: "POST",
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
          body: formData,
        });

        if (!response.ok) {
          const errorResult = await response.json();
          throw new Error(errorResult.message || `Failed to submit policy action for approver ${approver.name}`);
        }
      }

      setModalMessage("Underwriting process initiated successfully with selected approvers!");
      setIsModalSuccess(true);
      setShowModal(true);
      loadPolicies();
    } catch (err) {
      console.error("Error submitting policy actions:", err);
      setModalMessage(err.message || "Failed to submit policy actions. Please try again.");
      setIsModalSuccess(false);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSendInvoice = async () => {
    if (!id) {
      setModalMessage("Policy ID is missing!");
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

    setLoadingInvoice(true);

    let finalPricingValue;
    if (pricingMethod === 'percentage') {
      finalPricingValue = pricePercentage;
    } else {
      finalPricingValue = customPriceAmount;
    }

    const requestData = {
      underwriting_policy_id: id,
      pricing: finalPricingValue,
      pricing_type: pricingMethod,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/invoices/send-to-client`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`,
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to send invoice");
      }

      setModalMessage(result.message || "Invoice sent to client successfully!");
      setIsModalSuccess(true);
      setShowModal(true);
      loadPolicies();
    } catch (error) {
      console.error("Error sending invoice:", error);
      setModalMessage("Failed to send invoice. " + error.message);
      setIsModalSuccess(false);
      setShowModal(true);
    } finally {
      setLoadingInvoice(false);
    }
  };

  if (loading && !policies.id) {
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y text-center">
          Loading policy data...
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

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="app-ecommerce">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
            <div>
              <h4 className="mb-1">Underwriting Policy Details - #{policies.id}</h4>
              <p className="mb-0">Manage underwriting and approval for this policy.</p>
            </div>
            <div className="d-flex align-content-center flex-wrap gap-4">
              <button className="btn btn-outline-secondary" onClick={handleSendInvoice}>
                {loadingInvoice ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>{" "}
                    Sending...
                  </>
                ) : (
                  "Send Invoice to Client"
                )}
              </button>

              <button className="btn btn-outline-primary" onClick={handleFinalizeUnderwriting}>
                {loading ? (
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
                onClick={() => { /* Implement actual Finalize logic here */ }}
                disabled={loading || paymentStatus !== "paid"}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>{" "}
                    Finalizing...
                  </>
                ) : (
                  "Finalize Underwriting"
                )}
              </button>
            </div>
          </div>

          <div className="row">
            {/* Left Side: Policy Details, Customer Details, Assurance Details */}
            <div className="col-12 col-lg-8">
              {/* Chosen Policy */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Policy Details</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3"><strong>Policy:</strong> {policies.product?.description || "Life Insurance"}</div>
                  <div className="mb-3"><strong>Policy Name:</strong> {policies.product?.name || "N/A"}</div>
                  <div className="mb-3"><strong>Cover Type:</strong> {policies.cover?.cover_type || "N/A"}</div>
                  <div className="mb-3"><strong>Current Status:</strong> <span className={`badge bg-label-${
                    policies.status === 'pending' || policies.status === 'awaiting_approval' ? 'warning' :
                    policies.status === 'approved' ? 'success' : 'danger'
                  }`}>{policies.status?.replace(/_/g, ' ').toUpperCase() || 'N/A'}</span></div>
                  <div className="mb-3"><strong>Sum Assured:</strong> ₦{formatAmount(policies.sum_assured || 0)}</div>
                  <div className="mb-3"><strong>Premium:</strong> ₦{formatAmount(policies.premium || 0)}</div>
                  <div className="mb-3"><strong>Start Date:</strong> {policies.start_date || "N/A"}</div>
                  <div className="mb-3"><strong>End Date:</strong> {policies.end_date || "N/A"}</div>
                </div>
              </div>

              {/* Customer and Agent Details in Tabs */}
              <div className="card mb-4">
                <div className="card-header pb-0">
                  <ul className="nav nav-tabs card-header-tabs" id="myTab" role="tablist">
                    <li className="nav-item">
                      <button className="nav-link active" id="customer-tab" data-bs-toggle="tab" data-bs-target="#customerDetails" type="button" role="tab" aria-controls="customerDetails" aria-selected="true">Customer Details</button>
                    </li>
                    <li className="nav-item">
                      <button className="nav-link" id="agent-tab" data-bs-toggle="tab" data-bs-target="#agentDetails" type="button" role="tab" aria-controls="agentDetails" aria-selected="false">Agent Details</button>
                    </li>
                  </ul>
                </div>
                <div className="card-body">
                  <div className="tab-content" id="myTabContent">
                    <div className="tab-pane fade show active" id="customerDetails" role="tabpanel" aria-labelledby="customer-tab">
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
                    <div className="tab-pane fade" id="agentDetails" role="tabpanel" aria-labelledby="agent-tab">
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

              {/* Assurance Details */}
              {Object.keys(policyDetails).length > 0 && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Assurance Details</h5>
                  </div>
                  <div className="card-body">
                    {/* Personal Info */}
                    <div className="mb-4 pb-2 border-bottom">
                      <h6 className="fw-bold">Personal Information</h6>
                      <div className="row">
                        <div className="col-md-6 mb-2"><strong>Full Names:</strong> <p>{policyDetails.personal_info?.full_names || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Title:</strong> <p>{policyDetails.personal_info?.title || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Place of Birth:</strong> <p>{policyDetails.personal_info?.place_of_birth || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Date of Birth:</strong> <p>{policyDetails.personal_info?.date_of_birth || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Age Next Birthday:</strong> <p>{policyDetails.personal_info?.age_next_birthday || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Sex:</strong> <p>{policyDetails.personal_info?.sex || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Marital Status:</strong> <p>{policyDetails.personal_info?.marital_status || "N/A"}</p></div>
                      </div>
                    </div>

                    {/* Contact Info */}
                    <div className="mb-4 pb-2 border-bottom">
                      <h6 className="fw-bold">Contact Information</h6>
                      <div className="row">
                        <div className="col-md-6 mb-2"><strong>Postal Address:</strong> <p>{policyDetails.contact_info?.postal_address || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Residential Address:</strong> <p>{policyDetails.contact_info?.residential_address || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Telephone:</strong> <p>{policyDetails.contact_info?.telephone || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>GSM:</strong> <p>{policyDetails.contact_info?.gsm || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Email:</strong> <p>{policyDetails.contact_info?.email || "N/A"}</p></div>
                      </div>
                    </div>

                    {/* Occupation Info */}
                    <div className="mb-4 pb-2 border-bottom">
                      <h6 className="fw-bold">Occupation Information</h6>
                      <div className="row">
                        <div className="col-md-6 mb-2"><strong>Occupation:</strong> <p>{policyDetails.occupation_info?.occupation || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Employer Address:</strong> <p>{policyDetails.occupation_info?.employer_address || "N/A"}</p></div>
                      </div>
                    </div>

                    {/* Assurance Details */}
                    <div className="mb-4 pb-2 border-bottom">
                      <h6 className="fw-bold">Assurance Details</h6>
                      <div className="row">
                        <div className="col-md-6 mb-2"><strong>Type:</strong> <p>{policyDetails.assurance_details?.type?.join(", ") || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Sum Assured:</strong> <p>₦{formatAmount(policyDetails.assurance_details?.sum_assured || 0)}</p></div>
                        <div className="col-md-6 mb-2"><strong>Additional Benefit:</strong> <p>{policyDetails.assurance_details?.additional_benefit || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Commencement Date:</strong> <p>{policyDetails.assurance_details?.commencement_date || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Duration:</strong> <p>{policyDetails.assurance_details?.duration || "N/A"} years</p></div>
                        <div className="col-md-6 mb-2"><strong>Premium Payable:</strong> <p>₦{formatAmount(policyDetails.assurance_details?.premium_payable || 0)}</p></div>
                        <div className="col-md-6 mb-2"><strong>Mode of Payment:</strong> <p>{policyDetails.assurance_details?.mode_of_payment || "N/A"}</p></div>
                      </div>
                    </div>

                    {/* Beneficiary Info */}
                    <div className="mb-4 pb-2 border-bottom">
                      <h6 className="fw-bold">Beneficiary Information</h6>
                      <div className="row">
                        <div className="col-md-6 mb-2"><strong>Name:</strong> <p>{policyDetails.beneficiary_info?.name || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Age:</strong> <p>{policyDetails.beneficiary_info?.age || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Relationship:</strong> <p>{policyDetails.beneficiary_info?.relationship || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Address:</strong> <p>{policyDetails.beneficiary_info?.address || "N/A"}</p></div>
                      </div>
                    </div>

                    {/* Medical Info */}
                    <div className="mb-4 pb-2 border-bottom">
                      <h6 className="fw-bold">Medical Information</h6>
                      <div className="row">
                        <div className="col-md-6 mb-2"><strong>Other Assurances:</strong> <p>{policyDetails.medical_info?.has_other_assurances || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Doctor Name:</strong> <p>{policyDetails.medical_info?.doctor_name || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Doctor Address:</strong> <p>{policyDetails.medical_info?.doctor_address || "N/A"}</p></div>
                        <div className="col-md-6 mb-2"><strong>Last Medical Treatment:</strong> <p>{policyDetails.medical_info?.last_medical_treatment || "N/A"}</p></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side Cards */}
            <div className="col-12 col-lg-4">
              {/* Pricing Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Pricing Information</h5>
                </div>
                <div className="card-body">
                  <p>Default premium is ₦{formatAmount(policies.premium || 0)}.</p>

                  {/* Radio buttons for pricing method */}
                  <div className="mb-3">
                    <div className="form-check form-check-inline">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="pricingMethod"
                        id="priceByPercentage"
                        value="percentage"
                        checked={pricingMethod === 'percentage'}
                        onChange={() => setPricingMethod('percentage')}
                      />
                      <label className="form-check-label" htmlFor="priceByPercentage">
                        Set by Percentage
                      </label>
                    </div>
                    <div className="form-check form-check-inline">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="pricingMethod"
                        id="priceByAmount"
                        value="amount"
                        checked={pricingMethod === 'amount'}
                        onChange={() => setPricingMethod('amount')}
                      />
                      <label className="form-check-label" htmlFor="priceByAmount">
                        Set by Amount
                      </label>
                    </div>
                  </div>

                  {pricingMethod === 'percentage' && (
                    <div className="mb-3">
                      <label htmlFor="pricePercentage" className="form-label">Select Premium Percentage</label>
                      <select
                        id="pricePercentage"
                        className="form-select"
                        value={pricePercentage}
                        onChange={(e) => setPricePercentage(parseFloat(e.target.value))}
                      >
                        {[...Array(91)].map((_, index) => {
                          const value = (index + 10) / 10; // Generates 1.0, 1.1, ..., 10.0
                          return (
                            <option key={index} value={value}>
                              {value}%
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}

                  {pricingMethod === 'amount' && (
                    <div className="mb-3">
                      <label htmlFor="customPriceAmount" className="form-label">Set Custom Premium Amount</label>
                      <div className="input-group">
                        <span className="input-group-text">₦</span>
                        <input
                          type="number"
                          id="customPriceAmount"
                          className="form-control"
                          placeholder="e.g., 45000"
                          value={customPriceAmount}
                          onChange={(e) => setCustomPriceAmount(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {showPriceDropdowns && (
                    <div className="mt-3">
                      <h6>Set Premium</h6>
                      <div className="mb-3">
                        <label htmlFor="premium-price" className="form-label">
                          Premium ({pricingMethod === 'percentage' ? '%' : formatAmount(1).replace('1', '')})
                        </label>
                        {pricingMethod === 'percentage' ? (
                          <select
                            id="premium-price"
                            className="form-select"
                            value={priceDetails[0] || pricePercentage}
                            onChange={(e) => handlePriceChange(0, Number(e.target.value))}
                          >
                            {[...Array(91)].map((_, optIndex) => {
                              const value = (optIndex + 10) / 10;
                              return (
                                <option key={optIndex} value={value}>
                                  {value}%
                                </option>
                              );
                            })}
                          </select>
                        ) : (
                          <div className="input-group">
                            <span className="input-group-text">₦</span>
                            <input
                              type="number"
                              id="premium-price"
                              className="form-control"
                              value={priceDetails[0] || ''}
                              onChange={(e) => handlePriceChange(0, Number(e.target.value))}
                              placeholder="Enter premium amount"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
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

              {/* Approval Process */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Approval Process History</h5>
                </div>
                <div className="card-body">
                  {underwritingActions.length === 0 ? (
                    <p>No approval actions recorded yet.</p>
                  ) : (
                    <ul className="list-unstyled mb-0">
                      {underwritingActions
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

                  {policies.approvals && policies.approvals.length > 0 && (
                    <div className="mt-3">
                      <h6>Overall Policy Approvals:</h6>
                      <ul className="list-unstyled small">
                        {policies.approvals.map((approval, idx) => (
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
                  {policies.invoices && policies.invoices.length > 0 ? (
                    policies.invoices.map((invoice) => (
                      <div key={invoice.id} className="mb-3 pb-2 border-bottom">
                        <p><strong>Invoice ID:</strong> {invoice.id}</p>
                        <p>
                          <strong>Customer Suggested Premium:</strong>
                          {invoice.suggested_price_rate === "0.00" || !invoice.suggested_price_rate ? (
                            " No premium suggested yet"
                          ) : (
                            ` ₦${formatAmount(invoice.suggested_price_rate)}`
                          )}
                        </p>
                        <p><strong>New Premium Rate:</strong> ₦{formatAmount(invoice.new_price_rate)}</p>
                        {invoice.remarks && <p><strong>Remarks:</strong> {invoice.remarks}</p>}
                        <p><strong>Created At:</strong> {new Date(invoice.created_at).toLocaleString()}</p>
                        <p><strong>Status:</strong> <span className={`badge ${
                          invoice.status === 'Paid' ? 'bg-label-success' : 'bg-label-warning'
                        }`}>{invoice.status}</span></p>
                      </div>
                    ))
                  ) : (
                    <p>No invoices available.</p>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Summary of Underwriting</h5>
                </div>
                <div className="card-body">
                  <p>Overall summary and remarks about the underwriting process for this life assurance policy.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Image Batches */}
          <div className="row mt-4">
            <div className="col-12">
              <h5 className="mb-3">Supporting Images</h5>
            </div>
            {imageBatches.length > 0 ? (
              imageBatches.map((batch) => (
                <div key={batch.id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card shadow-sm h-100">
                    <div className="card-header bg-primary text-white text-center py-3 rounded-top">
                      <h5 className="mb-0 text-white">{batch.label}</h5>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        {batch.images.length > 0 ? (
                          batch.images.map((image, index) => (
                            <div key={index} className="col-6">
                              <a href="#" onClick={(e) => { e.preventDefault(); setSelectedImage(image); }}>
                                <Image
                                  src={image}
                                  alt={`Batch ${batch.id} - Image ${index + 1}`}
                                  width={150}
                                  height={100}
                                  layout="responsive"
                                  objectFit="cover"
                                  className="img-thumbnail rounded shadow-sm cursor-pointer"
                                />
                              </a>
                            </div>
                          ))
                        ) : (
                          <p className="text-center col-12 text-muted">No images in this batch.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12">
                <p className="text-center text-muted">No image batches found for this policy.</p>
              </div>
            )}
          </div>

          {/* Image Preview Modal */}
          {selectedImage && (
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ background: "rgba(0, 0, 0, 0.5)" }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Image Preview</h5>
                    <button type="button" className="btn-close" onClick={() => setSelectedImage(null)}></button>
                  </div>
                  <div className="modal-body text-center">
                    <Image src={selectedImage} alt="Selected" layout="responsive" width={800} height={600} objectFit="contain" className="rounded shadow" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Approval Warning Modal */}
          {showApprovalModal && (
            <div className="modal show d-flex justify-content-center align-items-center" style={{ display: "block", background: "rgba(0,0,0,0.5)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%" }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content shadow-lg">
                  <div className="modal-header bg-warning text-white">
                    <h5 className="modal-title">Approval Required</h5>
                    <button type="button" className="btn-close" onClick={() => setShowApprovalModal(false)} aria-label="Close"></button>
                  </div>
                  <div className="modal-body">
                    <p>The premium is below 5% of the default value. This policy must go through the underwriting approval process. Please select the approvers.</p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={() => setShowApprovalModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleProceedToApproverSelectionFromWarning}>Proceed to Select Approvers</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Approver Selection Modal */}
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

          {/* Success Modal */}
          {showSuccessModal && (
            <div className="modal show d-flex justify-content-center align-items-center" style={{ display: "block", background: "rgba(0,0,0,0.5)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%" }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content shadow-lg">
                  <div className="modal-header bg-success text-white">
                    <h5 className="modal-title">Success</h5>
                    <button type="button" className="btn-close" onClick={() => setShowSuccessModal(false)} aria-label="Close"></button>
                  </div>
                  <div className="modal-body">
                    <p>Underwriting process initiated successfully!</p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-success" onClick={() => setShowSuccessModal(false)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* General Purpose Modal */}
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
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManageUnderwriting;