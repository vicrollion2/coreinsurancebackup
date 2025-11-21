import DashboardAgent from '@components/layoutunderwriter';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { API_BASE_URL, API_DOCUMENT_URL } from '@utils/api';
import { getToken, getIsAdmin } from '@utils/auth';

const formatAmount = (value) => {
  if (!value) return 'N/A';
  const num = parseFloat(value);
  if (isNaN(num)) return 'N/A';
  if (num >= 1_000_000) return `₦${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `₦${(num / 1_000).toFixed(1)}k`;
  return `₦${num.toLocaleString()}`;
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatFieldName = (fieldName) => {
  return fieldName
    .split(/[_ ]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const UnderwritingLifeProposalDetails = () => {
  const router = useRouter();
  const { reference_number } = router.query;
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notes, setNotes] = useState('');
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState('user');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');

  useEffect(() => {
    setToken(getToken());
    setIsAdmin(getIsAdmin());
  }, []);

  useEffect(() => {
    if (!router.isReady) return;

    if (!reference_number || !token) {
      const errorMessage = !reference_number ? "Reference number is missing." : "Authentication token is missing.";
      setError(errorMessage);
      setLoading(false);
      return;
    }

    const fetchProposal = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setProposal(data.proposal);
        setNotes(data.proposal.underwriter_notes || '');
        setLoading(false);
      } catch (err) {
        console.error('Error fetching proposal:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProposal();
  }, [reference_number, token, router.isReady]);

  const handleApprove = async () => {
  

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}/approve`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProposal(data.proposal);
      alert('Proposal approved successfully.');
    } catch (error) {
      console.error('Error approving proposal:', error);
      alert('Failed to approve proposal.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReject = async () => {
    if (!isAdmin) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}/reject`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProposal(data.proposal);
      alert('Proposal rejected successfully.');
    } catch (error) {
      console.error('Error rejecting proposal:', error);
      alert('Failed to reject proposal.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateNotes = async () => {
  

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}/notes`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProposal(data.proposal);
      alert('Notes updated successfully.');
    } catch (error) {
      console.error('Error updating notes:', error);
      alert('Failed to update notes.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendEmail = async () => {
    if (!isAdmin) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}/send-email`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient: emailRecipient,
          subject: emailSubject,
          message: emailMessage,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      alert('Email sent successfully.');
      setEmailModalOpen(false);
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Failed to send email.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendSchedule = async () => {
    if (!isAdmin) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}/send-schedule`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      alert('Schedule sent successfully.');
    } catch (error) {
      console.error('Error sending schedule:', error);
      alert('Failed to send schedule.');
    } finally {
      setIsUpdating(false);
    }
  };

  const renderProposalDetails = () => (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-file-text me-2"></i>
          Proposal Information
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-6">
            <small className="text-muted d-block">Reference Number</small>
            <span className="fw-semibold">{proposal.reference_number}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Status</small>
            <span className={`badge ${proposal.status === 'approved' ? 'bg-success' : proposal.status === 'under_review' ? 'bg-warning' : proposal.status === 'rejected' ? 'bg-danger' : 'bg-info'}`}>
              {proposal.status}
            </span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Payment Method</small>
            <span className="fw-semibold">{proposal.payment_method || 'N/A'}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Created At</small>
            <span className="fw-semibold">{formatDate(proposal.created_at)}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Submitted At</small>
            <span className="fw-semibold">{formatDate(proposal.submitted_at)}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Reviewed At</small>
            <span className="fw-semibold">{formatDate(proposal.reviewed_at)}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Sum Assured</small>
            <span className="fw-semibold">{formatAmount(proposal.proposal_data?.sumAssured)}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Premium</small>
            <span className="fw-semibold">{formatAmount(proposal.proposal_data?.premium)}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Policy Type</small>
            <span className="fw-semibold">{proposal.proposal_data?.policyType || 'N/A'}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Payment Frequency</small>
            <span className="fw-semibold">{proposal.proposal_data?.paymentFrequency || 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProposalDetailsContent = () => {
    if (!proposal?.proposal_data || !proposal?.policy_details) {
      return <p className="text-muted mb-0">No details available</p>;
    }

    const { proposal_data, policy_details } = proposal;

    return (
      <div className="row g-2">
        <div className="col-12 mt-2 pt-2 border-top">
          <small className="text-muted d-block mb-1">Personal Information</small>
          <div className="row g-2">
            {Object.entries(proposal_data).map(([key, value]) => {
              if (['sumAssured', 'premium', 'policyType', 'paymentFrequency', 'quotationAccepted', 'digitalConsent', 'acceptanceDate', 'beneficiaryName', 'beneficiaryRelationship'].includes(key)) return null;
              return (
                <div key={key} className="col-6">
                  <small className="text-muted d-block">{formatFieldName(key)}</small>
                  <span className="fw-semibold">{value || 'N/A'}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="col-12 mt-2 pt-2 border-top">
          <small className="text-muted d-block mb-1">Assurance Details</small>
          <div className="row g-2">
            {Object.entries(policy_details.assurance_details || {}).map(([key, value]) => (
              <div key={key} className="col-6">
                <small className="text-muted d-block">{formatFieldName(key)}</small>
                <span className="fw-semibold">{typeof value === 'number' ? formatAmount(value) : value || 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-12 mt-2 pt-2 border-top">
          <small className="text-muted d-block mb-1">Beneficiary Information</small>
          <div className="row g-2">
            {Object.entries(policy_details.beneficiary_info || {}).map(([key, value]) => (
              <div key={key} className="col-6">
                <small className="text-muted d-block">{formatFieldName(key)}</small>
                <span className="fw-semibold">{value || 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-12 mt-2 pt-2 border-top">
          <small className="text-muted d-block mb-1">Quotation Details</small>
          <div className="row g-2">
            {Object.entries(policy_details.quotation || {}).map(([key, value]) => (
              <div key={key} className="col-6">
                <small className="text-muted d-block">{formatFieldName(key)}</small>
                <span className="fw-semibold">{value === true ? 'Yes' : value === false ? 'No' : value || 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-12 mt-2 pt-2 border-top">
          <small className="text-muted d-block mb-1">Premium Breakdown</small>
          <div className="row g-2">
            {Object.entries(policy_details.premium_breakdown || {}).map(([key, value]) => (
              <div key={key} className="col-6">
                <small className="text-muted d-block">{formatFieldName(key)}</small>
                <span className="fw-semibold">{typeof value === 'number' ? formatAmount(value) : value || 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
        {proposal.underwriter_notes && (
          <div className="col-12 mt-2 pt-2 border-top">
            <small className="text-muted d-block mb-1">Underwriter Notes</small>
            <span className="fw-semibold">{proposal.underwriter_notes}</span>
          </div>
        )}
      </div>
    );
  };

  const renderProposalDetailsBox = () => (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-info-circle me-2"></i>
          Proposal Details
        </h6>
      </div>
      <div className="card-body p-3">
        {renderProposalDetailsContent()}
      </div>
    </div>
  );

  const renderUserInformation = () => proposal.user && (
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
            <span className="fw-semibold">{proposal.user.id}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Name</small>
            <span className="fw-semibold">{`${proposal.user.firstname} ${proposal.user.lastname}`}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Email</small>
            <span className="fw-semibold">{proposal.user.email}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Phone</small>
            <span className="fw-semibold">{proposal.user.phone || 'N/A'}</span>
          </div>
          <div className="col-12">
            <small className="text-muted d-block">User Type</small>
            <span className="fw-semibold">{proposal.user.user_type || 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAgentInformation = () => proposal.agent && (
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
            <span className="fw-semibold">{proposal.agent.id}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">First Name</small>
            <span className="fw-semibold">{proposal.agent.firstname}</span>
          </div>
          <div className="col-12">
            <small className="text-muted d-block">Last Name</small>
            <span className="fw-semibold">{proposal.agent.lastname}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Email</small>
            <span className="fw-semibold">{proposal.agent.email || 'N/A'}</span>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">Phone</small>
            <span className="fw-semibold">{proposal.agent.phone || 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDocuments = () => proposal.documents && proposal.documents.length > 0 && (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-files me-2"></i>
          Documents
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          {proposal.documents.map((doc) => (
            <div key={doc.id} className="col-12 mb-3 pb-2 border-bottom">
              <div className="row g-2">
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">Document Name</small>
                  <span className="fw-semibold">{doc.document_name || 'N/A'}</span>
                </div>
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">File Type</small>
                  <span className="fw-semibold">{doc.mime_type || 'N/A'}</span>
                </div>
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">Uploaded At</small>
                  <span className="fw-semibold">{formatDate(doc.created_at)}</span>
                </div>
                <div className="col-6 col-md-3">
                  <small className="text-muted d-block">File</small>
                  <a
                    href={`${API_DOCUMENT_URL}/${doc.file_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    View Document
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPassportPhoto = () => proposal.passport_photo_path && (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-image me-2"></i>
          Passport Photo
        </h6>
      </div>
      <div className="card-body p-3">
        <div className="row g-2">
          <div className="col-12">
            <img
              src={`${API_DOCUMENT_URL}/${proposal.passport_photo_path}`}
              alt="Passport Photo"
              className="max-w-xs rounded"
            />
            <p className="mt-2">
              <small className="text-muted d-block">File Name</small>
              <span className="fw-semibold">{proposal.passport_photo_name || 'N/A'}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderNotesSection = () => (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white py-2">
        <h6 className="card-title mb-0">
          <i className="bi bi-pencil-square me-2"></i>
          Underwriter Notes
        </h6>
      </div>
      <div className="card-body p-3">
        <textarea
          className="form-control mb-2"
          rows="4"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button
          onClick={handleUpdateNotes}
          disabled={isUpdating}
          className="btn btn-primary"
        >
          {isUpdating ? 'Updating...' : 'Update Notes'}
        </button>
      </div>
    </div>
  );

  const renderEmailModal = () => (
    <div className="modal fade show d-block" tabIndex="-1" role="dialog">
      <div className="modal-dialog" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Send Email</h5>
            <button type="button" className="close" onClick={() => setEmailModalOpen(false)}>
              <span>&times;</span>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label>Recipient</label>
              <select className="form-control" value={emailRecipient} onChange={(e) => setEmailRecipient(e.target.value)}>
                <option value="user">User</option>
                <option value="agent">Agent</option>
              </select>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input className="form-control" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea className="form-control" rows="5" value={emailMessage} onChange={(e) => setEmailMessage(e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setEmailModalOpen(false)}>Close</button>
            <button type="button" className="btn btn-primary" onClick={handleSendEmail} disabled={isUpdating}>
              {isUpdating ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (!router.isReady) {
    return <div>Loading...</div>;
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2 className="mb-3 font-bold text-xl">Life Assurance Proposal Details</h2>
          <div className="d-flex gap-2 mb-3">
            {proposal.status === 'under_review' && (
              <>
                <button onClick={handleApprove} disabled={isUpdating} className="btn btn-success">
                  Approve
                </button>
                <button onClick={handleReject} disabled={isUpdating} className="btn btn-danger">
                  Reject
                </button>
              </>
            )}
            <button onClick={() => setEmailModalOpen(true)} className="btn btn-primary">
              Send Email
            </button>
            <button onClick={handleSendSchedule} disabled={isUpdating} className="btn btn-info">
              Send Schedule
            </button>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              {renderProposalDetails()}
            </div>
            <div className="col-md-6">
              {renderProposalDetailsBox()}
            </div>
            <div className="col-md-6">
              {renderUserInformation()}
            </div>
            <div className="col-md-6">
              {renderAgentInformation()}
            </div>
            <div className="col-12">
              {renderNotesSection()}
            </div>
            <div className="col-12">
              {renderDocuments()}
            </div>
            <div className="col-12">
              {renderPassportPhoto()}
            </div>
          </div>

          {emailModalOpen && renderEmailModal()}
        </div>
      </div>
    </DashboardAgent>
  );
};

export default UnderwritingLifeProposalDetails;