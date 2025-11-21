import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';
import DashboardAgent from '@components/layoutagents';

const CallbackLife = () => {
  const router = useRouter();
  const { reference } = router.query;
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const [proposalData, setProposalData] = useState(null);

  useEffect(() => {
    if (!router.isReady) {
      console.log('Router not ready yet');
      return;
    }

    console.log('Reference from router.query:', reference);
    if (!reference) {
      setStatus('error');
      setMessage('No payment reference provided.');
      return;
    }

    const verifyPayment = async () => {
      try {
        console.log('Sending verification request to:', `${API_BASE_URL}/life-assurance/callback`);
        console.log('Auth token:', localStorage.getItem('token'));
        const response = await axios.get(`${API_BASE_URL}/life-assurance/callback`, {
          params: { reference, policy_type: 'life_assurance' },
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });

        console.log('Callback response:', JSON.stringify(response.data, null, 2));

        if (response.data.success) {
          // Upload files if stored in localStorage
          const passportPhoto = localStorage.getItem('passportPhoto');
          const supportingFiles = localStorage.getItem('supportingFiles')
            ? JSON.parse(localStorage.getItem('supportingFiles'))
            : [];

          if (passportPhoto || supportingFiles.length > 0) {
            console.log('Uploading files for proposal_id:', response.data.data.proposal_id);
            const formData = new FormData();
            formData.append('proposal_id', response.data.data.proposal_id);

            // Handle passportPhoto as a file
            if (passportPhoto) {
              try {
                const passportFile = JSON.parse(passportPhoto); // Assuming stored as JSON with file metadata
                formData.append('passport_photo', passportFile);
              } catch (e) {
                console.error('Error parsing passportPhoto from localStorage:', e);
              }
            }

            // Handle supportingFiles
            supportingFiles.forEach((file, index) => {
              try {
                formData.append(`supporting_documents[${index}]`, file);
              } catch (e) {
                console.error(`Error appending supporting document ${index}:`, e);
              }
            });

            const uploadResponse = await axios.post(`${API_BASE_URL}/life-assurance/upload-files`, formData, {
              headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'multipart/form-data',
              },
            });
            console.log('File upload response:', uploadResponse.data);
          }

          setStatus('success');
          setMessage('Payment verified and proposal submitted successfully!');
          setProposalData(response.data.data);
        } else {
          setStatus('error');
          setMessage(response.data.message || 'Payment verification failed.');
        }
      } catch (error) {
        console.error('Callback Error:', error.response?.data || error.message);
        setStatus('error');
        setMessage(error.response?.data?.message || 'Failed to verify payment.');
      }
    };

    verifyPayment();
  }, [router.isReady, router.query]);

  const handleRedirect = () => {
    router.push('/dashboard/agents');
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return dateString;
    }
  };

  // Format currency for display
  const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return `₦${parseFloat(amount).toLocaleString('en-US')}`;
  };

  return (
    <DashboardAgent>
      <div className="container-fluid py-4">
        <div className="card shadow-sm">
          <div className="card-header bg-primary text-white py-3">
            <h5 className="mb-0">Payment Verification</h5>
          </div>
          <div className="card-body">
            {status === 'loading' && (
              <div className="d-flex justify-content-center align-items-center py-5">
                <div className="spinner-border text-primary me-2" role="status" aria-hidden="true"></div>
                <h6 className="mb-0">Verifying payment...</h6>
              </div>
            )}
            
            {status === 'success' && (
              <div>
                <div className="alert alert-success d-flex align-items-center" role="alert">
                  <span className="me-2">✅</span>
                  <div>
                    <h6 className="mb-0">{message}</h6>
                  </div>
                </div>
                
                {proposalData && (
                  <div className="mt-4">
                    {/* Transaction Summary */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Transaction Summary</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Proposal ID:</strong> 
                              <span className="badge bg-primary ms-2">{proposalData.proposal_id}</span>
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Policy Purchase ID:</strong> 
                              <span className="badge bg-info text-dark ms-2">{proposalData.policy_purchase_id}</span>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Reference Number:</strong> 
                              <span className="badge bg-secondary ms-2">{proposalData.reference_number}</span>
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Status:</strong> 
                              <span className="badge bg-success ms-2">Verified</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Personal Information */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Personal Information</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Full Name:</strong> {proposalData.policy_details?.personal_info?.full_names || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Title:</strong> {proposalData.policy_details?.personal_info?.title || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Date of Birth:</strong> {formatDate(proposalData.policy_details?.personal_info?.date_of_birth)}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Age Next Birthday:</strong> {proposalData.policy_details?.personal_info?.age_next_birthday || 'N/A'}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Place of Birth:</strong> {proposalData.policy_details?.personal_info?.place_of_birth || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Sex:</strong> {proposalData.policy_details?.personal_info?.sex || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Marital Status:</strong> {proposalData.policy_details?.personal_info?.marital_status || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Contact Information</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Postal Address:</strong> {proposalData.policy_details?.contact_info?.postal_address || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Residential Address:</strong> {proposalData.policy_details?.contact_info?.residential_address || 'N/A'}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Telephone:</strong> {proposalData.policy_details?.contact_info?.telephone || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>GSM:</strong> {proposalData.policy_details?.contact_info?.gsm || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Email:</strong> {proposalData.policy_details?.contact_info?.email || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Occupation Information */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Occupation Information</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Occupation:</strong> {proposalData.policy_details?.occupation_info?.occupation || 'N/A'}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Employer Address:</strong> {proposalData.policy_details?.occupation_info?.employer_address || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Assurance Details */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Assurance Details</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Type:</strong> 
                              {proposalData.policy_details?.assurance_details?.type ? (
                                Array.isArray(proposalData.policy_details.assurance_details.type) ? (
                                  proposalData.policy_details.assurance_details.type.map((type, index) => (
                                    <span key={index} className="badge bg-primary me-1 mb-1">{type}</span>
                                  ))
                                ) : (
                                  <span className="badge bg-primary me-1">{proposalData.policy_details.assurance_details.type}</span>
                                )
                              ) : (
                                'N/A'
                              )}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Sum Assured:</strong> {formatCurrency(proposalData.policy_details?.assurance_details?.sum_assured)}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Commencement Date:</strong> {formatDate(proposalData.policy_details?.assurance_details?.commencement_date)}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Duration:</strong> {proposalData.policy_details?.assurance_details?.duration ? `${proposalData.policy_details.assurance_details.duration} years` : 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Premium Payable:</strong> {formatCurrency(proposalData.policy_details?.assurance_details?.premium_payable)}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Mode of Payment:</strong> {proposalData.policy_details?.assurance_details?.mode_of_payment || 'N/A'}
                            </div>
                            {proposalData.policy_details?.assurance_details?.additional_benefit && (
                              <div className="detail-row mb-2">
                                <strong>Additional Benefit:</strong> {proposalData.policy_details.assurance_details.additional_benefit}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Beneficiary Information */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Beneficiary Information</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Name:</strong> {proposalData.policy_details?.beneficiary_info?.name || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Age:</strong> {proposalData.policy_details?.beneficiary_info?.age || 'N/A'}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Relationship:</strong> {proposalData.policy_details?.beneficiary_info?.relationship || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Address:</strong> {proposalData.policy_details?.beneficiary_info?.address || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Medical Information */}
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Medical Information</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Has Other Assurances:</strong> 
                              <span className={`badge ${proposalData.policy_details?.medical_info?.has_other_assurances === 'yes' ? 'bg-success' : 'bg-secondary'} ms-2`}>
                                {proposalData.policy_details?.medical_info?.has_other_assurances || 'No'}
                              </span>
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Last Medical Treatment:</strong> {proposalData.policy_details?.medical_info?.last_medical_treatment || 'N/A'}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="detail-row mb-2">
                              <strong>Doctors Name:</strong> {proposalData.policy_details?.medical_info?.doctor_name || 'N/A'}
                            </div>
                            <div className="detail-row mb-2">
                              <strong>Doctors Address:</strong> {proposalData.policy_details?.medical_info?.doctor_address || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-end mt-4">
                      <button className="btn btn-primary me-2">
                        Download PDF
                      </button>
                      <button className="btn btn-outline-primary" onClick={handleRedirect}>
                        Return to Dashboard
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {status === 'error' && (
              <div>
                <div className="alert alert-danger d-flex align-items-center" role="alert">
                  <span className="me-2">❌</span>
                  <div>
                    <h6 className="mb-0">{message}</h6>
                  </div>
                </div>
                <div className="d-flex justify-content-end mt-3">
                  <button className="btn btn-primary" onClick={handleRedirect}>
                    Return to Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardAgent>
  );
};

export default CallbackLife;