import DashboardLayout from "@components/layoutunderwriter";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { fetchData, API_BASE_URL } from "@utils/api";

const ManageUnderwriting = () => {
  const [policies, setPolicies] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [loadingInvoice, setLoadingInvoice] = useState(false);
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(false);
  const [pricePercentage, setPricePercentage] = useState(5); // Default value for the first dropdown
  const [priceDetails, setPriceDetails] = useState([]); 
  const [showPriceDropdowns, setShowPriceDropdowns] = useState(false); // State to toggle price dropdowns
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  const [isApproved, setIsApproved] = useState(false); // New state for approval
  const [paymentStatus, setPaymentStatus] = useState("pending");

  const [methodOfPayment, setMethodOfPayment] = useState(""); // Stores selected payment method
  const [showMethodOfPayment, setShowMethodOfPayment] = useState(false); // Controls visibility
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isModalSuccess, setIsModalSuccess] = useState(false);
  const [modalMessage, setModalMessage] = useState("");


  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    const loadPolicies = async () => {
      try {
        const response = await fetchData(`underwriting-policies/${id}`);
        setPolicies(response?.data || {});
        setUser(response?.data?.user || {});

      
       
      } catch (error) {
        console.error("Error fetching policies:", error);
        setPolicies({});
      }
    };
    if (id) loadPolicies();
  }, [id]);

  console.log(`User Type ${user.user_type}`); 

  const imageBatches = policies.image_batches || [];

  const underwritingActions = policies.underwriting_actions || [];

  const mdApproval = underwritingActions.find(action => action.approval_id === 105);
