import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '@utils/api';
import { formatAmount } from '@components/formatAmount';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getUser, getIsAdmin } from '@utils/auth';
import { 
  FaFileDownload, 
  FaFileInvoiceDollar, 
  FaUserTie, 
  FaUserShield,
  FaCheckCircle,
  FaTimesCircle,
  FaPaperclip,
  FaMoneyBillWave,
  FaUserEdit,
  FaInfoCircle,
  FaCar,
  FaHistory,
  FaChevronDown,
  FaChevronUp,
  FaSpinner,
  FaEdit
} from 'react-icons/fa';

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusMap = {
    pending: { class: 'bg-warning text-dark', text: 'PENDING' },
    approved: { class: 'bg-success', text: 'APPROVED' },
    rejected: { class: 'bg-danger', text: 'REJECTED' },
    ready_for_payment: { class: 'bg-info', text: 'READY FOR PAYMENT' },
    paid: { class: 'bg-primary', text: 'PAID' },
    voucher_sent: { class: 'bg-purple', text: 'VOUCHER SENT' }
  };

  const { class: badgeClass, text } = statusMap[status] || { class: 'bg-secondary', text: status?.toUpperCase() };

  return <span className={`badge ${badgeClass}`}>{text}</span>;
};

// Collapsible Section Component
const CollapsibleSection = ({ title, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="card mb-3 border-0 shadow-sm">
      <div 
        className="card-header bg-light d-flex justify-content-between align-items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h5 className="mb-0">{title}</h5>
        {isOpen ? <FaChevronUp /> : <FaChevronDown />}
      </div>
      {isOpen && <div className="card-body">{children}</div>}
    </div>
  );
};

// Toast Notification Component
const ToastNotification = ({ show, message, type, onClose }) => {
  if (!show) return null;

  return (
    <div className={`toast show position-fixed top-0 end-0 m-3 bg-${type}`} style={{ zIndex: 1100 }}>
      <div className="d-flex">
        <div className="toast-body text-white">{message}</div>
        <button
          type="button"
          className="btn-close btn-close-white me-2 m-auto"
          onClick={onClose}
        />
      </div>
    </div>
  );
};

