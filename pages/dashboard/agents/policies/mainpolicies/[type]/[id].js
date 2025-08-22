import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "@utils/api";
import { useRouter } from 'next/router'; // CHANGED: from 'next/navigation' to 'next/router'
import { getToken, getIsAdmin } from "@utils/auth";

const PolicyDetailsPage = () => { // REMOVED: the policyNo prop
  const [policyData, setPolicyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // CHANGED: Use useRouter and get parameters from query
  const router = useRouter();
  const { id } = router.query; // Get policy number from URL parameter
  const policyNo = id; // Use id as policyNo

  useEffect(() => {
    setToken(getToken());
    setIsAdmin(getIsAdmin());
  }, []);

  useEffect(() => {
    // CHANGED: Wait for router to be ready
    if (!router.isReady) return;

    if (!policyNo || !token) {
      console.log(policyNo)
      const errorMessage = !policyNo ? "Policy number is missing." : "Authentication token is missing.";
      setError(errorMessage);
      setLoading(false);
      return;
    }

    const fetchPolicyDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/policies/${policyNo}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setPolicyData(data?.policy || null);
        console.log(data);
      } catch (error) {
        console.error("Error fetching policy details:", error);
        setError("Failed to fetch policy details.");
      } finally {
        setLoading(false);
      }
    };

    if (policyNo) {
      fetchPolicyDetails();
    }
  }, [policyNo, token, router.isReady]); // ADDED: router.isReady to dependencies

  const handleStatusUpdate = async () => {
    if (!isAdmin || policyData?.status !== "pending") return;

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/policies/${policyNo}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "active" }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setPolicyData({ ...policyData, status: data.policy.status });
      alert("Policy status updated to active.");
    } catch (error) {
      console.error("Error updating policy status:", error);
      alert("Failed to update policy status.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Function to format field names for display
  const formatFieldName = (fieldName) => {
    return fieldName
      .split(/[_ ]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Function to render policy details in a structured way
  const renderPolicyDetailsContent = () => {
    if (!policyData?.policy_details) return <p className="text-muted mb-0">No details available</p>;

    try {
      let details = policyData.policy_details;
      let isArray = false;

      // Parse policy_details if it's a string
      if (typeof details === 'string') {
        details = JSON.parse(details);
        isArray = Array.isArray(details);
      } else {
        isArray = Array.isArray(details);
      }

      // Handle array format (web policies)
      if (isArray && details.length > 0) {
        return (
          <div className="row g-2">
            {details.map((item, index) => (
              <div key={index} className="col-12 mt-2 pt-2 border-top">
                <small className="text-muted d-block mb-1">Vehicle {index + 1}</small>
                <div className="row g-2">
                  {Object.entries(item).map(([key, value]) => {
                    if (key === 'id' || key === 'policyNumber' || key === 'insurer') return null;
                    return (
                      <div key={key} className="col-6">
                        <small className="text-muted d-block">{formatFieldName(key)}</small>
                        <span className="fw-semibold">{value || "N/A"}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        );
      }

      // Handle object format (mobile app policies)
      if (!isArray && typeof details === 'object') {
        return (
          <div className="row g-2">
            {Object.entries(details).map(([key, value]) => {
              if (key === 'vehicle_details' || typeof value === 'object') return null;
              return (
                <div key={key} className="col-6">
                  <small className="text-muted d-block">{formatFieldName(key)}</small>
                  <span className="fw-semibold">{value || "N/A"}</span>
                </div>
              );
            })}
            {details.vehicle_details && typeof details.vehicle_details === 'object' && (
              <div className="col-12 mt-2 pt-2 border-top">
                <small className="text-muted d-block mb-1">Vehicle Details</small>
                <div className="row g-2">
                  {Object.entries(details.vehicle_details).map(([key, value]) => (
                    <div key={key} className="col-6">
                      <small className="text-muted d-block">{formatFieldName(key)}</small>
                      <span className="fw-semibold">{value || "N/A"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      // Fallback for invalid or unparseable data
      return <p className="text-muted mb-0">{JSON.stringify(details)}</p>;
    } catch (e) {
      console.error("Error parsing policy details:", e);
      return <p className="text-muted mb-0">{policyData.policy_details}</p>;
    }
  };

  // CHANGED: Wait for router to be ready
  if (!router.isReady) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: '2.5rem', height: '2.5rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="text-primary">Initializing...</h4>
        </div>
      </div>
    );
  }

  if (!policyNo) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="card shadow-sm border-0" style={{ maxWidth: '500px' }}>
          <div className="card-body p-4 text-center">
            <div className="text-danger mb-3">
              <i className="bi bi-exclamation-circle display-4"></i>
            </div>
            <h3 className="card-title text-danger">Policy Number Missing</h3>
            <p className="card-text">Please provide a valid policy number to view details.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: '2.5rem', height: '2.5rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="text-primary">Loading Policy Information</h4>
          <p className="text-muted">Please wait while we fetch your policy details</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="card shadow-sm border-0" style={{ maxWidth: '500px' }}>
          <div className="card-body p-4 text-center">
            <div className="text-danger mb-3">
              <i className="bi bi-x-circle display-4"></i>
            </div>
            <h3 className="card-title text-danger">Error Loading Policy</h3>
            <p className="card-text">{error}</p>
            <button
              onClick={() => router.back()}
              className="btn btn-primary mt-3"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!policyData) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="card shadow-sm border-0" style={{ maxWidth: '500px' }}>
          <div className="card-body p-4 text-center">
            <div className="text-warning mb-3">
              <i className="bi bi-search display-4"></i>
            </div>
            <h3 className="card-title">Policy Not Found</h3>
            <p className="card-text">We could not find any policy with the provided number.</p>
            <button
              onClick={() => router.back()}
              className="btn btn-primary mt-3"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isPending = policyData?.status === 'pending';
  const isActive = policyData?.status === 'active';
  const isTransactionSuccessful = policyData?.transactions?.some(
    (tx) => tx.payment_status?.toUpperCase() === 'SUCCESSFUL'
  );

  const renderPolicyDetails = () => (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-file-text me-2"></i>
          Policy Information
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-6">
            <small className="text-muted d-block">Policy Number</small>
            <span className="fw-semibold">{policyData.policy_no}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Status</small>
            <span className={`badge ${policyData.status === "active" ? "bg-success" : policyData.status === "pending" ? "bg-warning" : "bg-danger"}`}>
              {policyData.status}
            </span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Start Date</small>
            <span className="fw-semibold">{policyData.start_date}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">End Date</small>
            <span className="fw-semibold">{policyData.end_date}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Cover Price</small>
            <span className="fw-semibold">₦{policyData.cover_price}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Premium</small>
            <span className="fw-semibold">₦{policyData.premium}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Total Price</small>
            <span className="fw-semibold">₦{policyData.total_price}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">NAICOM Number</small>
            <span className="fw-semibold">{policyData.naicom_no || "N/A"}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Is Renewal</small>
            <span className="fw-semibold">{policyData.is_renewal ? "Yes" : "No"}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPolicyDetailsBox = () => (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-info-circle me-2"></i>
          Policy Details
        </h6>
      </div>
      <div className="card-body p-3">
        {renderPolicyDetailsContent()}
      </div>
    </div>
  );

  const renderProductInformation = () => policyData.product && (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-box me-2"></i>
          Product Information
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-6">
            <small className="text-muted d-block">Product ID</small>
            <span className="fw-semibold">{policyData.product.id}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Name</small>
            <span className="fw-semibold">{policyData.product.name}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Category</small>
            <span className="fw-semibold">{policyData.product.category_name || "N/A"}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Insurance Type</small>
            <span className="fw-semibold">{policyData.product.parent_name || "N/A"}</span>
          </div>
          <div className="col-12">
            <small className="text-muted d-block">Insurance Product</small>
            <span className="fw-semibold">{policyData.product.grandparent_name || "N/A"}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCoverInformation = () => policyData.cover && (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-shield me-2"></i>
          Cover Information
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-6">
            <small className="text-muted d-block">Cover ID</small>
            <span className="fw-semibold">{policyData.cover.id}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Cover Name</small>
            <span className="fw-semibold">{policyData.cover.name || "N/A"}</span>
          </div>
        </div>
      </div>
    </div>
  );

 

  const renderUserInformation = () => policyData.user && (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-person me-2"></i>
          Policy Holder
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-6">
            <small className="text-muted d-block">User ID</small>
            <span className="fw-semibold">{policyData.user.id}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Name</small>
            <span className="fw-semibold">{policyData.user.name}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Email</small>
            <span className="fw-semibold">{policyData.user.email}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Phone</small>
            <span className="fw-semibold">{policyData.user.phone || "N/A"}</span>
          </div>
          <div className="col-12">
            <small className="text-muted d-block">User Type</small>
            <span className="fw-semibold">{policyData.user.user_type || "N/A"}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAgentInformation = () => policyData.agent && (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-person-badge me-2"></i>
          Agent Information
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-6">
            <small className="text-muted d-block">Agent ID</small>
            <span className="fw-semibold">{policyData.agent.id}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">First Name</small>
            <span className="fw-semibold">{policyData.agent.firstname}</span>
          </div>
          <div className="col-12">
            <small className="text-muted d-block">Last Name</small>
            <span className="fw-semibold">{policyData.agent.lastname}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTransactionInformation = () => policyData.transactions && policyData.transactions.length > 0 && (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-credit-card me-2"></i>
          Transaction Information
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          {policyData.transactions.map((transaction) => (
            <div key={transaction.id} className="col-12 mb-3 pb-2 border-bottom">
              <div className="row g-2">
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">Transaction ID</small>
                  <span className="fw-semibold">{transaction.id}</span>
                </div>
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">Payment Status</small>
                  <span className="fw-semibold">{transaction.payment_status || "N/A"}</span>
                </div>
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">Amount</small>
                  <span className="fw-semibold">₦{transaction.amount}</span>
                </div>
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">Method</small>
                  <span className="fw-semibold">{transaction.method || "N/A"}</span>
                </div>
                <div className="col-6 col-md-6">
                  <small className="text-muted d-block">Reference</small>
                  <span className="fw-semibold">{transaction.reference || "N/A"}</span>
                </div>
                <div className="col-6 col-md-6">
                  <small className="text-muted d-block">Transaction Reference</small>
                  <span className="fw-semibold">{transaction.transaction_reference || "N/A"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const handlePrintPolicyDocument = () => {
    console.log(`Printing policy document for policy ${policyNo}`);
  };

  const handlePrintCertificate = () => {
    console.log(`Printing policy certificate for policy ${policyNo}`);
  };

  const handlePayNow = () => {
    alert(`Initiating payment for policy ${policyNo}`);
  };

  return (
    <div className="min-h-screen py-4">
      <div className="container">
        <div className="row mb-3">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <h2 className="h4 mb-0">Policy Details</h2>
                <small className="text-muted">Policy number: {policyNo}</small>
              </div>
              <div className="d-flex gap-2">
                {!isActive && !isPending && isTransactionSuccessful && (
                  <button
                    onClick={handlePayNow}
                    className="btn btn-success"
                  >
                    Pay Now
                  </button>
                )}
                <button
                  onClick={handlePrintPolicyDocument}
                  className="btn btn-primary"
                  disabled={isPending && isTransactionSuccessful}
                >
                  Print Policy Document
                </button>
                <button
                  onClick={handlePrintCertificate}
                  className="btn btn-info"
                  disabled={isPending && isTransactionSuccessful}
                >
                  Print Certificate
                </button>
                {isAdmin && policyData.status === "pending" && (
                  <button
                    onClick={handleStatusUpdate}
                    disabled={isUpdating}
                    className={`btn ${isUpdating ? "btn-secondary" : "btn-success"}`}
                  >
                    {isUpdating ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        Activate Policy
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={() => router.back()}
                  className="btn btn-outline-primary"
                >
                  <i className="bi bi-arrow-left me-1"></i>
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-md-6">
            {renderPolicyDetails()}
          </div>
          <div className="col-md-6">
            {renderPolicyDetailsBox()}
          </div>
          <div className="col-md-6">
            {renderProductInformation()}
          </div>
          <div className="col-md-6">
            {renderUserInformation()}
          </div>
          <div className="col-md-6">
            {renderCoverInformation()}
          </div>
          <div className="col-md-6">
            {renderAgentInformation()}
          </div>
          <div className="col-12">
            {renderTransactionInformation()}
          </div>
        </div>
      </div>

      <style jsx>{`
        .card {
          transition: transform 0.2s;
        }
        .card:hover {
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};

export default PolicyDetailsPage;