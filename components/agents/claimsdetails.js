import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '@utils/api';
import { formatAmount } from '@components/formatAmount';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import { FaFileDownload, FaCheckCircle, FaTimesCircle, FaCarCrash, FaFileInvoiceDollar } from 'react-icons/fa';

const ClaimDetails = ({ claimId }) => {
    const router = useRouter();
    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showVoucherModal, setShowVoucherModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectionInput, setShowRejectionInput] = useState(false);
    const [accountDetails, setAccountDetails] = useState({
        accountNumber: '',
        bankName: '',
        accountName: ''
    });
    const [showAccountDetails, setShowAccountDetails] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [actionSuccess, setActionSuccess] = useState(false);
    const [actionError, setActionError] = useState('');

    useEffect(() => {
        const fetchClaimDetails = async () => {
            if (!claimId) {
                setLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication token not found. Please log in.');
                setLoading(false);
                router.push('/login');
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const response = await axios.get(`${API_BASE_URL}/claims/${claimId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (response.status === 401) {
                    throw new Error('Unauthorized: Your session has expired. Please log in again.');
                }

                setClaim(response.data);
            } catch (err) {
                console.error("Error fetching claim details:", err);
                setError(err.response?.data?.message || err.message || "An unexpected error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchClaimDetails();
    }, [claimId, router]);

    const handleVoucherAction = async (action) => {
        if (action === 'reject' && !rejectionReason) {
            setActionError('Please provide a reason for rejection');
            return;
        }

        if (action === 'accept' && (!accountDetails.accountNumber || !accountDetails.bankName || !accountDetails.accountName)) {
            setActionError('Please provide all account details');
            return;
        }

        setProcessing(true);
        setActionError('');

        try {
            const token = localStorage.getItem('token');
            const payload = {
                action,
                ...(action === 'reject' && { rejection_reason: rejectionReason }),
                ...(action === 'accept' && { account_details: accountDetails })
            };

            const response = await axios.post(
                `${API_BASE_URL}/claims/${claimId}/voucher-action`,
                payload,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            setClaim(response.data.claim);
            setActionSuccess(true);
            setShowVoucherModal(false);
            setShowRejectionInput(false);
            setShowAccountDetails(false);
            setRejectionReason('');
            setAccountDetails({ accountNumber: '', bankName: '', accountName: '' });
        } catch (err) {
            console.error("Error processing voucher action:", err);
            setActionError(err.response?.data?.message || err.message || "Failed to process action");
        } finally {
            setProcessing(false);
        }
    };

    const handleCancel = () => {
        setShowRejectionInput(false);
        setShowAccountDetails(false);
        setRejectionReason('');
        setAccountDetails({ accountNumber: '', bankName: '', accountName: '' });
        setActionError('');
    };

    const calculateClaimAmount = () => {
        if (claim?.claim_amount) return parseFloat(claim.claim_amount);
        if (claim?.form_data?.estimatedCostOfRepairs) return parseFloat(claim.form_data.estimatedCostOfRepairs);
        
        // Default calculation based on policy cover price (adjust as needed)
        const coverPrice = parseFloat(claim?.policy_purchase?.cover_price) || 0;
        return coverPrice * 0.8; // Example: 80% of cover price
    };

    if (loading) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="text-center p-4">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading claim details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
                <Link href="/dashboard/claims" className="btn btn-primary mt-3">
                    Back to Claims List
                </Link>
            </div>
        );
    }

    if (!claim) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="alert alert-warning" role="alert">
                    Claim not found
                </div>
                <Link href="/dashboard/claims" className="btn btn-primary mt-3">
                    Back to Claims List
                </Link>
            </div>
        );
    }

    const claimAmount = calculateClaimAmount();
    const policyDetails = claim.policy_purchase?.policy_details ? 
        JSON.parse(claim.policy_purchase.policy_details)[0] : {};
    
    // Form data sections
    const formData = claim.form_data || {};
    const insuredDetails = {
        insuredName: formData.insuredName,
        insuredAddress: formData.insuredAddress,
        occupation: formData.occupation,
        telephoneNo: formData.telephoneNo,
        policyNo: formData.policyNo,
        lastPremiumPaymentDate: formData.lastPremiumPaymentDate
    };

    const vehicleDetails = {
        vehicleMake: formData.vehicleMake,
        hpOrCc: formData.hpOrCc,
        registeredLettersNumbers: formData.registeredLettersNumbers,
        licenseCategory: formData.licenseCategory,
        vehiclePurpose: formData.vehiclePurpose
    };

    const driverDetails = {
        driverName: formData.driverName,
        driverAge: formData.driverAge,
        driverAddress: formData.driverAddress,
        driverHoldsLicense: formData.driverHoldsLicense,
        driverConvicted: formData.driverConvicted,
        drivingDurationThisType: formData.drivingDurationThisType,
        drivingDurationOtherType: formData.drivingDurationOtherType,
        driverRelationship: formData.driverRelationship
    };

    const accidentDetails = {
        accidentDate: formData.accidentDate,
        accidentTime: formData.accidentTime,
        vehicleInUseWithPermission: formData.vehicleInUseWithPermission,
        exactLocation: formData.exactLocation,
        roadWeatherConditions: formData.roadWeatherConditions,
        estimatedSpeed: formData.estimatedSpeed,
        hornSounded: formData.hornSounded,
        atFault: formData.atFault,
        fullDescription: formData.fullDescription,
        policeWitnessed: formData.policeWitnessed
    };

    const damageDetails = {
        damageDescription: formData.damageDescription,
        vehicleLocationAfterAccident: formData.vehicleLocationAfterAccident,
        estimatedCostOfRepairs: formData.estimatedCostOfRepairs,
        otherPropertyDescription: formData.otherPropertyDescription,
        otherPropertyOwnerName: formData.otherPropertyOwnerName,
        otherPropertyOwnerAddress: formData.otherPropertyOwnerAddress,
        otherPropertyEstimatedCost: formData.otherPropertyEstimatedCost
    };

    const injuryDetails = {
        injuredPersonsDetails: formData.injuredPersonsDetails,
        injuriesDescription: formData.injuriesDescription,
        injuredPersonsHospital: formData.injuredPersonsHospital,
        injuredPersonsDoctor: formData.injuredPersonsDoctor
    };

    const otherDetails = {
        witnessesDetails: formData.witnessesDetails,
        paymentOffered: formData.paymentOffered,
        thirdPartyClaimReceived: formData.thirdPartyClaimReceived,
        currentPremiumPaid: formData.currentPremiumPaid,
        declarationDate: formData.declarationDate
    };

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            {/* Success Alert */}
            {actionSuccess && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">
                    Action completed successfully!
                    <button type="button" className="btn-close" onClick={() => setActionSuccess(false)}></button>
                </div>
            )}

            {/* Header with Status */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="mb-1">
                        Claim: <span className="text-primary">{claim.claim_no || `CLAIM-${claim.id}`}</span>
                    </h4>
                    <div className="d-flex align-items-center gap-2">
                        <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
                            {claim.status.replace(/_/g, ' ').toUpperCase()}
                        </span>
                        <small className="text-muted">
                            Submitted: {new Date(claim.submitted_at).toLocaleDateString()}
                        </small>
                    </div>
                </div>
                
                {/* Discharge Voucher Button */}
                {claim.discharge_voucher_sent_at && !claim.discharge_voucher_accepted_at && (
                    <button 
                        className="btn btn-primary"
                        onClick={() => setShowVoucherModal(true)}
                    >
                        <FaFileInvoiceDollar className="me-2" />
                        View Discharge Voucher
                    </button>
                )}
            </div>

            {/* Main Cards */}
            <div className="row g-4 mb-4">
                {/* Claim Summary Card */}
                <div className="col-lg-4 col-md-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Claim Summary</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex flex-column gap-3">
                                <div>
                                    <h6 className="text-muted mb-1">Claim Amount</h6>
                                    <h4 className="mb-0">{formatAmount(claimAmount)}</h4>
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1">Policy Number</h6>
                                    <p className="mb-0">{claim.policy_purchase?.policy_no || 'N/A'}</p>
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1">Claim Type</h6>
                                    <p className="mb-0 text-capitalize">{claim.claim_type || 'N/A'}</p>
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1">Date of Loss</h6>
                                    <p className="mb-0">
                                        {claim.form_data?.accidentDate ? 
                                            new Date(claim.form_data.accidentDate).toLocaleDateString() : 
                                            'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Vehicle Details Card */}
                <div className="col-lg-4 col-md-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">
                                <FaCarCrash className="me-2" />
                                Vehicle Details
                            </h5>
                        </div>
                        <div className="card-body">
                            {Object.keys(policyDetails).length > 0 ? (
                                <div className="d-flex flex-column gap-2">
                                    <div>
                                        <span className="text-muted">Make/Model:</span> {policyDetails.model || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="text-muted">Registration:</span> {policyDetails.registrationNo || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="text-muted">Year:</span> {policyDetails.year || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="text-muted">Color:</span> {policyDetails.color || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="text-muted">Engine No:</span> {policyDetails.engineNumber || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="text-muted">Chassis No:</span> {policyDetails.chasisNumber || 'N/A'}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-muted">No vehicle details available</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Policy Details Card */}
                <div className="col-lg-4 col-md-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Policy Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex flex-column gap-2">
                                <div>
                                    <span className="text-muted">Cover Price:</span> {formatAmount(claim.policy_purchase?.cover_price)}
                                </div>
                                <div>
                                    <span className="text-muted">Premium:</span> {formatAmount(claim.policy_purchase?.premium)}
                                </div>
                                <div>
                                    <span className="text-muted">Start Date:</span> {claim.policy_purchase?.start_date}
                                </div>
                                <div>
                                    <span className="text-muted">End Date:</span> {claim.policy_purchase?.end_date}
                                </div>
                                <div>
                                    <span className="text-muted">Product:</span> {claim.product?.name || 'N/A'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Claim Form Data Sections */}
            <div className="row g-4 mb-4">
                {/* Insured Details */}
                <div className="col-lg-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Insured Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-borderless">
                                    <tbody>
                                        {Object.entries(insuredDetails).map(([key, value]) => (
                                            <tr key={key}>
                                                <td className="text-muted" style={{ width: '40%' }}>
                                                    {formatKey(key)}:
                                                </td>
                                                <td>{value || 'N/A'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Driver Details */}
                <div className="col-lg-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Driver Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-borderless">
                                    <tbody>
                                        {Object.entries(driverDetails).map(([key, value]) => (
                                            <tr key={key}>
                                                <td className="text-muted" style={{ width: '40%' }}>
                                                    {formatKey(key)}:
                                                </td>
                                                <td>{value || 'N/A'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Accident Details */}
                <div className="col-lg-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Accident Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-borderless">
                                    <tbody>
                                        {Object.entries(accidentDetails).map(([key, value]) => (
                                            <tr key={key}>
                                                <td className="text-muted" style={{ width: '40%' }}>
                                                    {formatKey(key)}:
                                                </td>
                                                <td>{value || 'N/A'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Damage Details */}
                <div className="col-lg-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Damage Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-borderless">
                                    <tbody>
                                        {Object.entries(damageDetails).map(([key, value]) => (
                                            <tr key={key}>
                                                <td className="text-muted" style={{ width: '40%' }}>
                                                    {formatKey(key)}:
                                                </td>
                                                <td>{value || 'N/A'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Injury Details - Only show if there are injuries */}
                {injuryDetails.injuredPersonsDetails && (
                    <div className="col-lg-6">
                        <div className="card h-100 shadow-sm">
                            <div className="card-header bg-primary text-white">
                                <h5 className="card-title mb-0">Injury Details</h5>
                            </div>
                            <div className="card-body">
                                <div className="table-responsive">
                                    <table className="table table-borderless">
                                        <tbody>
                                            {Object.entries(injuryDetails).map(([key, value]) => (
                                                <tr key={key}>
                                                    <td className="text-muted" style={{ width: '40%' }}>
                                                        {formatKey(key)}:
                                                    </td>
                                                    <td>{value || 'N/A'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Other Details */}
                <div className="col-lg-6">
                    <div className="card h-100 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="card-title mb-0">Other Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-borderless">
                                    <tbody>
                                        {Object.entries(otherDetails).map(([key, value]) => (
                                            <tr key={key}>
                                                <td className="text-muted" style={{ width: '40%' }}>
                                                    {formatKey(key)}:
                                                </td>
                                                <td>{value || 'N/A'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Documents Section */}
            <div className="card mb-4 shadow-sm">
                <div className="card-header bg-primary text-white">
                    <h5 className="card-title mb-0">Supporting Documents</h5>
                </div>
                <div className="card-body">
                    {claim.documents?.length > 0 ? (
                        <div className="row g-3">
                            {claim.documents.map(doc => (
                                <div key={doc.id} className="col-md-4 col-sm-6">
                                    <div className="card document-card h-100">
                                        <div className="card-body">
                                            <div className="d-flex align-items-center mb-2">
                                                <div className="avatar avatar-sm me-2">
                                                    <span className="avatar-initial rounded bg-label-secondary">
                                                        <i className="ti ti-file"></i>
                                                    </span>
                                                </div>
                                                <h6 className="mb-0 text-truncate">{doc.document_name}</h6>
                                            </div>
                                            <small className="text-muted d-block mb-2">
                                                Uploaded: {new Date(doc.created_at).toLocaleDateString()}
                                            </small>
                                            <a 
                                                href={doc.file_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="btn btn-sm btn-outline-primary w-100"
                                            >
                                                <FaFileDownload className="me-1" /> View
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted text-center">No documents uploaded</p>
                    )}
                </div>
            </div>

            {/* Discharge Voucher Modal */}
            {showVoucherModal && (
                <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title">Discharge Voucher</h5>
                                <button 
                                    type="button" 
                                    className="btn-close btn-close-white" 
                                    onClick={() => {
                                        setShowVoucherModal(false);
                                        setShowRejectionInput(false);
                                        setShowAccountDetails(false);
                                        setRejectionReason('');
                                        setAccountDetails({ accountNumber: '', bankName: '', accountName: '' });
                                        setActionError('');
                                    }}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="alert alert-info">
                                    Please review the discharge voucher details below
                                </div>

                                <div className="voucher-details p-4 border rounded mb-4">
                                    <div className="text-center mb-4">
                                        <h4>DISCHARGE VOUCHER</h4>
                                        <p className="text-muted">Claim No: {claim.claim_no}</p>
                                    </div>

                                    <div className="row mb-3">
                                        <div className="col-md-6">
                                            <p><strong>Policy Holder:</strong> {claim.user?.firstname} {claim.user?.lastname}</p>
                                            <p><strong>Policy No:</strong> {claim.policy_purchase?.policy_no}</p>
                                        </div>
                                        <div className="col-md-6 text-end">
                                            <p><strong>Date Issued:</strong> {new Date(claim.discharge_voucher_sent_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    <div className="border-top border-bottom py-3 my-3">
                                        <h5 className="text-center">Claim Settlement</h5>
                                    </div>

                                    <div className="row mb-3">
                                        <div className="col-md-6">
                                            <p><strong>Vehicle Make/Model:</strong> {policyDetails.model || 'N/A'}</p>
                                            <p><strong>Registration No:</strong> {policyDetails.registrationNo || 'N/A'}</p>
                                        </div>
                                        <div className="col-md-6">
                                            <p><strong>Claim Amount:</strong> {formatAmount(claimAmount)}</p>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <p className="fw-bold">Terms & Conditions:</p>
                                        <ol className="small">
                                            <li>This discharge voucher constitutes full and final settlement of the above claim</li>
                                            <li>By accepting this voucher, you agree to release the insurer from any further liability</li>
                                            <li>Payment will be processed within 5-7 working days</li>
                                        </ol>
                                    </div>

                                    {actionError && (
                                        <div className="alert alert-danger">{actionError}</div>
                                    )}

                                    {!claim.discharge_voucher_accepted_at && (
                                        <div className="mt-4">
                                            {showRejectionInput && (
                                                <div className="form-group mb-3">
                                                    <label className="form-label">Rejection Reason</label>
                                                    <textarea
                                                        className="form-control"
                                                        rows="3"
                                                        value={rejectionReason}
                                                        onChange={(e) => setRejectionReason(e.target.value)}
                                                        disabled={processing}
                                                        placeholder="Please provide a reason for rejecting the voucher"
                                                    />
                                                </div>
                                            )}

                                            {showAccountDetails && (
                                                <div className="form-group mb-3">
                                                    <label className="form-label">Account Details</label>
                                                    <div className="mb-2">
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            placeholder="Account Number"
                                                            value={accountDetails.accountNumber}
                                                            onChange={(e) => setAccountDetails({ ...accountDetails, accountNumber: e.target.value })}
                                                            disabled={processing}
                                                        />
                                                    </div>
                                                    <div className="mb-2">
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            placeholder="Bank Name"
                                                            value={accountDetails.bankName}
                                                            onChange={(e) => setAccountDetails({ ...accountDetails, bankName: e.target.value })}
                                                            disabled={processing}
                                                        />
                                                    </div>
                                                    <div className="mb-2">
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            placeholder="Account Name"
                                                            value={accountDetails.accountName}
                                                            onChange={(e) => setAccountDetails({ ...accountDetails, accountName: e.target.value })}
                                                            disabled={processing}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <div className="d-flex justify-content-between">
                                                {!showRejectionInput && !showAccountDetails && (
                                                    <>
                                                        <button
                                                            className="btn btn-success"
                                                            onClick={() => {
                                                                setShowAccountDetails(true);
                                                                setShowRejectionInput(false);
                                                                setRejectionReason('');
                                                            }}
                                                            disabled={processing}
                                                        >
                                                            <FaCheckCircle className="me-1" />
                                                            Accept Voucher
                                                        </button>
                                                        <button
                                                            className="btn btn-danger"
                                                            onClick={() => {
                                                                setShowRejectionInput(true);
                                                                setShowAccountDetails(false);
                                                                setAccountDetails({ accountNumber: '', bankName: '', accountName: '' });
                                                            }}
                                                            disabled={processing}
                                                        >
                                                            <FaTimesCircle className="me-1" />
                                                            Reject Voucher
                                                        </button>
                                                    </>
                                                )}

                                                {(showRejectionInput || showAccountDetails) && (
                                                    <>
                                                        <button
                                                            className="btn btn-primary"
                                                            onClick={() => handleVoucherAction(showRejectionInput ? 'reject' : 'accept')}
                                                            disabled={processing || (showRejectionInput && !rejectionReason) || (showAccountDetails && (!accountDetails.accountNumber || !accountDetails.bankName || !accountDetails.accountName))}
                                                        >
                                                            {processing ? (
                                                                <span className="spinner-border spinner-border-sm me-1"></span>
                                                            ) : (
                                                                showRejectionInput ? 'Confirm Rejection' : 'Confirm Acceptance'
                                                            )}
                                                        </button>
                                                        <button
                                                            className="btn btn-secondary"
                                                            onClick={handleCancel}
                                                            disabled={processing}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-4">
                <Link href="/dashboard/claims" className="btn btn-outline-secondary">
                    <i className="ti ti-arrow-left me-1"></i> Back to Claims
                </Link>
            </div>
        </div>
    );
};

// Helper function for status badge classes
function getStatusBadgeClass(status) {
    switch(status) {
        case 'approved':
            return 'bg-success';
        case 'pending':
            return 'bg-warning text-dark';
        case 'rejected':
            return 'bg-danger';
        case 'voucher_sent':
            return 'bg-info';
        case 'paid':
            return 'bg-primary';
        default:
            return 'bg-secondary';
    }
}

function formatKey(key) {
    // Convert camelCase to Title Case
    return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
}

export default ClaimDetails;