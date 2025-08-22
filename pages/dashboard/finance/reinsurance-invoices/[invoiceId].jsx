import DashboardLayout from '@components/layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
    FaMoneyBillWave, FaInfoCircle, FaCalendarAlt, FaUser, FaCheckCircle,
    FaTimesCircle, FaPhone, FaEnvelope, FaBuilding, FaClipboardList, FaHandshake, FaWallet
} from 'react-icons/fa';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';
// Removed: import { Modal, Button } from 'react-bootstrap'; // Ensure no react-bootstrap imports for modal/buttons

// Utility functions (remain the same)
const formatAmount = (value) => {
    if (value === null || value === undefined) return "N/A";
    const num = parseFloat(value);
    if (isNaN(num)) return "N/A";
    return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatPercentage = (value) => {
    if (value === null || value === undefined || isNaN(value) || !isFinite(value)) return "N/A";
    return `${value.toFixed(2)}%`;
};

const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
        console.error("Error formatting date:", dateString, e);
        return "Invalid Date";
    }
};

const ViewReinsuranceInvoice = () => {
    const router = useRouter();
    const { invoiceId } = router.query;
    const [invoiceData, setInvoiceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [authToken, setAuthToken] = useState(null);

    // State for payment modal
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedPaymentInfo, setSelectedPaymentInfo] = useState(null); // Holds info for the modal

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setAuthToken(storedToken);
        } else {
            setError("Authentication token not found. Please log in.");
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const fetchReinsuranceInvoice = async () => {
            if (!authToken || !invoiceId) {
                if (!invoiceId) setError("Invoice ID is missing.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            try {
                const response = await axios.get(`${API_BASE_URL}/reinsurance-invoices/${invoiceId}`, {
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });

                if (response.data.success) {
                    setInvoiceData(response.data.invoice);
                } else {
                    setError(response.data.message || "Failed to fetch reinsurance invoice details.");
                }
            } catch (err) {
                console.error("Error fetching reinsurance invoice:", err.response ? err.response.data : err.message);
                setError(`Failed to fetch reinsurance invoice: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchReinsuranceInvoice();
    }, [authToken, invoiceId]);

    // Handle Pay Now button click
    const handlePayNowClick = (payeeName, premiumAmount, accountDetails) => {
        setSelectedPaymentInfo({ payeeName, premiumAmount, accountDetails });
        setShowPaymentModal(true);
        // Add `overflow: hidden` to body to prevent scrolling when modal is open
        document.body.style.overflow = 'hidden';
    };

    // Handle close modal
    const handleClosePaymentModal = () => {
        setShowPaymentModal(false);
        setSelectedPaymentInfo(null);
        // Restore body scroll
        document.body.style.overflow = '';
    };

    // Handle confirm payment in modal
    const handleConfirmPayment = async () => {
        if (!selectedPaymentInfo || !authToken) return;

        // --- IMPORTANT: This is a placeholder for your actual payment processing and status update ---
        // You would typically make an API call here to your backend to:
        // 1. Process the payment via a payment gateway (if applicable).
        // 2. Mark the specific payment (e.g., related adjustment or overall invoice segment) as 'paid'.
        // 3. Update the overall invoice status if all related payments are completed.
        // 4. Handle success/failure messages for the user.
        // Example: await axios.post(`${API_BASE_URL}/payments/process`, { invoice_id: invoiceData.id, payee: selectedPaymentInfo.payeeName, amount: selectedPaymentInfo.premiumAmount, /* ...other details */ }, { headers: { 'Authorization': `Bearer ${authToken}` } });
        // ---

        console.log(`Simulating payment for ${selectedPaymentInfo.payeeName}`);
        console.log(`Amount: ${selectedPaymentInfo.premiumAmount}`);
        console.log(`Account Details: ${selectedPaymentInfo.accountDetails || 'N/A'}`);

        alert(`Payment for ${formatAmount(selectedPaymentInfo.premiumAmount)} to ${selectedPaymentInfo.payeeName} initiated! (This is a simulation)`);

        handleClosePaymentModal(); // Close modal after action
        // After successful payment processing, you'd likely want to:
        // 1. Re-fetch the invoice data to reflect the updated status.
        // 2. Or, update the local state to mark the specific payment as paid.
        // fetchReinsuranceInvoice();
    };

    if (loading) {
        return <DashboardLayout><div className="text-center p-4">Loading reinsurance invoice details...</div></DashboardLayout>;
    }

    if (error) {
        return <DashboardLayout><div className="text-center p-4 text-red-500">{error}</div></DashboardLayout>;
    }

    if (!invoiceData) {
        return <DashboardLayout><div className="text-center p-4 text-gray-500">No reinsurance invoice found.</div></DashboardLayout>;
    }

    const {
        id,
        invoice_number,
        amount, // This is the invoice's overall amount, not necessarily the sum of session premiums
        status,
        due_date,
        created_at,
        reinsurance_session: session,
        created_by: createdByUser
    } = invoiceData;

    const customer = session?.policy?.user;
    const agent = session?.policy?.agent;

    // --- Core Premium and Coverage Calculations (Like ViewInsurance) ---
    const totalPolicyPremium = parseFloat(session?.premium_amount ?? 0); // Total premium for the session
    const totalPolicyCoverage = parseFloat(session?.coverage_amount ?? 0);

    const primaryReinsurerShareCoverage = parseFloat(session?.primary_reinsurer_ceded_amount ?? 0);
    const companyRetentionCoverage = parseFloat(session?.retained_amount ?? 0);
    const totalCededCoverage = parseFloat(session?.ceded_amount ?? 0); // Total ceded coverage

    // Calculate facultative ceded coverage (if it's not the primary ceded amount)
    // Note: If totalCededCoverage < primaryReinsurerShareCoverage, this will be negative.
    // Ensure data consistency where total ceded >= primary ceded.
    const facultativeCededCoverage = Math.max(0, totalCededCoverage - primaryReinsurerShareCoverage);

    // Helper to get premium share based on coverage ratio
    const getPremiumShare = (coverageAmount) => {
        if (totalPolicyCoverage === 0) return 0;
        return totalPolicyPremium * (coverageAmount / totalPolicyCoverage);
    };

    // Derived Premium Shares (for overall summary - these are the premiums to use)
    const companyPremiumShare = getPremiumShare(companyRetentionCoverage);
    const primaryReinsurerPremiumShare = getPremiumShare(primaryReinsurerShareCoverage);
    const facultativeCededPremium = getPremiumShare(facultativeCededCoverage);
    const totalCededPremium = primaryReinsurerPremiumShare + facultativeCededPremium;

    // Sanity check: Sum of parts should equal total policy premium
    const calculatedTotalPremiumCheck = companyPremiumShare + primaryReinsurerPremiumShare + facultativeCededPremium;
    const premiumDiscrepancy = Math.abs(calculatedTotalPremiumCheck - totalPolicyPremium) > 0.01;

    // Filter adjustments for display (these adjustments now refer to account details for payment)
    const reinsurerAdjustments = session?.adjustments?.filter(adj => adj.adjustment_type === 'facultative_allocation') || [];
    const cedingCompanyAdjustments = session?.adjustments?.filter(adj => adj.adjustment_type === 'ceding_company_allocation') || [];

    const isInvoicePaid = status === 'paid';

    // --- Determine actual premium to pay for each individual party ---
    let individualFacultativePremiums = [];
    const totalFacultativeAdjustmentCoverage = reinsurerAdjustments.reduce((sum, adj) => sum + parseFloat(adj.amount || 0), 0);

    reinsurerAdjustments.forEach(adj => {
        let premiumForThisFacultative = 0;
        if (facultativeCededCoverage > 0 && totalFacultativeAdjustmentCoverage > 0) {
            // Distribute the total facultativeCededPremium proportionally among individual facultative reinsurers
            premiumForThisFacultative = (parseFloat(adj.amount || 0) / totalFacultativeAdjustmentCoverage) * facultativeCededPremium;
        } else if (reinsurerAdjustments.length === 1) {
            // If only one facultative adjustment, it gets the whole facultativeCededPremium
            premiumForThisFacultative = facultativeCededPremium;
        }
        individualFacultativePremiums.push({
            ...adj,
            calculatedPremium: premiumForThisFacultative,
        });
    });

    // Assume the first ceding company adjustment (if any) is for the retained amount.
    // If there are multiple ceding company adjustments for different reasons,
    // this logic would need to be more complex to split companyPremiumShare.
    let individualCedingCompanyPremium = null;
    if (cedingCompanyAdjustments.length > 0) {
        // If there's only one, it likely corresponds to the company's retention
        // If multiple, this logic needs refinement to split companyPremiumShare
        individualCedingCompanyPremium = {
            ...cedingCompanyAdjustments[0], // Taking the first one for simplicity
            calculatedPremium: companyPremiumShare,
        };
    }
    // Note: If you have multiple ceding companies each with a distinct retention amount,
    // you would need to calculate their proportional share of companyPremiumShare similarly to facultative.
    // For this example, assuming 'companyPremiumShare' is for the cedingCompany associated with the primary 'ceding_company_allocation' adjustment.

    return (
        <DashboardLayout>
            <div className="container py-4">
                <h2 className="text-primary mb-4">Invoice Details: {invoice_number || 'N/A'}</h2>


                <div className="row g-4">
                    {/* Invoice Basic Information */}
                    <div className="col-md-6">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-info"><FaInfoCircle className="me-2" /> Invoice Information</h5>
                            <hr />
                            <p><strong>Invoice ID:</strong> {id}</p>
                            <p><strong>Invoice Number:</strong> {invoice_number || 'N/A'}</p>
                            <p><strong>Status:</strong> <span className={`badge bg-${isInvoicePaid ? 'success' : status === 'pending' ? 'warning' : 'info'}`}>{status || 'N/A'}</span></p>
                            <p><strong>Invoice Amount (Total Due):</strong> {formatAmount(amount)}</p>
                            <p><strong>Due Date:</strong> {formatDate(due_date)}</p>
                            <p><FaUser className="me-2" /> <strong>Created By:</strong> {createdByUser ? `${createdByUser.firstname} ${createdByUser.lastname}` : 'N/A'}</p>
                            <p><FaCalendarAlt className="me-2" /> <strong>Created On:</strong> {formatDate(created_at)}</p>
                        </div>
                    </div>

                    {/* Customer & Agent Details */}
                    <div className="col-md-6">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-info"><FaUser className="me-2" /> Customer & Agent Details</h5>
                            <hr />
                            <h6>Customer:</h6>
                            <p><strong>Name:</strong> {customer ? `${customer.firstname} ${customer.lastname}` : 'N/A'}</p>
                            <p><FaEnvelope className="me-2" /> <strong>Email:</strong> {customer?.email || 'N/A'}</p>
                            <p><FaPhone className="me-2" /> <strong>Phone:</strong> {customer?.phone || 'N/A'}</p>
                            <hr />
                            <h6>Agent:</h6>
                            <p><strong>Name:</strong> {agent ? `${agent.firstname} ${agent.lastname}` : 'N/A'}</p>
                            <p><FaEnvelope className="me-2" /> <strong>Email:</strong> {agent?.email || 'N/A'}</p>
                            <p><FaPhone className="me-2" /> <strong>Phone:</strong> {agent?.phone || 'N/A'}</p>
                        </div>
                    </div>

                    {/* Policy & Session Coverage Details */}
                    <div className="col-md-12">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-info"><FaClipboardList className="me-2" /> Policy & Reinsurance Session Overview</h5>
                            <hr />
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Session ID:</strong> {session?.session_id || 'N/A'}</p>
                                    <p><strong>Policy Number:</strong> {session?.policy?.policy_no || 'N/A'}</p>
                                    <p><strong>Product:</strong> {session?.policy?.product?.name || 'N/A'} (Type: {session?.policy?.product?.parent?.name || 'N/A'})</p>
                                    <p><strong>Cover Type:</strong> {session?.policy?.cover?.cover_type || 'N/A'}</p>
                                    <p className="fw-bold text-success"><strong>Policy Premium (from Cover):</strong> {formatAmount(session?.policy?.cover?.premium)}</p>
                                </div>
                                <div className="col-md-6">
                                    <p className="fw-bold"><strong>Total Policy Coverage:</strong> {formatAmount(totalPolicyCoverage)}</p>
                                    <p><strong>Company Retention (Coverage):</strong> {formatAmount(companyRetentionCoverage)}</p>
                                    <p><strong>Primary Reinsurer Ceded (Coverage):</strong> {formatAmount(primaryReinsurerShareCoverage)}</p>
                                    <p><strong>Total Ceded (Coverage):</strong> {formatAmount(totalCededCoverage)}</p>
                                    <p><strong>Facultative Ceded (Coverage):</strong> {formatAmount(facultativeCededCoverage)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Premium Breakdown Overview (Summary based on session's premium/coverage ratios) */}
                    <div className="col-md-12">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-success"><FaMoneyBillWave className="me-2" /> Summary Premium Breakdown</h5>
                            <hr />
                            <p className="text-muted small">
                                This section shows the proportional breakdown of the total session premium based on coverage allocations.
                            </p>
                            <div className="row">
                                <div className="col-md-6">
                                    <p className="fw-bold"><strong>Total Session Premium:</strong> {formatAmount(totalPolicyPremium)}</p>
                                    <p><strong>Company Premium Share:</strong> {formatAmount(companyPremiumShare)} ({formatPercentage((companyPremiumShare / totalPolicyPremium) * 100)})</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Primary Reinsurer Premium Share:</strong> {formatAmount(primaryReinsurerPremiumShare)} ({formatPercentage((primaryReinsurerPremiumShare / totalPolicyPremium) * 100)})</p>
                                    <p className="fw-bold"><strong>Total Premium Ceded:</strong> {formatAmount(totalCededPremium)} ({formatPercentage((totalCededPremium / totalPolicyPremium) * 100)})</p>
                                    <p><strong>Facultative Ceded Premium:</strong> {formatAmount(facultativeCededPremium)} ({formatPercentage((facultativeCededPremium / totalPolicyPremium) * 100)})</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Individual Premium Allocations & Payments */}
                    <div className="col-md-12">
                        <div className="card p-3 shadow-sm border-bottom">
                            <h5 className="text-primary"><FaHandshake className="me-2" /> Individual Premium Allocations & Payments</h5>
                            <hr />
                            <p className="text-muted small">
                                This section details the **calculated premium shares** for each party based on their specific **coverage allocations**, along with their respective payment information.
                            </p>

                            {/* Primary Reinsurer Payment */}
                            {session?.primaryReinsurer && primaryReinsurerPremiumShare > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border mb-3">
                                    <h5 className="text-info mb-3"><FaBuilding className="me-2" /> Primary Reinsurer: {session.primaryReinsurer.name || 'N/A'}</h5>
                                    <p><strong>Ceded Coverage:</strong> {formatAmount(primaryReinsurerShareCoverage)}</p>
                                    <p><strong>Premium Due:</strong> {formatAmount(primaryReinsurerPremiumShare)}</p>
                                    {session.primaryReinsurer.account_details && (
                                        <div>
                                            <p className="mb-1"><strong>Account Details:</strong></p>
                                            <pre className="bg-white p-2 rounded border small">{session.primaryReinsurer.account_details}</pre>
                                        </div>
                                    )}
                                    {!session.primaryReinsurer.account_details && (
                                        <p className="text-muted">No account details available for this primary reinsurer.</p>
                                    )}
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-sm mt-2" // Standard Bootstrap button
                                        onClick={() => handlePayNowClick(session.primaryReinsurer.name, primaryReinsurerPremiumShare, session.primaryReinsurer.account_details)}
                                        disabled={isInvoicePaid}
                                    >
                                        <FaWallet className="me-2" /> {isInvoicePaid ? 'Invoice Paid' : 'Pay Now'}
                                    </button>
                                </div>
                            )}

                            {/* Facultative Reinsurer Payments */}
                            {individualFacultativePremiums.length > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border mb-3">
                                    <h5 className="text-secondary mb-3">Facultative Reinsurer Payments:</h5>
                                    <ul className="list-unstyled ms-3">
                                        {individualFacultativePremiums.map(adj => (
                                            <li key={`fac-adj-${adj.id}`} className="mb-3 p-2 border-bottom">
                                                <h6><strong><FaBuilding className="me-2" /> {adj.reinsurer?.name || 'N/A'}:</strong></h6>
                                                <p><strong>Coverage Allocated:</strong> {formatAmount(adj.amount)}</p>
                                                <p><strong>Premium Due:</strong> {formatAmount(adj.calculatedPremium)}</p>
                                                <p><strong>Reason:</strong> {adj.reason || 'N/A'}</p>
                                                {adj.reinsurer?.account_details && (
                                                    <div>
                                                        <p className="mb-1"><strong>Account Details:</strong></p>
                                                        <pre className="bg-white p-2 rounded border small">{adj.reinsurer.account_details}</pre>
                                                    </div>
                                                )}
                                                {!adj.reinsurer?.account_details && (
                                                    <p className="text-muted">No account details available for this reinsurer.</p>
                                                )}
                                                <button
                                                    type="button"
                                                    className="btn btn-primary btn-sm mt-2" // Standard Bootstrap button
                                                    onClick={() => handlePayNowClick(adj.reinsurer?.name, adj.calculatedPremium, adj.reinsurer?.account_details)}
                                                    disabled={isInvoicePaid}
                                                >
                                                    <FaWallet className="me-2" /> {isInvoicePaid ? 'Invoice Paid' : 'Pay Now'}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {individualFacultativePremiums.length === 0 && (
                                <p className="text-muted">No facultative reinsurer payments required.</p>
                            )}

                            {/* Ceding Company Payment */}
                            {individualCedingCompanyPremium && individualCedingCompanyPremium.calculatedPremium > 0 && (
                                <div className="mt-3 bg-light p-3 rounded border">
                                    <h5 className="text-secondary mb-3"><FaBuilding className="me-2" /> Ceding Company: {individualCedingCompanyPremium.ceding_company?.name || 'N/A'}</h5>
                                    <p><strong>Coverage Retained:</strong> {formatAmount(individualCedingCompanyPremium.amount)}</p>
                                    <p><strong>Premium Due:</strong> {formatAmount(individualCedingCompanyPremium.calculatedPremium)}</p>
                                    <p><strong>Reason:</strong> {individualCedingCompanyPremium.reason || 'N/A'}</p>
                                    {individualCedingCompanyPremium.ceding_company?.account_details && (
                                        <div>
                                            <p className="mb-1"><strong>Account Details:</strong></p>
                                            <pre className="bg-white p-2 rounded border small">{individualCedingCompanyPremium.ceding_company.account_details}</pre>
                                        </div>
                                    )}
                                    {!individualCedingCompanyPremium.ceding_company?.account_details && (
                                        <p className="text-muted">No account details available for this ceding company.</p>
                                    )}
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-sm mt-2" // Standard Bootstrap button
                                        onClick={() => handlePayNowClick(individualCedingCompanyPremium.ceding_company?.name, individualCedingCompanyPremium.calculatedPremium, individualCedingCompanyPremium.ceding_company?.account_details)}
                                        disabled={isInvoicePaid}
                                    >
                                        <FaWallet className="me-2" /> {isInvoicePaid ? 'Invoice Paid' : 'Pay Now'}
                                    </button>
                                </div>
                            )}
                            {!individualCedingCompanyPremium && (
                                <p className="text-muted">No ceding company payments required.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Confirmation Modal (Manual Bootstrap HTML structure) */}
            {showPaymentModal && (
                <div
                    className="modal fade show"
                    tabIndex="-1"
                    role="dialog"
                    aria-labelledby="paymentConfirmationModalLabel"
                    aria-hidden="true"
                    style={{ display: 'block', paddingRight: '17px' }} // 'paddingRight' for scrollbar offset
                >
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title" id="paymentConfirmationModalLabel">Confirm Payment</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Close"
                                    onClick={handleClosePaymentModal}
                                ></button>
                            </div>
                            <div className="modal-body">
                                {selectedPaymentInfo && (
                                    <div>
                                        <p>You are about to initiate a payment for:</p>
                                        <p className="fw-bold fs-4 text-primary">{formatAmount(selectedPaymentInfo.premiumAmount)}</p>
                                        <p>To:</p>
                                        <p className="fw-bold">{selectedPaymentInfo.payeeName || 'N/A'}</p>
                                        <p className="mb-1">Account Details:</p>
                                        <pre className="bg-light p-2 rounded small">{selectedPaymentInfo.accountDetails || 'N/A'}</pre>
                                        <p className="text-danger small mt-3">
                                            **Important:** This action is a placeholder for your actual payment processing.
                                            Ensure actual payment is made through your financial system outside of this application.
                                            This will simulate marking a payment.
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary" // Standard Bootstrap button
                                    onClick={handleClosePaymentModal}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-success" // Standard Bootstrap button
                                    onClick={handleConfirmPayment}
                                >
                                    Confirm Payment
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Add modal backdrop when modal is shown */}
            {showPaymentModal && <div className="modal-backdrop fade show"></div>}
        </DashboardLayout>
    );
};

export default ViewReinsuranceInvoice;