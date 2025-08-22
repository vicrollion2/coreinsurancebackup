"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/router"
import { formatAmount } from "@components/formatAmount"
import DashboardFinance from "@components/layoutfinance"
import Link from "next/link"
import axios from "axios"
import { API_BASE_URL } from "@utils/api"

const FinanceClaimDetail = () => {
  const router = useRouter()
  const { id } = router.query
  const [claim, setClaim] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showVoucherModal, setShowVoucherModal] = useState(false)
  const [paymentData, setPaymentData] = useState({
    amount: "",
    payment_date: new Date().toISOString().split("T")[0],
    payment_method: "bank_transfer",
    reference: "",
  })
  const [paymentType, setPaymentType] = useState("") // 'claim' or 'invoice'
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  useEffect(() => {
    if (id) {
      fetchClaim()
    }
  }, [id])

  const clearMessages = () => {
    setTimeout(() => {
      setSuccessMessage(null)
      setErrorMessage(null)
    }, 5000)
  }

  const fetchClaim = async () => {
    try {
      setLoading(true)
      setError(null)
      const token = localStorage.getItem("token")
      const response = await axios.get(`${API_BASE_URL}/finance/claims/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setClaim(response.data)
    } catch (err) {
      console.error("Error fetching claim:", err)
      setError(err.response?.data?.message || err.message || "Failed to fetch claim details")
    } finally {
      setLoading(false)
    }
  }

  const handleProcessPayment = async () => {
    try {
      const token = localStorage.getItem("token")
      await axios.post(`${API_BASE_URL}/finance/claims/${id}/process-payment`, paymentData, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setSuccessMessage("Payment processed successfully")
      setErrorMessage(null)
      setShowPaymentModal(false)
      fetchClaim()
      clearMessages()
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Payment processing failed")
      setSuccessMessage(null)
      clearMessages()
    }
  }

  const handleSendVoucher = async () => {
    try {
      const token = localStorage.getItem("token")
      await axios.post(
        `${API_BASE_URL}/finance/claims/${id}/send-voucher`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )
      setSuccessMessage("Discharge voucher sent successfully")
      setErrorMessage(null)
      setShowVoucherModal(false)
      fetchClaim()
      clearMessages()
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to send discharge voucher")
      setSuccessMessage(null)
      clearMessages()
    }
  }

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target
    setPaymentData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const openPaymentModal = (type, amount, invoice = null) => {
    setPaymentType(type)
    setSelectedInvoice(invoice)
    setPaymentData((prev) => ({
      ...prev,
      amount: amount.toString(),
    }))
    setShowPaymentModal(true)
  }

  const getVehicleDetails = () => {
    if (!claim?.policy_purchase?.policy_details) return null
    try {
      const details = JSON.parse(claim.policy_purchase.policy_details)
      return Array.isArray(details) ? details[0] : details
    } catch (err) {
      console.error("Error parsing vehicle details:", err)
      return null
    }
  }

  // Calculate claim amount (using 10% of cover price as example)
  const calculateClaimAmount = () => {
    if (!claim?.policy_purchase) return 0
    const coverPrice = Number.parseFloat(claim.policy_purchase.cover_price || 0)
    const premium = Number.parseFloat(claim.policy_purchase.premium || 0)
    // You can adjust this calculation based on your business logic
    return Math.min(coverPrice * 0.1, premium * 10) // 10% of cover or 10x premium, whichever is smaller
  }

  const vehicleDetails = getVehicleDetails()
  const claimAmount = calculateClaimAmount()

  if (loading) {
    return (
      <DashboardFinance>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading claim details...</p>
          </div>
        </div>
      </DashboardFinance>
    )
  }

  if (error || !claim) {
    return (
      <DashboardFinance>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="alert alert-danger">
            <h5>Error Loading Claim</h5>
            <p>{error || "Claim not found"}</p>
            <p>ID: {id}</p>
          </div>
          <Link href="/dashboard/finance/claims">
            <button className="btn btn-primary mt-3">Back to Claims</button>
          </Link>
        </div>
      </DashboardFinance>
    )
  }

  return (
    <DashboardFinance>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="py-3 mb-0">Claim Payment Details</h4>
          <Link href="/dashboard/finance/claims">
            <button className="btn btn-secondary">Back to All Claims</button>
          </Link>
        </div>

        {successMessage && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            {successMessage}
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="alert"
              aria-label="Close"
              onClick={() => setSuccessMessage(null)}
            ></button>
          </div>
        )}
        {errorMessage && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {errorMessage}
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="alert"
              aria-label="Close"
              onClick={() => setErrorMessage(null)}
            ></button>
          </div>
        )}

        {/* Claim Overview */}
        <div className="card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Claim #{claim.claim_no}</h5>
            <span
              className={`badge ${
                claim.status === "paid"
                  ? "bg-success"
                  : claim.status === "voucher_sent"
                    ? "bg-info"
                    : claim.status === "voucher_accepted"
                      ? "bg-primary"
                      : "bg-warning"
              }`}
            >
              {claim.status.replace(/_/g, " ")}
            </span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4">
                <div className="mb-2">
                  <strong>Client:</strong> {claim.user?.firstname || "N/A"} {claim.user?.lastname || ""}
                </div>
                <div className="mb-2">
                  <strong>Phone:</strong> {claim.user?.phone || "N/A"}
                </div>
                <div className="mb-2">
                  <strong>Policy No:</strong> {claim.policy_purchase?.policy_no || "N/A"}
                </div>
              </div>
              <div className="col-md-4">
                <div className="mb-2">
                  <strong>Cover Amount:</strong> {formatAmount(claim.policy_purchase?.cover_price || 0)}
                </div>
                <div className="mb-2">
                  <strong>Premium:</strong> {formatAmount(claim.policy_purchase?.premium || 0)}
                </div>
                <div className="mb-2">
                  <strong>Claim Type:</strong> {claim.claim_type || "N/A"}
                </div>
              </div>
              <div className="col-md-4">
                {vehicleDetails && (
                  <>
                    <div className="mb-2">
                      <strong>Vehicle:</strong> {vehicleDetails.model || "N/A"} ({vehicleDetails.year || "N/A"})
                    </div>
                    <div className="mb-2">
                      <strong>Reg No:</strong> {vehicleDetails.registrationNo || "N/A"}
                    </div>
                    <div className="mb-2">
                      <strong>Date Submitted:</strong> {new Date(claim.created_at).toLocaleDateString()}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Claim Payment Section */}
        <div className="card mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0 text-white">Claim Payment</h5>
          </div>
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <div className="d-flex align-items-center mb-3">
                  <div className="me-4">
                    <h6 className="mb-1">Calculated Claim Amount</h6>
                    <h4 className="text-primary mb-0">{formatAmount(claimAmount)}</h4>
                    <small className="text-muted">Based on policy coverage and premium</small>
                  </div>
                </div>
                <div className="row">
                  <div className="col-sm-6">
                    <small className="text-muted">
                      Cover Amount: {formatAmount(claim.policy_purchase?.cover_price || 0)}
                    </small>
                  </div>
                  <div className="col-sm-6">
                    <small className="text-muted">Premium: {formatAmount(claim.policy_purchase?.premium || 0)}</small>
                  </div>
                </div>
              </div>
              <div className="col-md-4 text-end">
                {claim.status === "paid" ? (
                  <div className="alert alert-success mb-0">
                    <i className="fas fa-check-circle me-2"></i>
                    Claim Paid
                  </div>
                ) : (
                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-success btn-lg"
                      onClick={() => openPaymentModal("claim", claimAmount)}
                      disabled={claim.status !== "voucher_accepted"}
                    >
                      <i className="fas fa-credit-card me-2"></i>
                      Pay Claim
                    </button>
                    {claim.status !== "voucher_sent" && claim.status !== "voucher_accepted" && (
                      <button className="btn btn-outline-primary" onClick={() => setShowVoucherModal(true)}>
                        Send Voucher
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Invoices Section */}
        {claim.invoices && claim.invoices.length > 0 && (
          <div className="card mb-4">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0 text-white">Related Invoices</h5>
            </div>
            <div className="card-body">
              <div className="row">
                {claim.invoices.map((invoice) => (
                  <div className="col-md-6 mb-3" key={invoice.id}>
                    <div className="card border">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div>
                            <h6 className="card-title mb-1">Invoice #{invoice.invoice_number}</h6>
                            <small className="text-muted">{new Date(invoice.invoice_date).toLocaleDateString()}</small>
                          </div>
                          <span className={`badge ${invoice.status === "paid" ? "bg-success" : "bg-warning"}`}>
                            {invoice.status}
                          </span>
                        </div>

                        <div className="mb-3">
                          <div className="mb-2">
                            <strong>Created by:</strong> {invoice.user?.firstname} {invoice.user?.lastname}
                          </div>
                          <div className="mb-2">
                            <strong>Phone:</strong> {invoice.user?.phone || "N/A"}
                          </div>
                          <div className="mb-2">
                            <strong>Description:</strong> {invoice.description}
                          </div>
                        </div>

                        {invoice.breakdown && invoice.breakdown.length > 0 && (
                          <div className="mb-3">
                            <small className="text-muted">Breakdown:</small>
                            <ul className="list-unstyled mb-0 mt-1">
                              {invoice.breakdown.map((item, index) => (
                                <li key={index} className="d-flex justify-content-between">
                                  <small>{item.item}</small>
                                  <small>{formatAmount(item.cost)}</small>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h5 className="text-primary mb-0">{formatAmount(invoice.total_amount)}</h5>
                          </div>
                          <div>
                            {invoice.status === "paid" ? (
                              <span className="badge bg-success">
                                <i className="fas fa-check me-1"></i>Paid
                              </span>
                            ) : (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  openPaymentModal("invoice", Number.parseFloat(invoice.total_amount), invoice)
                                }
                              >
                                <i className="fas fa-credit-card me-1"></i>
                                Pay Invoice
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <div
        className={`modal fade ${showPaymentModal ? "show d-block" : ""}`}
        tabIndex="-1"
        onClick={() => setShowPaymentModal(false)}
      >
        <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                Process Payment - {paymentType === "claim" ? "Claim" : `Invoice #${selectedInvoice?.invoice_number}`}
              </h5>
              <button type="button" className="btn-close" onClick={() => setShowPaymentModal(false)}></button>
            </div>
            <div className="modal-body">
              {paymentType === "invoice" && selectedInvoice && (
                <div className="alert alert-info">
                  <strong>Invoice Details:</strong>
                  <br />
                  Created by: {selectedInvoice.user?.firstname} {selectedInvoice.user?.lastname}
                  <br />
                  Phone: {selectedInvoice.user?.phone}
                  <br />
                  Description: {selectedInvoice.description}
                </div>
              )}
              <form>
                <div className="mb-3">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    className="form-control"
                    name="amount"
                    value={paymentData.amount}
                    onChange={handlePaymentInputChange}
                    placeholder="Enter payment amount"
                  />
                  <div className="form-text">
                    {paymentType === "claim" ? "Calculated claim amount" : "Invoice amount"}:{" "}
                    {formatAmount(paymentData.amount)}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Payment Date</label>
                  <input
                    type="date"
                    className="form-control"
                    name="payment_date"
                    value={paymentData.payment_date}
                    onChange={handlePaymentInputChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Payment Method</label>
                  <select
                    className="form-select"
                    name="payment_method"
                    value={paymentData.payment_method}
                    onChange={handlePaymentInputChange}
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cheque">Cheque</option>
                    <option value="cash">Cash</option>
                    <option value="online">Online Payment</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Reference/Transaction ID</label>
                  <input
                    type="text"
                    className="form-control"
                    name="reference"
                    value={paymentData.reference}
                    onChange={handlePaymentInputChange}
                    placeholder="Enter payment reference"
                  />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-success" onClick={handleProcessPayment}>
                <i className="fas fa-check me-2"></i>
                Confirm Payment of {formatAmount(paymentData.amount)}
              </button>
            </div>
          </div>
        </div>
      </div>
      {showPaymentModal && <div className="modal-backdrop fade show"></div>}

      {/* Voucher Modal */}
      <div
        className={`modal fade ${showVoucherModal ? "show d-block" : ""}`}
        tabIndex="-1"
        onClick={() => setShowVoucherModal(false)}
      >
        <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Send Discharge Voucher</h5>
              <button type="button" className="btn-close" onClick={() => setShowVoucherModal(false)}></button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to send the discharge voucher to the client?</p>
              <p>This will notify the client to review and accept the voucher before payment can be processed.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowVoucherModal(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSendVoucher}>
                Send Voucher
              </button>
            </div>
          </div>
        </div>
      </div>
      {showVoucherModal && <div className="modal-backdrop fade show"></div>}
    </DashboardFinance>
  )
}

export default FinanceClaimDetail
