import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { formatAmount } from '@components/formatAmount';
import DashboardFinance from '@components/layoutfinance';
import Link from 'next/link';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';

const FinanceClaimDetail = () => {
    const router = useRouter();
    const { id } = router.query;
    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showVoucherModal, setShowVoucherModal] = useState(false);
    const [paymentData, setPaymentData] = useState({
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'bank_transfer',
        reference: ''
    });
    // State for Bootstrap alerts
    const [successMessage, setSuccessMessage] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);

    useEffect(() => {
        if (id) {
            fetchClaim();
        }
    }, [id]);

    // Function to clear messages after a delay
    const clearMessages = () => {
        setTimeout(() => {
            setSuccessMessage(null);
            setErrorMessage(null);
        }, 5000); // 5 seconds
    };

    const fetchClaim = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/finance/claims/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClaim(response.data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch claim details');
            setLoading(false);
        }
    };

    const handleProcessPayment = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE_URL}/finance/claims/${id}/process-payment`, paymentData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccessMessage('Payment processed successfully');
            setErrorMessage(null);
            setShowPaymentModal(false);
            fetchClaim(); // Refresh claim data
            clearMessages();
        } catch (err) {
            setErrorMessage(err.response?.data?.message || 'Payment processing failed');
            setSuccessMessage(null);
            clearMessages();
        }
    };

    const handleSendVoucher = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE_URL}/finance/claims/${id}/send-voucher`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccessMessage('Discharge voucher sent successfully');
            setErrorMessage(null);
            setShowVoucherModal(false);
            fetchClaim(); // Refresh claim data
            clearMessages();
        } catch (err) {
            setErrorMessage(err.response?.data?.message || 'Failed to send discharge voucher');
            setSuccessMessage(null);
            clearMessages();
        }
    };

    const handlePaymentInputChange = (e) => {
        const { name, value } = e.target;
        setPaymentData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const getVehicleDetails = () => {
        if (!claim?.policy_purchase?.policy_details) return null;
        try {
            const details = JSON.parse(claim.policy_purchase.policy_details);
            return details[0] || null;
        } catch {
            return null;
        }
    };

    const vehicleDetails = getVehicleDetails();

    if (loading) {
        return (
            <DashboardFinance>
                <div className="container-xxl flex-grow-1 container-p-y">
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                </div>
            </DashboardFinance>
        );
    }

    if (error || !claim) {
        return (
            <DashboardFinance>
                <div className="container-xxl flex-grow-1 container-p-y">
                    <div className="alert alert-danger">{error || 'Claim not found'}</div>
                    <Link href="/dashboard/finance/claims">
                        <button className="btn btn-primary mt-3">Back to Claims</button>
                    </Link>
                </div>
            </DashboardFinance>
        );
    }

    return (
        <DashboardFinance>
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="py-3 mb-0">Claim Details</h4>
                    <Link href="/dashboard/finance/claims">
                        <button className="btn btn-secondary">Back to All Claims</button>
                    </Link>
                </div>
                
                {successMessage && (
                    <div className="alert alert-success alert-dismissible fade show" role="alert">
                        {successMessage}
                        <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" onClick={() => setSuccessMessage(null)}></button>
                    </div>
                )}
                {errorMessage && (
                    <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        {errorMessage}
                        <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" onClick={() => setErrorMessage(null)}></button>
                    </div>
                )}

                <div className="card mb-4">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Claim #{claim.claim_no}</h5>
                        <span className={`badge ${
                            claim.status === 'paid' ? 'bg-success' : 
                            claim.status === 'voucher_sent' ? 'bg-info' : 
                            claim.status === 'voucher_accepted' ? 'bg-primary' : 'bg-warning'
                        }`}>
                            {claim.status.replace(/_/g, ' ')}
                        </span>
                    </div>
                    <div className="card-body">
                        <div className="row mb-4">
                            <div className="col-md-6">
                                <div className="card mb-3">
                                    <div className="card-header bg-light">
                                        <h6 className="mb-0">Policy Information</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-2">
                                            <strong>Policy No:</strong> {claim.policy_purchase?.policy_no || 'N/A'}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Product:</strong> {claim.policy_purchase?.product?.name || 'N/A'}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Cover Amount:</strong> {formatAmount(claim.policy_purchase?.cover_price)}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Premium:</strong> {formatAmount(claim.policy_purchase?.premium)}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Policy Period:</strong> {claim.policy_purchase?.start_date} to {claim.policy_purchase?.end_date}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="card mb-3">
                                    <div className="card-header bg-light">
                                        <h6 className="mb-0">Client Information</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-2">
                                            <strong>Name:</strong> {claim.user?.firstname} {claim.user?.lastname}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Email:</strong> {claim.user?.email || 'N/A'}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Phone:</strong> {claim.user?.phone || 'N/A'}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Address:</strong> {claim.user?.address || 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="col-md-6">
                                {vehicleDetails && (
                                    <div className="card mb-3">
                                        <div className="card-header bg-light">
                                            <h6 className="mb-0">Vehicle Details</h6>
                                        </div>
                                        <div className="card-body">
                                            <div className="mb-2">
                                                <strong>Registration No:</strong> {vehicleDetails.registrationNo || 'N/A'}
                                            </div>
                                            <div className="mb-2">
                                                <strong>Model:</strong> {vehicleDetails.model || 'N/A'}
                                            </div>
                                            <div className="mb-2">
                                                <strong>Color:</strong> {vehicleDetails.color || 'N/A'}
                                            </div>
                                            <div className="mb-2">
                                                <strong>Year:</strong> {vehicleDetails.year || 'N/A'}
                                            </div>
                                            <div className="mb-2">
                                                <strong>Chassis No:</strong> {vehicleDetails.chasisNumber || 'N/A'}
                                            </div>
                                            <div className="mb-2">
                                                <strong>Engine No:</strong> {vehicleDetails.engineNumber || 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                <div className="card">
                                    <div className="card-header bg-light">
                                        <h6 className="mb-0">Claim Information</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-2">
                                            <strong>Claim Amount:</strong> {formatAmount(claim.claim_amount || 0)}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Date Submitted:</strong> {new Date(claim.created_at).toLocaleDateString()}
                                        </div>
                                        <div className="mb-2">
                                            <strong>Voucher Sent:</strong> {claim.discharge_voucher_sent_at ? new Date(claim.discharge_voucher_sent_at).toLocaleDateString() : 'Not Sent'}
                                        </div>
                                        {claim.discharge_voucher_accepted_at && (
                                            <div className="mb-2">
                                                <strong>Voucher Accepted:</strong> {new Date(claim.discharge_voucher_accepted_at).toLocaleDateString()}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Invoices Section */}
                        {claim.invoices && claim.invoices.length > 0 && (
                            <div className="card mb-4">
                                <div className="card-header bg-light">
                                    <h6 className="mb-0">Invoices</h6>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        <table className="table table-striped">
                                            <thead>
                                                <tr>
                                                    <th>Invoice #</th>
                                                    <th>Date</th>
                                                    <th>Description</th>
                                                    <th>Amount</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {claim.invoices.map(invoice => (
                                                    <tr key={invoice.id}>
                                                        <td>{invoice.invoice_number}</td>
                                                        <td>{new Date(invoice.invoice_date).toLocaleDateString()}</td>
                                                        <td>{invoice.description}</td>
                                                        <td>{formatAmount(invoice.total_amount)}</td>
                                                        <td>
                                                            <span className={`badge ${
                                                                invoice.status === 'paid' ? 'bg-success' : 'bg-warning'
                                                            }`}>
                                                                {invoice.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* Payment Processing Section */}
                        <div className="card">
                            <div className="card-header bg-light">
                                <h6 className="mb-0">Payment Processing</h6>
                            </div>
                            <div className="card-body">
                                {claim.status === 'paid' ? (
                                    <div className="alert alert-success">
                                        This claim was paid on {new Date(claim.paid_at).toLocaleDateString()}
                                    </div>
                                ) : (
                                    <div className="d-flex gap-2">
                                        <button 
                                            className="btn btn-primary"
                                            onClick={() => setShowPaymentModal(true)}
                                            disabled={claim.status !== 'voucher_accepted'}
                                        >
                                            Process Payment
                                        </button>
                                        {claim.status !== 'voucher_sent' && claim.status !== 'voucher_accepted' && (
                                            <button 
                                                className="btn btn-outline-secondary"
                                                onClick={() => setShowVoucherModal(true)}
                                            >
                                                Send Discharge Voucher
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            <div className={`modal fade ${showPaymentModal ? 'show d-block' : ''}`} tabIndex="-1" onClick={() => setShowPaymentModal(false)}>
                <div className="modal-dialog" onClick={e => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Process Payment</h5>
                            <button type="button" className="btn-close" onClick={() => setShowPaymentModal(false)}></button>
                        </div>
                        <div className="modal-body">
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
                            <button type="button" className="btn btn-primary" onClick={handleProcessPayment}>
                                Confirm Payment
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {showPaymentModal && <div className="modal-backdrop fade show"></div>}

            {/* Voucher Modal */}
            <div className={`modal fade ${showVoucherModal ? 'show d-block' : ''}`} tabIndex="-1" onClick={() => setShowVoucherModal(false)}>
                <div className="modal-dialog" onClick={e => e.stopPropagation()}>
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
    );
};

export default FinanceClaimDetail;