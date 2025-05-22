import React, { useState, useEffect } from "react";
import DashboardLayout from "@components/layoutunderwriter";
import { useRouter } from "next/router";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

const OrderDetails = () => {
  const router = useRouter();
  const { id, type, holder, premium, date, state } = router.query;

  const [product, setProduct] = useState({
    type: type || "Comprehensive",
    premium: 5000,
    qty: 1,
    total: 0,
  });

  const [showModal, setShowModal] = useState(false);
  const [editedPremium, setEditedPremium] = useState(0);
  const [policyNumber, setPolicyNumber] = useState("Temporary Policy No");
  const [rate, setRate] = useState("2%");
  const [customRate, setCustomRate] = useState("");
  const [warning, setWarning] = useState("");
  const [approvalStatus, setApprovalStatus] = useState({
    headOfDepartment: false,
    edTech: false,
    md: false,
    status: "Pending",
  });
  const [showApprovalWidget, setShowApprovalWidget] = useState(false);

  const generatePolicyNumber = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const length = Math.floor(Math.random() * 7) + 7; // Random length between 7 and 13
    let policyNumber = "";
    for (let i = 0; i < length; i++) {
      policyNumber += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return policyNumber;
  };

  useEffect(() => {
    setPolicyNumber(generatePolicyNumber());
  }, []);

  // Function to handle modal toggle
  const handleModalToggle = () => {
    setShowModal(!showModal);
  };

  // Function to handle the custom rate change
  const handleCustomRateChange = (e) => {
    const value = e.target.value;
    setCustomRate(value);

    // Show warning if the custom rate exceeds 7
    if (parseFloat(value) > 7) {
      setWarning("The rate exceeds the standard rate and requires approval.");
    } else {
      setWarning("");
    }
  };

  // Function to save changes and close modal
  const handleSaveChanges = () => {
    // Update the premium with custom rate
    const newTotal = parseFloat(customRate) * product.qty;
    setProduct({
      ...product,
      premium: `₦5000`,
      total: `₦${newTotal.toFixed(2)}`,
    });

    // Show approval widget if custom rate exceeds 7
    if (parseFloat(customRate) > 7) {
      setShowApprovalWidget(true);
    }

    // Close the modal
    setShowModal(false);
  };

  const getBadgeColor = (state) => {
    switch (state) {
      case "Pending":
        return "bg-warning"; // Yellow for Pending
      case "Awaiting Approval":
        return "bg-primary"; // Blue for Awaiting Approval
      case "Approved":
        return "bg-success"; // Green for Approved
      case "Declined":
        return "bg-danger"; // Red for Declined
      default:
        return "bg-secondary"; // Default color if no state matches
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Customer and Policy Details Table
    doc.setFontSize(20);
    doc.text("Invoice", 20, 20);
    doc.setFontSize(12);

    // Table Header
    doc.autoTable({
      startY: 30,
      head: [["Customer Details", "Policy Details"]],
      body: [
        [
          "Name: Shamus Tuttle\nEmail: Shamus889@yahoo.com\nPhone: +1 (609) 972-22-22",
          `Policy Number: ${policyNumber}\nPolicy Type: Comprehensive\nPremium: ${product.premium}\nAdjusted Rate: ${customRate}`,
        ],
      ],
    });

    // Add table with policy details
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 10,
      head: [["Policy Info", "Rate", "Total"]],
      body: [
        ["Policy", "₦" + customRate, "₦" + product.total],
      ],
    });

    doc.save("invoice.pdf");
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-6 gap-6">
          <div className="d-flex flex-column justify-content-center">
            <div className="d-flex align-items-center mb-1">
              <h5 className="mb-0">Temporary Policy No: {policyNumber}</h5>
              <span className={`badge ${getBadgeColor(state)} me-2 ms-2 rounded-pill`}>
                {state}
              </span>
            </div>
            <p className="mb-0">{date}</p>
          </div>
          <div className="d-flex align-content-center flex-wrap gap-2">
            <button className="btn btn-outline-danger delete-order">Delete Order</button>
            <button className="btn btn-outline-success" onClick={generatePDF}>
              Generate Invoice
            </button>
          </div>
        </div>

        {/* Order Details Table */}
        <div className="row">
          <div className="col-12 col-lg-8">
            <div className="card mb-6">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title m-0">Order details</h5>
                <h6
                  className="m-0"
                  onClick={handleModalToggle}
                  style={{ cursor: "pointer", color: "#007bff" }}
                >
                  Edit
                </h6>
              </div>
              <div className="card-datatable table-responsive pb-5">
                <table className="datatables-order-details table">
                  <thead>
                    <tr>
                      <th></th>
                      <th></th>
                      <th className="w-50">Products</th>
                      <th>Premium Offered</th>
                      <th>Adjusted Rate</th> {/* New column for adjusted price */}
                      <th>Qty</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td></td>
                      <td></td>
                      <td>{product.type}</td>
                      <td>{product.premium}</td> {/* Original price */}
                      <td>{customRate} %</td> {/* Adjusted price */}
                      <td>{product.qty}</td>
                      <td>{product.total}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Approval Process Timeline */}
            {showApprovalWidget && (
              <div className="card mb-6">
                <div className="card-header">
                  <h5 className="card-title m-0">Approvals</h5>
                </div>
                <div className="card-body mt-3">
                  <ul className="timeline pb-0 mb-0">
                    <li className="timeline-item timeline-item-transparent border-primary">
                      <span
                        className={`timeline-point ${
                          approvalStatus.headOfDepartment
                            ? "timeline-point-success"
                            : "timeline-point-primary"
                        }`}
                      ></span>
                      <div className="timeline-event">
                        <div className="timeline-header mb-2">
                          <h6 className="mb-0">Head of Department</h6>
                          {approvalStatus.headOfDepartment && (
                            <span className="badge bg-success ms-2">Approved</span>
                          )}
                          {!approvalStatus.headOfDepartment && (
                            <span className="badge bg-primary ms-2">Waiting</span>
                          )}
                        </div>
                      </div>
                    </li>
                    <li className="timeline-item timeline-item-transparent border-primary">
                      <span className="timeline-point timeline-point-primary"></span>
                      <div className="timeline-event">
                        <div className="timeline-header mb-2">
                          <h6 className="mb-0">ED Tech</h6>
                        </div>
                      </div>
                    </li>
                    <li className="timeline-item timeline-item-transparent border-primary">
                      <span className="timeline-point timeline-point-primary"></span>
                      <div className="timeline-event">
                        <div className="timeline-header mb-2">
                          <h6 className="mb-0">MD</h6>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Customer details section */}
          <div className="col-12 col-lg-4">
            <div className="card mb-6">
              <div className="card-body">
                <h5 className="card-title mb-6">Customer details</h5>
                <div className="d-flex justify-content-start align-items-center mb-6">
                  <div className="avatar me-3">
                    <img src="../../assets/img/avatars/1.png" alt="Avatar" className="rounded-circle" />
                  </div>
                  <div className="d-flex flex-column">
                    <a href="app-user-view-account.html">
                      <h6 className="mb-0">Shamus Tuttle</h6>
                    </a>
                    <span>Customer ID: #58909</span>
                  </div>
                </div>
                <div className="d-flex justify-content-start align-items-center mb-6">
                  <span className="avatar rounded-circle bg-label-success me-3 d-flex align-items-center justify-content-center">
                    <i className="ri-shopping-cart-line ri-24px"></i>
                  </span>
                  <h6 className="text-nowrap mb-0">1 Policy</h6>
                </div>
                <div className="d-flex justify-content-between">
                  <h6 className="mb-1">Contact info</h6>
                  <h6 className="mb-1">
                    <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#editUser">Edit</a>
                  </h6>
                </div>
                <p className="mb-1">Email: Shamus889@yahoo.com</p>
                <p className="mb-0">Mobile: +1 (609) 972-22-22</p>
              </div>
            </div>

            {/* Policy Details Widget */}
            <div className="card mb-6">
              <div className="card-body">
                <h5 className="card-title mb-6">Policy Details</h5>
                <p><strong>Policy Type:</strong> Comprehensive</p>
                <p><strong>Premium:</strong> {premium}</p>
                <p><strong>Adjusted Rate:</strong> {customRate}</p>
                <p><strong>Policy Number:</strong> {policyNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal fade show" style={{ display: "block" }} aria-modal="true">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Adjust Rate</h5>
                <button type="button" className="btn-close" onClick={handleModalToggle}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Rate</label>
                  <select
                    className="form-select"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                  >
                    <option value="2">2%</option>
                    <option value="3">3%</option>
                    <option value="4">4%</option>
                    <option value="5">5%</option>
                    <option value="6">6%</option>
                    <option value="7">7%</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                {rate === "custom" && (
                  <div className="mb-3">
                    <label className="form-label">Enter Custom Rate</label>
                    <input
                      type="number"
                      className="form-control"
                      value={customRate}
                      onChange={handleCustomRateChange}
                    />
                    {warning && <div className="text-danger mt-2">{warning}</div>}
                  </div>
                )}
                <div className="mb-3">
                  <button className="btn btn-primary" onClick={handleSaveChanges}>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overlay to darken the background */}
      {showModal && <div className="modal-backdrop fade show"></div>}
    </DashboardLayout>
  );
};

export default OrderDetails;