// Document List Component
const DocumentList = ({ documents }) => {
  if (!documents?.length) {
    return <p className="text-muted text-center">No documents found.</p>;
  }

  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      {documents.map(doc => (
        <div className="col" key={doc.id}>
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <div className="flex-shrink-0">
                  {doc.mime_type?.startsWith('image/') ? (
                    <img 
                      src={doc.file_url} 
                      alt="Thumbnail" 
                      className="rounded" 
                      style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                    />
                  ) : (
                    <FaFileInvoiceDollar className="text-primary" size={24} />
                  )}
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="mb-0 text-truncate">{doc.document_name}</h6>
                  <small className="text-muted">
                    Uploaded by: {doc.uploader?.firstname} {doc.uploader?.lastname}
                  </small>
                </div>
              </div>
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
  );
};

// Invoice List Component
const InvoiceList = ({ invoices }) => {
  if (!invoices?.length) {
    return (
      <div className="alert alert-info">
        No invoices found for this claim.
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover">
        <thead>
          <tr>
            <th>Invoice #</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Description</th>
            <th>Items</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map(invoice => (
            <tr key={invoice.id}>
              <td>{invoice.invoice_number}</td>
              <td>{new Date(invoice.invoice_date).toLocaleDateString()}</td>
              <td>{formatAmount(invoice.total_amount)}</td>
              <td><StatusBadge status={invoice.status} /></td>
              <td>{invoice.description || 'N/A'}</td>
              <td>
                {invoice.breakdown?.length > 0 ? (
                  <ul className="list-unstyled mb-0">
                    {invoice.breakdown.map((item, i) => (
                      <li key={i}>{item.item}: {formatAmount(item.cost)}</li>
                    ))}
                  </ul>
                ) : 'N/A'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Payment List Component (For policy payments/transactions)
const PaymentList = ({ payments }) => {
  if (!payments?.length) {
    return (
      <div className="alert alert-info">
        No payments found for this policy.
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Method</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(payment => (
            <tr key={payment.id}>
              <td>{payment.transaction_ref}</td>
              <td>{formatAmount(payment.amount)}</td>
              <td><StatusBadge status={payment.payment_status} /></td>
              <td>{payment.method?.toUpperCase() || 'N/A'}</td>
              <td>{new Date(payment.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Agent Info Component (NEW)
const AgentInfo = ({ agent, marketer, broker }) => {
  const person = agent || marketer || broker;
  if (!person) {
    return <p className="text-muted text-center">No agent, marketer, or broker assigned.</p>;
  }

  const type = agent ? 'Agent' : marketer ? 'Marketer' : 'Broker';
  return (
    <div className="card mb-3 border-0 shadow-sm">
      <div className="card-header bg-light">
        <h5 className="mb-0"><FaUserTie className="me-2" />{type} Information</h5>
      </div>
      <div className="card-body">
        <div className="row">
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Name</h6>
            <p className="fw-bold">{person.firstname} {person.lastname}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Email</h6>
            <p className="fw-bold">{person.email}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Phone</h6>
            <p className="fw-bold">{person.phone || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Car Info Component (NEW)
const CarInfo = ({ car }) => {
  if (!car) {
    return <p className="text-muted text-center">No vehicle information available.</p>;
  }

  return (
    <div className="card mb-3 border-0 shadow-sm">
      <div className="card-header bg-light">
        <h5 className="mb-0"><FaCar className="me-2" />Vehicle Information</h5>
      </div>
      <div className="card-body">
        <div className="row">
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Registration No</h6>
            <p className="fw-bold">{car.registrationNo || 'N/A'}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Model</h6>
            <p className="fw-bold">{car.model || 'N/A'}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Chassis Number</h6>
            <p className="fw-bold">{car.chasisNumber || 'N/A'}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Vehicle Make</h6>
            <p className="fw-bold">{car.vehicleMake || 'N/A'}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Vehicle Type</h6>
            <p className="fw-bold">{car.vehicleType || 'N/A'}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Year</h6>
            <p className="fw-bold">{car.year || 'N/A'}</p>
          </div>
          <div className="col-md-6 mb-3">
            <h6 className="text-muted small">Color</h6>
            <p className="fw-bold">{car.color || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryList = ({ history, title }) => {
  if (!history?.length) {
    return (
      <div className="alert alert-info">
        No {title.toLowerCase()} history available.
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Previous Amount</th>
            <th>New Amount</th>
            <th>Reason</th>
            <th>Updated By</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry, index) => (
            <tr key={index}>
              <td>{new Date(entry.timestamp).toLocaleString()}</td>
              <td>{formatAmount(entry.previous_amount)}</td>
              <td>{formatAmount(entry.new_amount)}</td>
              <td>{entry.reason || 'N/A'}</td>
              <td>
                {entry.updater ? (
                  `${entry.updater.firstname} ${entry.updater.lastname}`
                ) : (
                  `User ID: ${entry.updated_by}`
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Assignment Notes Component
const AssignmentNotes = ({ assignments }) => {
  const notes = assignments?.filter(a => a.assigned_user_notes || a.notes) || [];
  
  if (!notes.length) return null;

  return (
    <div className="mt-4">
      <h5>Assignment Notes</h5>
      {notes.map(assignment => (
        <div key={assignment.id} className="mb-4 p-3 bg-light rounded">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="mb-0">
              {assignment.assignment_type}: {assignment.assignee.firstname} {assignment.assignee.lastname}
            </h6>
            <StatusBadge status={assignment.status} />
          </div>
          
          {assignment.notes && (
            <div className="mb-3">
              <strong>Admin Notes:</strong>
              <p className="mb-0">{assignment.notes}</p>
            </div>
          )}
          
          {assignment.assigned_user_notes && (
            <div className="mb-3">
              <strong>Assignee Notes:</strong>
              <p className="mb-0">{assignment.assigned_user_notes}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Helper function to parse discharge voucher history
const parseDischargeVoucherHistory = (historyString) => {
  try {
    return JSON.parse(historyString);
  } catch (e) {
    console.error("Error parsing discharge voucher history:", e);
    return [];
  }
};

const ClaimDetails = ({ claimId }) => {
  const router = useRouter();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assessors, setAssessors] = useState([]);
  const [adjusters, setAdjusters] = useState([]);
  const [selectedAssessor, setSelectedAssessor] = useState('');
  const [selectedAdjuster, setSelectedAdjuster] = useState('');
  const [assessorNotes, setAssessorNotes] = useState('');
  const [adjusterNotes, setAdjusterNotes] = useState('');
  const [surveyNotes, setSurveyNotes] = useState(''); // NEW: Notes for Survey Team
  const [canManageClaims, setCanManageClaims] = useState(false);
  const [isSendingDischargeVoucher, setIsSendingDischargeVoucher] = useState(false);
  const [isSendingForApproval, setIsSendingForApproval] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [showClaimAmountModal, setShowClaimAmountModal] = useState(false);
  const [newClaimAmount, setNewClaimAmount] = useState('');
  const [claimAmountReason, setClaimAmountReason] = useState('');
  const [isUpdatingClaimAmount, setIsUpdatingClaimAmount] = useState(false);
  const [showReserveAmountModal, setShowReserveAmountModal] = useState(false); 
  const [newReserveAmount, setNewReserveAmount] = useState(''); 
  const [reserveReason, setReserveReason] = useState('');
  const [isUpdatingReserveAmount, setIsUpdatingReserveAmount] = useState(false); 
  const toastTimeoutRef = useRef(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Show toast notification
  const showNotification = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);

    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }

    toastTimeoutRef.current = setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  // Fetch claim details
  const fetchClaimDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_BASE_URL}/claims/${claimId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch claim details');
      }

      const data = await response.json();
      setClaim(data);
      setNewClaimAmount(data.claim_amount || '');
      setNewReserveAmount(data.reserve_amount || ''); 
    } catch (err) {
      setError(err.message);
      console.error("Error fetching claim:", err);
    } finally {
      setLoading(false);
    }
  };

// Inside ClaimDetails.jsx
const fetchAssignees = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    // Check user role and department from localStorage
    const user = getUser();
    const role = user?.role || localStorage.getItem('role') || '';
    const department = localStorage.getItem('department') || '';
    const isUnderwriter = role === 'underwriter' || department.toLowerCase() === 'underwriting';

    // Set canManageClaims for underwriters or Underwriting department
    setCanManageClaims(isUnderwriter || getIsAdmin());

    const response = await fetch(`${API_BASE_URL}/assignees`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch assignees');
    }

    const data = await response.json();
    setAssessors(data.assignees?.filter(u => u.role_name === 'Loss Assessors') || []);
    setAdjusters(data.assignees?.filter(u => u.role_name === 'Loss Adjusters') || []);
  } catch (err) {
    console.error("Error fetching assignees:", err);
    showNotification(
      err.message === 'Unauthorized to access assignees list.'
        ? 'You do not have permission to assign team members.'
        : 'Failed to load assignees. You can still manage claims.',
      'warning'
    );
    // Fallback: Ensure canManageClaims is set for underwriters
    const user = getUser();
    const role = user?.role || localStorage.getItem('role') || '';
    const department = localStorage.getItem('department') || '';
    const isUnderwriter = role === 'underwriter' || department.toLowerCase() === 'underwriting';
    setCanManageClaims(isUnderwriter || getIsAdmin());
  }
};

  // Handle user assignment
  const handleAssignUser = async (type, userId, notes) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/claims/${claimId}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assigned_to_user_id: userId,
          assignment_type: type,
          notes: notes,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Failed to assign ${type}`);
      }

      showNotification(`Successfully assigned ${type}!`, 'success');
      fetchClaimDetails();
    } catch (err) {
      console.error(`Error assigning ${type}:`, err);
      showNotification(err.message, 'danger');
    }
  };

  // Handle sending for approval
  const handleSendForApproval = async () => {
    if (!confirm('Are you sure you want to send this claim for approval?')) return;

    try {
      setIsSendingForApproval(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/claims/${claimId}/send-for-approval`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to send for approval');
      }

      showNotification('Claim sent for approval!', 'success');
      fetchClaimDetails();
    } catch (err) {
      console.error("Error sending for approval:", err);
      showNotification(err.message, 'danger');
    } finally {
      setIsSendingForApproval(false);
    }
  };

  // Handle discharge voucher
  const handleSendDischargeVoucher = async () => {
    if (!confirm('Send discharge voucher to client?')) return;

    try {
      setIsSendingDischargeVoucher(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/claims/${claimId}/send-discharge-voucher`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to send discharge voucher');
      }

      showNotification('Discharge voucher sent!', 'success');
      fetchClaimDetails();
    } catch (err) {
      console.error("Error sending discharge voucher:", err);
      showNotification(err.message, 'danger');
    } finally {
      setIsSendingDischargeVoucher(false);
    }
  };

  // Handle updating claim amount
  const handleUpdateClaimAmount = async () => {
    if (!newClaimAmount || isNaN(parseFloat(newClaimAmount)) || parseFloat(newClaimAmount) < 0) {
      showNotification('Please enter a valid claim amount', 'danger');
      return;
    }

    try {
      setIsUpdatingClaimAmount(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/claims/${claimId}/update-amount`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          claim_amount: parseFloat(newClaimAmount),
          reason: claimAmountReason, // <-- NEW: Include optional reason
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update claim amount');
      }

      showNotification('Claim amount updated successfully!', 'success');
      setShowClaimAmountModal(false);
      setClaimAmountReason(''); // Reset reason
      fetchClaimDetails();
    } catch (err) {
      console.error("Error updating claim amount:", err);
      showNotification(err.message, 'danger');
    } finally {
      setIsUpdatingClaimAmount(false);
    }
  };

  // Handle updating reserve amount
  const handleUpdateReserveAmount = async () => {
    if (!newReserveAmount || isNaN(parseFloat(newReserveAmount)) || parseFloat(newReserveAmount) < 0) {
      showNotification('Please enter a valid reserve amount', 'danger');
      return;
    }

    try {
      setIsUpdatingReserveAmount(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/claims/${claimId}/update-reserve`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reserve_amount: parseFloat(newReserveAmount),
          reason: reserveReason, // <-- NEW: Include optional reason
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update reserve amount');
      }

      showNotification('Reserve amount updated successfully!', 'success');
      setShowReserveAmountModal(false);
      setReserveReason(''); // Reset reason
      fetchClaimDetails();
    } catch (err) {
      console.error("Error updating reserve amount:", err);
      showNotification(err.message, 'danger');
    } finally {
      setIsUpdatingReserveAmount(false);
    }
  };

  // Initialize data
  useEffect(() => {
    if (router.isReady && claimId) {
      fetchClaimDetails();
      fetchAssignees();
    }
  }, [router.isReady, claimId]);

  // Loading state
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
        <FaSpinner className="spinner text-primary" size={32} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="alert alert-danger">
        <h5>Error Loading Claim</h5>
        <p>{error}</p>
        <Link href="/dashboard/claims" className="btn btn-primary">
          Back to Claims List
        </Link>
      </div>
    );
  }

  // No claim found
  if (!claim) {
    return (
      <div className="alert alert-warning">
        <h5>Claim Not Found</h5>
        <Link href="/dashboard/claims" className="btn btn-primary">
          Back to Claims List
        </Link>
      </div>
    );
  }

  // Calculate payment summary
  const paidAmount = claim.payments?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0;
  const balance = parseFloat(claim.claim_amount || 0) - paidAmount;

  // Get adjuster revised data from the first assignment
  const adjusterRevisedData = claim.assignments?.[0]?.adjuster_revised_data || {};

  // Get cover details
  const cover = claim.policy_purchase?.cover_id && claim.product?.covers
    ? claim.product.covers.find(cover => cover.id === parseInt(claim.policy_purchase.cover_id))
    : null;
  const coverName = cover?.cover_type || 'N/A';
  const coverPrice = cover?.price ? formatAmount(cover.price) : 'N/A';

  // Split form_data into two columns
  const formDataEntries = claim.form_data ? Object.entries(claim.form_data) : [];
  const midPoint = Math.ceil(formDataEntries.length / 2);
  const formDataLeft = formDataEntries.slice(0, midPoint);
  const formDataRight = formDataEntries.slice(midPoint);

  // Get car details (Adjusted to parse the string as JSON)
  const carDetails = claim.policy_purchase?.policy_details ? JSON.parse(claim.policy_purchase.policy_details)[0] : null;

  // Render
  return (
    <div className="container-fluid px-4 py-4">
      <style jsx>{`
        .nav-tabs {
          border-bottom: 2px solid #dee2e6;
        }
        .nav-tabs .nav-link {
          border: none;
          border-bottom: 2px solid transparent;
          color: #495057;
          padding-bottom: 0.5rem;
        }
        .nav-tabs .nav-link:hover {
          border-bottom: 2px solid #007bff;
          color: #007bff;
        }
        .nav-tabs .nav-link.active {
          border-bottom: 2px solid #007bff;
          color: #007bff;
          background-color: transparent;
        }
      `}</style>

      <ToastNotification 
        show={showToast} 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setShowToast(false)} 
      />

      {/* Claim Amount Update Modal */}
      <div className={`modal fade ${showClaimAmountModal ? 'show d-block' : ''}`} tabIndex="-1" style={{ backgroundColor: showClaimAmountModal ? 'rgba(0,0,0,0.5)' : 'transparent' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Update Claim Amount</h5>
              <button type="button" className="btn-close" onClick={() => setShowClaimAmountModal(false)}></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="claimAmountInput" className="form-label">New Claim Amount</label>
                <input
                  type="number"
                  className="form-control"
                  id="claimAmountInput"
                  value={newClaimAmount}
                  onChange={(e) => setNewClaimAmount(e.target.value)}
                  placeholder="Enter claim amount"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="claimAmountReason" className="form-label">Reason (optional)</label>
                <textarea
                  className="form-control"
                  id="claimAmountReason"
                  rows="3"
                  value={claimAmountReason}
                  onChange={(e) => setClaimAmountReason(e.target.value)}
                  placeholder="Enter reason for change (optional)"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowClaimAmountModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUpdateClaimAmount}
                disabled={isUpdatingClaimAmount}
              >
                {isUpdatingClaimAmount ? (
                  <>
                    <FaSpinner className="spinner me-2" />
                    Updating...
                  </>
                ) : (
                  'Update Amount'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reserve Amount Update Modal */}
      <div className={`modal fade ${showReserveAmountModal ? 'show d-block' : ''}`} tabIndex="-1" style={{ backgroundColor: showReserveAmountModal ? 'rgba(0,0,0,0.5)' : 'transparent' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Update Claims Reserve</h5>
              <button type="button" className="btn-close" onClick={() => setShowReserveAmountModal(false)}></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="reserveAmountInput" className="form-label">New Reserve Amount</label>
                <input
                  type="number"
                  className="form-control"
                  id="reserveAmountInput"
                  value={newReserveAmount}
                  onChange={(e) => setNewReserveAmount(e.target.value)}
                  placeholder="Enter reserve amount"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="reserveReason" className="form-label">Reason (optional)</label>
                <textarea
                  className="form-control"
                  id="reserveReason"
                  rows="3"
                  value={reserveReason}
                  onChange={(e) => setReserveReason(e.target.value)}
                  placeholder="Enter reason for change (optional)"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowReserveAmountModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUpdateReserveAmount}
                disabled={isUpdatingReserveAmount}
              >
                {isUpdatingReserveAmount ? (
                  <>
                    <FaSpinner className="spinner me-2" />
                    Updating...
                  </>
                ) : (
                  'Update Reserve'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-2 text-primary">
            Claim Details: {claim.claim_no}
          </h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link href="/dashboard">Dashboard</Link></li>
              <li className="breadcrumb-item"><Link href="/dashboard/claims">Claims</Link></li>
              <li className="breadcrumb-item active">{claim.claim_no}</li>
            </ol>
          </nav>
        </div>
        <StatusBadge status={claim.status} />
      </div>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <FaInfoCircle className="me-1" /> Overview
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <FaPaperclip className="me-1" /> Documents
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'financial' ? 'active' : ''}`}
            onClick={() => setActiveTab('financial')}
          >
            <FaMoneyBillWave className="me-1" /> Financial
          </button>
        </li>
        {canManageClaims && (
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'actions' ? 'active' : ''}`}
              onClick={() => setActiveTab('actions')}
            >
              <FaUserEdit className="me-1" /> Actions
            </button>
          </li>
        )}
      </ul>

      <div className="tab-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="row">
            <div className="col-lg-4 mb-4">
              <CollapsibleSection title="Claim Summary">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Claim Number</h6>
                    <p className="fw-bold">{claim.claim_no}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Claim Type</h6>
                    <p className="fw-bold">{claim.claim_type}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Date Created</h6>
                    <p className="fw-bold">{new Date(claim.created_at).toLocaleString()}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Last Updated</h6>
                    <p className="fw-bold">{new Date(claim.updated_at).toLocaleString()}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Reserve Amount</h6>
                    <div className="d-flex align-items-center">
                      <p className="fw-bold mb-0">{formatAmount(claim.reserve_amount) || 'N/A'}</p>
                      {canManageClaims && (
                        <button
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setShowReserveAmountModal(true)}
                          title="Edit Reserve Amount"
                        >
                          <FaEdit className="text-primary" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Initiator Details">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Name</h6>
                    <p className="fw-bold">{claim.initiator?.firstname} {claim.initiator?.lastname}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Email</h6>
                    <p className="fw-bold">{claim.initiator?.email}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Phone</h6>
                    <p className="fw-bold">{claim.initiator?.phone}</p>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Approvals">
                {claim.approvals === 'no approval configured' ? (
                  <p className="text-muted text-center">No approval configured</p>
                ) : Array.isArray(claim.approvals) && claim.approvals.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-striped table-hover">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Role</th>
                          <th>Department</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {claim.approvals.map((approver, index) => (
                          <tr key={index}>
                            <td>{approver.firstname} {approver.lastname}</td>
                            <td>{approver.roles?.name || 'N/A'}</td>
                            <td>{approver.department?.name || 'N/A'}</td>
                            <td>
                              {claim.approvals[index]?.status ? (
                                <StatusBadge status={claim.approvals[index].status} />
                              ) : (
                                <StatusBadge status="pending" />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted text-center">No approvers assigned</p>
                )}
              </CollapsibleSection>
            </div>

            <div className="col-lg-8 mb-4">
              <CollapsibleSection title="Policy Details">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Policy Number</h6>
                    <p className="fw-bold">{claim.policy_purchase?.policy_no || 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Cover Amount</h6>
                    <p className="fw-bold">{formatAmount(claim.policy_purchase?.cover_price) || 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Premium</h6>
                    <p className="fw-bold">{formatAmount(claim.policy_purchase?.premium) || 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Product Name</h6>
                    <p className="fw-bold">{claim.product?.name || 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Parent Product</h6>
                    <p className="fw-bold">{claim.product?.parent?.name || 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Grandparent Product</h6>
                    <p className="fw-bold">{claim.product?.parent?.parent?.name || 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Cover Name</h6>
                    <p className="fw-bold">{coverName}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Cover Price</h6>
                    <p className="fw-bold">{coverPrice}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">Start Date</h6>
                    <p className="fw-bold">{claim.policy_purchase?.start_date ? new Date(claim.policy_purchase.start_date).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="text-muted small">End Date</h6>
                    <p className="fw-bold">{claim.policy_purchase?.end_date ? new Date(claim.policy_purchase.end_date).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>
                <CarInfo car={carDetails} />
                <AgentInfo
                  agent={claim.policy_purchase?.agent}
                  marketer={claim.policy_purchase?.marketer}
                  broker={claim.policy_purchase?.broker}
                />
              </CollapsibleSection>

              <CollapsibleSection title="Claim Data">
                <div className="row">
                  <div className="col-md-6 mb-4">
                    <div className="card shadow-sm h-100">
                      <div className="card-header bg-light">
                        <h5 className="mb-0">Original Claim Form Data</h5>
                      </div>
                      <div className="card-body">
                        {formDataEntries.length > 0 ? (
                          <div className="row">
                            <div className="col-md-6">
                              {formDataLeft.map(([key, value]) => (
                                <div className="mb-3" key={`original-${key}`}>
                                  <h6 className="text-muted small">
                                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                  </h6>
                                  <p className="fw-bold">{value || 'N/A'}</p>
                                </div>
                              ))}
                            </div>
                            <div className="col-md-6">
                              {formDataRight.map(([key, value]) => (
                                <div className="mb-3" key={`original-${key}`}>
                                  <h6 className="text-muted small">
                                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                  </h6>
                                  <p className="fw-bold">{value || 'N/A'}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-muted">No form data available</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6 mb-4">
                    <div className="card shadow-sm h-100">
                      <div className="card-header bg-light">
                        <div className="d-flex justify-content-between align-items-center">
                          <h5 className="mb-0">Adjuster Revised Data</h5>
                          <StatusBadge status={claim.assignments?.[0]?.status} />
                        </div>
                      </div>
                      <div className="card-body">
                        {Object.keys(adjusterRevisedData).length > 0 ? (
                          <>
                            {claim.assignments?.[0]?.assigned_user_notes && (
                              <div className="mb-3 mt-3 p-3 bg-light rounded">
                                <h6 className="text-muted small">Adjuster Notes</h6>
                                <p className="fw-bold text-primary">{claim.assignments[0].assigned_user_notes}</p>
                              </div>
                            )}
                            <div className="row">
                              <div className="col-12">
                                {Object.entries(adjusterRevisedData).map(([key, value]) => (
                                  <div className="mb-3" key={`revised-${key}`}>
                                    <h6 className="text-muted small">
                                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                    </h6>
                                    <p className="fw-bold text-primary">{value || 'N/A'}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        ) : (
                          <p className="text-muted">No revised data available</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="row">
            <div className="col-12 mb-4">
              <CollapsibleSection title="Client Documents" defaultOpen={true}>
                <DocumentList documents={claim.documents?.filter(doc => 
                  String(doc.uploader_id) === String(claim.initiator_id)
                )} />
              </CollapsibleSection>
            </div>

            <div className="col-12 mb-4">
              <CollapsibleSection title="Assigned User Documents">
                <DocumentList documents={claim.documents?.filter(doc => 
                  String(doc.uploader_id) === String(claim.user_id)
                )} />
              </CollapsibleSection>
            </div>

            <div className="col-12 mb-4">
              <CollapsibleSection title="Assessor/Adjuster Documents">
                <DocumentList documents={claim.documents?.filter(doc => 
                  claim.assignments?.some(assign => 
                    String(assign.assignee.id) === String(doc.uploader_id)
                  )
                )} />
              </CollapsibleSection>
            </div>

            <div className="col-12">
              <CollapsibleSection title="Internal Documents">
                <DocumentList documents={claim.documents?.filter(doc => 
                  String(doc.uploader_id) !== String(claim.user_id) &&
                  String(doc.uploader_id) !== String(claim.initiator_id) &&
                  !claim.assignments?.some(assign => 
                    String(assign.assignee.id) === String(doc.uploader_id)
                  )
                )} />
              </CollapsibleSection>
            </div>
          </div>
        )}

        {/* Financial Tab */}
        {activeTab === 'financial' && (
          <div className="row">
            <div className="col-12 mb-4">
              <CollapsibleSection title="Policy Payments">
                <PaymentList payments={claim.policy_purchase?.transactions} /> 
              </CollapsibleSection>
            </div>

            <div className="col-12 mb-4">
              <CollapsibleSection title="Invoices">
                <InvoiceList invoices={claim.invoices} />
              </CollapsibleSection>
            </div>

            <div className="col-12 mb-4">
              <CollapsibleSection title="Payment Status">
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <h6 className="text-muted small">Claim Amount</h6>
                    <div className="d-flex align-items-center">
                      <p className="fw-bold mb-0">{formatAmount(claim.claim_amount) || 'N/A'}</p>
                      {canManageClaims && (
                        <button
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setShowClaimAmountModal(true)}
                          title="Edit Claim Amount"
                        >
                          <FaEdit className="text-primary" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="col-md-4 mb-3">
                    <h6 className="text-muted small">Paid Amount</h6>
                    <p className="fw-bold">{formatAmount(paidAmount)}</p>
                  </div>
                  <div className="col-md-4 mb-3">
                    <h6 className="text-muted small">Balance</h6>
                    <p className={`fw-bold ${balance > 0 ? 'text-danger' : 'text-success'}`}>
                      {formatAmount(balance)}
                    </p>
                  </div>
                  <div className="col-md-4 mb-3">
                    <h6 className="text-muted small">Reserve Amount</h6>
                    <div className="d-flex align-items-center">
                      <p className="fw-bold mb-0">{formatAmount(claim.reserve_amount) || 'N/A'}</p>
                      {canManageClaims && (
                        <button
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setShowReserveAmountModal(true)}
                          title="Edit Reserve Amount"
                        >
                          <FaEdit className="text-primary" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </CollapsibleSection>
            </div>

            <div className="col-12 mb-4">
              <CollapsibleSection title="Claim Amount History">
                <HistoryList history={claim.claim_amount_history} title="Claim Amount" updater={claim.claim_amount_updater} />
              </CollapsibleSection>
            </div>

            <div className="col-12 mb-4">
              <CollapsibleSection title="Reserve History">
                <HistoryList history={claim.reserve_history} title="Reserve" updater={claim.reserve_updater} />
              </CollapsibleSection>
            </div>

            <div className="col-12">
              <CollapsibleSection title="Discharge Voucher Status">
                {claim.discharge_voucher_sent_at ? (
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <h6 className="text-muted small">Status</h6>
                      <p>
                        {claim.discharge_voucher_accepted_at ? (
                          <span className="badge bg-success">Accepted</span>
                        ) : claim.discharge_voucher_rejection_reason ? (
                          <span className="badge bg-danger">Rejected</span>
                        ) : (
                          <span className="badge bg-warning">Pending</span>
                        )}
                      </p>
                    </div>
                    <div className="col-md-4 mb-3">
                      <h6 className="text-muted small">Sent Date</h6>
                      <p className="fw-bold">{new Date(claim.discharge_voucher_sent_at).toLocaleString()}</p>
                    </div>
                    {claim.discharge_voucher_accepted_at && (
                      <div className="col-md-4 mb-3">
                        <h6 className="text-muted small">Accepted Date</h6>
                        <p className="fw-bold">{new Date(claim.discharge_voucher_accepted_at).toLocaleString()}</p>
                      </div>
                    )}
                    {claim.discharge_voucher_rejection_reason && (
                      <div className="col-12 mb-3">
                        <h6 className="text-muted small">Rejection Reason</h6>
                        <p className="fw-bold text-danger">{claim.discharge_voucher_rejection_reason}</p>
                      </div>
                    )}
                    {claim.discharge_voucher_history && (
                      <div className="col-12 mt-3">
                        <h6 className="text-muted small">History</h6>
                        <div className="table-responsive">
                          <table className="table table-sm">
                            <tbody>
                              {parseDischargeVoucherHistory(claim.discharge_voucher_history).map((item, index) => (
                                <tr key={index}>
                                  <td>
                                    {item.action === 'accepted' ? (
                                      <FaCheckCircle className="text-success me-2" />
                                    ) : item.action === 'rejected' ? (
                                      <FaTimesCircle className="text-danger me-2" />
                                    ) : (
                                      <FaHistory className="text-info me-2" />
                                    )}
                                    {item.action}
                                  </td>
                                  <td>{new Date(item.timestamp).toLocaleString()}</td>
                                  <td>by {item.user_name || `User ID: ${item.by_user_id}`}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted">No discharge voucher has been sent</p>
                )}
              </CollapsibleSection>
            </div>
          </div>
        )}

        {/* Actions Tab */}
        {activeTab === 'actions' && canManageClaims && (
          <div className="row">
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-light">
                  <h5 className="mb-0">Assign Team Members</h5>
                </div>
                <div className="card-body">
                  <div className="mb-4">
                    <label className="form-label">Assign Loss Assessor</label>
                    <select
                      className="form-select mb-2"
                      value={selectedAssessor}
                      onChange={(e) => setSelectedAssessor(e.target.value)}
                    >
                      <option value="">Select assessor...</option>
                      {assessors.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.firstname} {user.lastname}
                        </option>
                      ))}
                    </select>
                    {selectedAssessor && (
                      <textarea
                        className="form-control mb-3"
                        rows="3"
                        placeholder="Notes (optional)"
                        value={assessorNotes}
                        onChange={(e) => setAssessorNotes(e.target.value)}
                      />
                    )}
                    <button
                      className="btn btn-primary w-100"
                      onClick={() => handleAssignUser('Loss Assessors', selectedAssessor, assessorNotes)}
                      disabled={!selectedAssessor}
                    >
                      Assign Assessor
                    </button>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Assign Loss Adjuster</label>
                    <select
                      className="form-select mb-2"
                      value={selectedAdjuster}
                      onChange={(e) => setSelectedAdjuster(e.target.value)}
                    >
                      <option value="">Select adjuster...</option>
                      {adjusters.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.firstname} {user.lastname}
                        </option>
                      ))}
                    </select>
                    {selectedAdjuster && (
                      <textarea
                        className="form-control mb-3"
                        rows="3"
                        placeholder="Notes (optional)"
                        value={adjusterNotes}
                        onChange={(e) => setAdjusterNotes(e.target.value)}
                      />
                    )}
                    <button
                      className="btn btn-primary w-100"
                      onClick={() => handleAssignUser('Loss Adjusters', selectedAdjuster, adjusterNotes)}
                      disabled={!selectedAdjuster}
                    >
                      Assign Adjuster
                    </button>
                  </div>

                  <div className="mb-4"> {/* NEW: Survey Team Assignment */}
                    <label className="form-label">Assign Survey Team</label>
                    <textarea
                      className="form-control mb-3"
                      rows="3"
                      placeholder="Notes (optional)"
                      value={surveyNotes}
                      onChange={(e) => setSurveyNotes(e.target.value)}
                    />
                    <button
                      className="btn btn-primary w-100"
                      onClick={() => handleAssignUser('Survey Team', null, surveyNotes)}
                    >
                      Assign Survey Team
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-light">
                  <h5 className="mb-0">Claim Processing</h5>
                </div>
                <div className="card-body">
                  <div className="d-grid gap-3">
                    <button
                      className="btn btn-success"
                      onClick={handleSendForApproval}
                      disabled={isSendingForApproval || claim.status === 'voucher_sent'}
                    >
                      {isSendingForApproval ? (
                        <>
                          <FaSpinner className="spinner me-2" />
                          Processing...
                        </>
                      ) : 'Send for Approval'}
                    </button>

                    <button
                      className="btn btn-primary"
                      onClick={handleSendDischargeVoucher}
                      disabled={isSendingDischargeVoucher || claim.status === 'voucher_sent'}
                    >
                      {isSendingDischargeVoucher ? (
                        <>
                          <FaSpinner className="spinner me-2" />
                          Processing...
                        </>
                      ) : claim.status === 'voucher_sent' ? 'Voucher Already Sent' : 'Send Discharge Voucher'}
                    </button>

                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="financeReviewSwitch"
                        checked={claim.status === 'ready_for_payment'}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleSendForApproval();
                          }
                        }}
                        disabled={!['approved', 'adjusted'].includes(claim.status)}
                      />
                      <label className="form-check-label" htmlFor="financeReviewSwitch">
                        Mark as Ready for Finance Review
                      </label>
                      {claim.status === 'ready_for_payment' && (
                        <div className="text-success small">Claim is ready for payment</div>
                      )}
                      {!['approved', 'adjusted', 'ready_for_payment'].includes(claim.status) && (
                        <div className="text-warning small">Claim must be approved first</div>
                      )}
                    </div>
                  </div>

                  <AssignmentNotes assignments={claim.assignments} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClaimDetails;