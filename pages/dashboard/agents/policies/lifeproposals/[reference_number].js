import DashboardAgent from '@components/layoutagents';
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

const LifeAssuranceProposalDetails = () => {
  const router = useRouter();
  const { reference_number } = router.query;
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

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
        setLoading(false);
      } catch (err) {
        console.error('Error fetching proposal:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProposal();
  }, [reference_number, token, router.isReady]);

  const handleStatusUpdate = async () => {
    if (!isAdmin || proposal?.status !== 'under_review') return;

    setIsUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${reference_number}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'approved' }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProposal({ ...proposal, status: data.proposal.status });
      alert('Proposal status updated to approved.');
    } catch (error) {
      console.error('Error updating proposal status:', error);
      alert('Failed to update proposal status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePrintProposalDocument = () => {
    console.log(`Printing proposal document for reference ${reference_number}`);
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
            <span className={`badge ${proposal.status === 'approved' ? 'bg-success' : proposal.status === 'under_review' ? 'bg-warning' : proposal.status === 'awaiting_approval' ? 'bg-info' : 'bg-danger'}`}>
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

  if (!reference_number) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="card shadow-sm border-0" style={{ maxWidth: '500px' }}>
          <div className="card-body p-4 text-center">
            <div className="text-danger mb-3">
              <i className="bi bi-exclamation-circle display-4"></i>
            </div>
            <h3 className="card-title text-danger">Reference Number Missing</h3>
            <p className="card-text">Please provide a valid reference number to view details.</p>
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
          <h4 className="text-primary">Loading Proposal Information</h4>
          <p className="text-muted">Please wait while we fetch your proposal details</p>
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
            <h3 className="card-title text-danger">Error Loading Proposal</h3>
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

  if (!proposal) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center p-3">
        <div className="card shadow-sm border-0" style={{ maxWidth: '500px' }}>
          <div className="card-body p-4 text-center">
            <div className="text-warning mb-3">
              <i className="bi bi-search display-4"></i>
            </div>
            <h3 className="card-title">Proposal Not Found</h3>
            <p className="card-text">We could not find any proposal with the provided reference number.</p>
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

  return (
    <div className="min-h-screen py-4">
      <div className="container">
        <div className="row mb-3">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <h2 className="h4 mb-0">Life Assurance Proposal Details</h2>
                <small className="text-muted">Reference number: {reference_number}</small>
              </div>
              <div className="d-flex gap-2">
                <button
                  onClick={handlePrintProposalDocument}
                  className="btn btn-primary"
                >
                  Print Proposal Document
                </button>
                {isAdmin && proposal.status === 'under_review' && (
                  <button
                    onClick={handleStatusUpdate}
                    disabled={isUpdating}
                    className={`btn ${isUpdating ? 'btn-secondary' : 'btn-success'}`}
                  >
                    {isUpdating ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        Approve Proposal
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
            {renderDocuments()}
          </div>
          <div className="col-12">
            {renderPassportPhoto()}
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

export default LifeAssuranceProposalDetails;