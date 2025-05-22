import DashboardLayout from '@components/layout'; 
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { fetchData, API_BASE_URL } from "@utils/api";

const InvoicePage = () => {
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
  const [invoices, setInvoices] = useState([]);


  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    const loadPolicies = async () => {
      try {
        const response = await fetchData(`underwriting-policies/${id}`);
        setPolicies(response?.data || {});
        setUser(response?.data?.user || {});
        setInvoices(response?.data?.invoices || []);
       
      } catch (error) {
        console.error("Error fetching policies:", error);
        setPolicies({});
      }
    };
    if (id) loadPolicies();
  }, [id]);



  const underwritingActions = policies.underwriting_actions || [];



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
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <div className="row invoice-add">
              <div className="col-lg-9 col-12 mb-lg-0 mb-6">
                <div className="card invoice-preview-card p-sm-12 p-6">
                  <div className="card-body invoice-preview-header rounded-4 text-heading p-6 px-3">
                    <div className="row mx-0 px-3 row-gap-6">
                      <div className="col-md-8 ps-0">
                        <div className="d-flex svg-illustration align-items-center gap-2 mb-6">
                          <span className="app-brand-logo demo">
                            <span style={{ color: 'var(--bs-primary)' }}></span>
                          </span>
                          <span className="mb-0 app-brand-text demo fw-semibold">Standard Insurance Alliance</span>
                        </div>
                        <p className="mb-1">Plot 1 Block 94, Providence Street, Lekki Scheme 1, Lekki, Lagos</p>
                        <p className="mb-1">Ikeja</p>
                        <p className="mb-0">09156460422, 07085497817</p>
                      </div>
                      <div className="col-md-4 col-8 pe-0 ps-0 ps-md-2">
                        <dl className="row mb-0 gx-4">
                          <dt className="col-sm-5 mb-2 d-md-flex align-items-center justify-content-start">
                            <span className="h5 text-capitalize mb-0 text-nowrap">Invoice</span>
                          </dt>
                          <dd className="col-sm-7">
                            <div className="input-group input-group-merge input-group-sm">
                              <span className="input-group-text">#</span>
                              <input type="text" className="form-control" placeholder="45678" id="invoiceId" />
                            </div>
                          </dd>
                          <dt className="col-sm-5 mb-2 d-md-flex align-items-center justify-content-start">
                            <span className="fw-normal">Date Issued:</span>
                          </dt>
                          <dd className="col-sm-7">
                            <input type="text" className="form-control form-control-sm invoice-date" placeholder="12/13/2013" />
                          </dd>
                          <dt className="col-sm-5 d-md-flex align-items-center justify-content-start">
                            <span className="fw-normal text-nowrap">Due Date:</span>
                          </dt>
                          <dd className="col-sm-7 mb-0">
                            <input type="text" className="form-control form-control-sm due-date" placeholder="4/23/2023" />
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                  <div className="card-body py-6 px-0">
                    <div className="row">
                      <div className="col-md-6 col-sm-5 col-12 mb-sm-0 mb-6">
                        <h6>Invoice To:</h6>
                        <div className="col-md-6 col-sm-5 col-12 mb-sm-0 mb-6">

  {user && (
    <div>
      {user.firstname && user.lastname && (
        <div className="mb-3">
       
          <p>{`${user.firstname} ${user.lastname}`}</p>
          <p>{user.email}</p>
       
      
        </div>
      )}

      
    </div>
  )}
</div>

                      </div>
                      <div className="col-md-6 col-sm-7">
                        <h6>Bill To:</h6>
                        <table>
                          <tbody>

                           
                            <tr>
                              <td className="pe-4">Address:</td>
                              <td>{user.address}</td>
                            </tr>
                            <tr>
                              <td className="pe-4">State:</td>
                              <td>{user.state}</td>
                            </tr>
                            <tr>
                              <td className="pe-4">Location</td>
                              <td>{user.location}</td>
                            </tr>
                            <tr>
                              <td className="pe-4">SWIFT code:</td>
                              <td>BR91905</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  <hr className="mt-0 mb-6" />
                  <hr class="mt-0 mb-6" />
                        <div className="card-body p-0 pb-6">
                        <form className="source-item">
    <div className="mb-4" data-repeater-list="group-a">
      {policyDetails.map((policy, index) => {
        // Find the corresponding invoice
        const invoice = invoices.find(
          (inv) => inv.underwriting_policy_id == policy.id
        );

        return (
          <div
            className="repeater-wrapper pt-0 pt-md-9"
            data-repeater-item
            key={index} // Use index as key to avoid issues with dynamic data
          >
            <div className="d-flex border rounded position-relative pe-0">
              <div className="row w-100 p-5 gx-5">
                {/* Policy Name */}
                <div className="col-md-6 col-12 mb-md-0 mb-4">
                  <p className="h6 repeater-title">Vehicle detail</p>
                  <select className="form-select item-details mb-3">
                    <option selected disabled>
                      {policy.model} ({policy.registrationNo})
                    </option>
                    <option value="Comprehensive Motor">
                      Comprehensive Motor
                    </option>
                    <option value="Burglary">Burglary</option>
                    <option value="Fire">Fire</option>
                    <option value="Life Insurance">Life Insurance</option>
                  </select>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="Item Information"
                    defaultValue={`Color: ${policy.color}, Year: ${policy.year}`}
                  ></textarea>
                </div>

                {/* Cost Section */}
                <div className="col-md-3 col-12 mb-md-0 mb-4">
                  <p className="h6 repeater-title">Cost</p>
                  <input
                    type="text"
                    className="form-control invoice-item-price mb-3"
                    placeholder="00"
                    defaultValue={policy.vehiclePrice || ""}
                  />
                  <div>
                    <div className="mb-1">Discount:</div>
                 
                  </div>
                </div>

                {/* Suggested & New Price Rates */}
                <div className="col-md-3 col-12 mb-md-0 mb-4">
                  <p className="h6 repeater-title">Suggest a Price Rate</p>
                  <input
                    type="text"
                    className="form-control invoice-item-qty mb-3"
                    defaultValue={invoice?.suggested_price_rate || "0.00"}
                  />
                  <p className="h6 repeater-title">New Price Rate</p>
                  <input
                    type="text"
                    className="form-control invoice-item-qty"
                    defaultValue={invoice?.new_price_rate || "0.00"}
                    readOnly
                  />
                </div>

             
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </form>
                        </div>
                        </div>
                        </div>
    
                        
            </div>
          </div>
        </div>
        </DashboardLayout>
      );
    };
    
    export default InvoicePage;