const edApproval = underwritingActions.find(action => action.approval_id === 106);

  const policyDetails = policies.policy_details
    ? JSON.parse(policies.policy_details)
    : [];


    const policyDetailsCount = policyDetails.length;

    const handleBuyPolicy = async () => {
        setLoading(true); // Start loading
    
        console.log("Uploads Before Sending:", uploads);

    }

  

    const handleSetPrice = () => {
        // Toggle visibility of price dropdowns
        if (!showPriceDropdowns) {
          const updatedPrices = Array(policyDetailsCount).fill(pricePercentage); // Initialize the prices with default percentage
          setPriceDetails(updatedPrices);
        }
        setShowPriceDropdowns(!showPriceDropdowns); // Toggle visibility
      };
    
      const handlePriceChange = (index, value) => {
        const updatedPrices = [...priceDetails];
        updatedPrices[index] = value; // Update the price for the specific policy detail
        setPriceDetails(updatedPrices);
      };


      const handleFinalizeUnderwriting = () => {
        console.log("Button clicked: Checking conditions..."); // Debug log
    
        if (pricePercentage < 5 && !isApproved) {
          console.log("Opening approval modal"); // Debug log
          setShowApprovalModal(true); // Open modal
          return;
        }
        sendUnderwritingData(); // Proceed if conditions met
      };
    
      const sendUnderwritingData = async () => {
        console.log("Sending underwriting data..."); // Debug log
        setLoading(true);
    
        const approvals = [
            { approval_id: "105" }, // MD Approval
            { approval_id: "106" }  // ED Approval
        ];
    
        try {
            for (const approval of approvals) {
                const formData = new FormData();
                formData.append("underwriting_policy_id", id);
                formData.append("underwriter_id", user.id);
                formData.append("action", "pending");
                formData.append("remarks", "pending");
                console.log("Current pricePercentage:", pricePercentage);
                formData.append("amount", pricePercentage)
                formData.append("approval_id", approval.approval_id); // MD or ED ID
    
                const response = await fetch(`${API_BASE_URL}/underwriting-policy-actions`, {
                    method: "POST",
                    body: formData,
                });
    
                if (!response.ok) {
                    console.error(`Failed to submit policy action for approval ID ${approval.approval_id}`);
                    throw new Error("Submission failed");
                }
            }
    
            console.log("Policy actions submitted successfully for both MD and ED");
            setShowSuccessModal(true);
        } catch (error) {
            console.error("Error submitting policy actions:", error);
        } finally {
            setLoading(false);
            setShowApprovalModal(false); // Close modal after action
        }
    };

    const handleSendInvoice = async () => {
        if (!id) {
          setModalMessage("Policy ID is missing!");
          setIsModalSuccess(false);
          setShowModal(true);
          return;
        }
      
        setLoadingInvoice(true);
      
        const requestData = {
          underwriting_policy_id: id,
          pricing: pricePercentage, // Sending the selected pricing details
        };
     
        try {
          const response = await fetch(`${API_BASE_URL}/invoices/send-to-client`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(requestData),
          });
      
          const result = await response.json();
      
          if (!response.ok) {
            throw new Error(result.message || "Failed to send invoice");
          }
      
          setModalMessage(result.message || "Invoice sent to client successfully!");
          setIsModalSuccess(true);
        } catch (error) {
          console.error("Error sending invoice:", error);
          setModalMessage("Failed to send invoice. Please try again.");
          setIsModalSuccess(false);
        } finally {
          setShowModal(true);
          setLoadingInvoice(false);
        }
      };
      
    

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="app-ecommerce">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
            <div>
              <h4 className="mb-1">Underwriting</h4>
              <p className="mb-0">Simulate different types of insurance, including Motor Insurance</p>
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
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          ></span>{" "}
          Processing...
        </>
      ) : (
        "Send for Approval"
      )}
      </button>
              <button
      type="button"
      className="btn btn-primary"
      onClick={handleFinalizeUnderwriting}
      disabled={loading || paymentStatus !== "paid" || !methodOfPayment} // Disable button while loading
    >
      {loading ? (
        <>
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          ></span>{" "}
          Processing...
        </>
      ) : (
        "Finalize Underwriting"
      )}
    </button>
            </div>
          </div>

          <div className="row">
            <div className="col-12 col-lg-8">
              {/* Chosen Policy */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">Policy Details</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3"><strong>Policy:</strong> {policies.product?.description || "N/A"}</div>
                  <div className="mb-3"><strong>Policy Name:</strong> {policies.product?.name || "N/A"}</div>
                  <div className="mb-3"><strong>Cover Type:</strong> {policies.cover?.cover_type || "N/A"}</div>
                </div>
              </div>

               {/* Customer Details */}
               {Object.values(user).some((value) => value !== null) && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Customer Details</h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      {user.firstname && user.lastname && (
                        <div className="col-md-6 mb-3">
                          <strong>Full Name:</strong>
                          <p>{`${user.firstname} ${user.lastname}`}</p>
                        </div>
                      )}

                      {user.email && (
                        <div className="col-md-6 mb-3">
                          <strong>Email:</strong>
                          <p>{user.email}</p>
                        </div>
                      )}

                      {user.user_type && (
                        <div className="col-md-6 mb-3">
                          <strong>Type:</strong>
                          <p>{user.user_type}</p>
                        </div>
                      )}

                      {user.address && (
                        <div className="col-md-6 mb-3">
                          <strong>Address:</strong>
                          <p>{user.address}</p>
                        </div>
                      )}

                      {user.location && (
                        <div className="col-md-6 mb-3">
                          <strong>Location:</strong>
                          <p>{user.location}</p>
                        </div>
                      )}

                      {user.state && (
                        <div className="col-md-6 mb-3">
                          <strong>State:</strong>
                          <p>{user.state}</p>
                        </div>
                      )}

                      {user.country && (
                        <div className="col-md-6 mb-3">
                          <strong>Country:</strong>
                          <p>{user.country}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Policy Details Section */}
              {policyDetails.length > 0 && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Vehicle Details</h5>
                  </div>
                  <div className="card-body">
                    {policyDetails.map((policy, index) => (
                      <div key={index} className="mb-4">
                        <h6 className="fw-bold">Vehicle #{index + 1}</h6>
                        <div className="row">
                          {policy.registrationNo && (
                            <div className="col-md-6 mb-2">
                              <strong>Registration No:</strong>
                              <p>{policy.registrationNo}</p>
                            </div>
                          )}

                          {policy.model && (
                            <div className="col-md-6 mb-2">
                              <strong>Model:</strong>
                              <p>{policy.model}</p>
                            </div>
                          )}

                          {policy.color && (
                            <div className="col-md-6 mb-2">
                              <strong>Color:</strong>
                              <p>{policy.color}</p>
                            </div>
                          )}

                          {policy.year && (
                            <div className="col-md-6 mb-2">
                              <strong>Year:</strong>
                              <p>{policy.year}</p>
                            </div>
                          )}

                          {policy.engineNumber && (
                            <div className="col-md-6 mb-2">
                              <strong>Engine Number:</strong>
                              <p>{policy.engineNumber}</p>
                            </div>
                          )}

                          {policy.chasisNumber && (
                            <div className="col-md-6 mb-2">
                              <strong>Chassis Number:</strong>
                              <p>{policy.chasisNumber}</p>
                            </div>
                          )}

                          {policy.vehiclePrice && (
                            <div className="col-md-6 mb-2">
                              <strong>Vehicle Price:</strong>
                              <p>₦{policy.vehiclePrice}</p>
                            </div>
                          )}
                        </div>
                        <hr />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          

            {/* Right Side Cards */}
            <div className="col-12 col-lg-4">

              {/* Additional Information */}
              {/* Additional Information */}
              <div className="card mb-4">
        <div className="card-header">
          <h5 className="card-title mb-0">Pricing Information</h5>
        </div>
        <div className="card-body">
  <p>Default comprehensive price is 5%.</p>

  {/* Dropdown for selecting price percentage */}
  <div className="mb-3">
    <label htmlFor="pricePercentage" className="form-label">Select Price Percentage</label>
    <select
      id="pricePercentage"
      className="form-select"
      value={pricePercentage}
      onChange={(e) => setPricePercentage(parseFloat(e.target.value))} // Ensure it's a number
    >
      {[...Array(user.user_type == 'individual' ? 41 : 91)].map((_, index) => {
        const value = (index + 10) / 10; // Generates 1.0, 1.1, 1.2, ..., 5.0 or 10.0
        return (
          <option key={index} value={value}>
            {value}
          </option>
        );
      })}
    </select>
  </div>

  {/* Button to set price for each policy detail */}
  <button className="btn btn-primary" onClick={handleSetPrice}>
    {showPriceDropdowns ? 'Hide Price Settings' : 'Set Price for Each Policy Detail'}
  </button>

  {/* Render dropdowns based on the number of policy details */}
  {showPriceDropdowns && priceDetails.length > 0 && (
    <div className="mt-3">
      <h6>Set Prices for Each Policy Detail</h6>
      {priceDetails.map((price, index) => (
        <div key={index} className="mb-3">
          <label htmlFor={`price-${index}`} className="form-label">
            Vehicle {index + 1} Price
          </label>
          <select
            id={`price-${index}`}
            className="form-select"
            value={price}
            onChange={(e) => handlePriceChange(index, Number(e.target.value))}
          >
            {[...Array(user.user_type == 'individual' ? 41 : 91)].map((_, index) => {
              const value = (index + 10) / 10; // Generates 1.0, 1.1, 1.2, ..., 5.0 or 10.0
              return (
                <option key={index} value={value}>
                  {value}
                </option>
              );
            })}
          </select>
        </div>
      ))}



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

    {/* Show Method of Payment Dropdown Only When Paid is Selected */}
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
        <h5 className="card-title mb-0">Approval Process</h5>
      </div>
      <div className="card-body">
        {underwritingActions.length === 0 ? (
          <p>Approval process not yet started.</p>
        ) : (
          <div>
            {mdApproval && (
              <div>
                <strong>MD Approval:</strong>
                <p>Action: {mdApproval.action}</p>
                <p>Remarks: {mdApproval.remarks}</p>
              </div>
            )}
            {edApproval && (
              <div>
                <strong>ED Approval:</strong>
                <p>Action: {edApproval.action}</p>
                <p>Remarks: {edApproval.remarks}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>

          
     {/* Summary */}
<div className="card mb-4">
  <div className="card-header">
    <h5 className="card-title mb-0">Invoices Information</h5>
  </div>
  <div className="card-body">
    {policies.invoices && policies.invoices.length > 0 ? (
      policies.invoices.map((invoice) => (
        <div key={invoice.id} className="mb-3">
          <p><strong>Invoice Found:</strong> {invoice.id}</p>
          <p>
            <strong>Customer Suggested Price Rate:</strong> 
            {invoice.suggested_price_rate === "0.00" ? (
              " No rate suggested yet"
            ) : (
              ` ₦${invoice.suggested_price_rate}`
            )}
          </p>
          <p><strong>New Price Rate:</strong> ₦{invoice.new_price_rate}</p>
          {invoice.remarks && <p><strong>Remarks:</strong> {invoice.remarks}</p>}
          <p><strong>Created At:</strong> {new Date(invoice.created_at).toLocaleString()}</p>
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
                  <p>Summary of underwriting details.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Image Batches */}
          <div className="row">
            {imageBatches.map((batch) => (
              <div key={batch.id} className="col-md-6 col-lg-4 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header bg-primary text-white text-center py-3">
                    <h5 className="mb-0 text-white">{batch.label}</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      {batch.images.map((image, index) => (
                        <div key={index} className="col-6">
                          <img
                            src={image}
                            alt={`Batch ${batch.id} - Image ${index + 1}`}
                            className="img-thumbnail rounded"
                            style={{ cursor: "pointer", width: "100%", height: "120px", objectFit: "cover" }}
                            onClick={() => setSelectedImage(image)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

  

          {/* Image Preview Modal */}
          {selectedImage && (
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ background: "rgba(0, 0, 0, 0.5)" }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Image Preview</h5>
                    <button type="button" className="btn-close" onClick={() => setSelectedImage(null)}></button>
                  </div>
                  <div className="modal-body text-center">
                    <img src={selectedImage} alt="Selected" className="img-fluid rounded shadow" />
                  </div>
                </div>
              </div>
            </div>
          )}

            {/* Approval Modal */}
   {/* Approval Modal */}
   {showApprovalModal && (
        <div className="modal show d-flex justify-content-center align-items-center" style={{ display: "block", background: "rgba(0,0,0,0.5)", position: "fixed", top: 0, left: 0, width: "100%", height: "100%" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg">
              <div className="modal-header bg-warning text-white">
                <h5 className="modal-title">Approval Required</h5>
                <button type="button" className="close" onClick={() => setShowApprovalModal(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <p>The price is below 5%. This must go through the underwriting process.</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowApprovalModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={sendUnderwritingData}>Proceed</button>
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
                <button type="button" className="close" onClick={() => setShowSuccessModal(false)}>&times;</button>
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

      {/* Bootstrap Modal */}
<div className={`modal fade ${showModal ? "show d-block" : ""}`} tabIndex="-1" role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
  <div className="modal-dialog modal-dialog-centered" role="document">
    <div className="modal-content">
      <div className={`modal-header ${isModalSuccess ? "bg-success text-white" : "bg-danger text-white"}`}>
        <h5 className="modal-title">{isModalSuccess ? "Success" : "Error"}</h5>
        <button type="button" className="close" onClick={() => setShowModal(false)} aria-label="Close">
          <span aria-hidden="true">&times;</span>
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
