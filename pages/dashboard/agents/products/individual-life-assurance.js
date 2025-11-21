import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';
import { useForm } from 'react-hook-form';
import DashboardAgent from '@components/layoutagents';

const LifeAssuranceProposalForm = () => {
  const router = useRouter();
  const { productId, coverId } = router.query;
  
  // State management
  const [loading, setLoading] = useState(false);
  const [premium, setPremium] = useState(null);
  const [premiumBreakdown, setPremiumBreakdown] = useState(null);
  const [showQuotationModal, setShowQuotationModal] = useState(false);
  const [passportPhoto, setPassportPhoto] = useState(null);
  const [supportingDocuments, setSupportingDocuments] = useState([]);
  const [quotationAccepted, setQuotationAccepted] = useState(false);
  const [digitalConsent, setDigitalConsent] = useState(false);
  const [paymentFrequency, setPaymentFrequency] = useState('annually');
  const [calculatedAge, setCalculatedAge] = useState(0);
  
  // React Hook Form setup
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    trigger
  } = useForm({
    mode: 'onChange',
  });

  // Watch fields for conditional rendering
  const watchPolicyType = watch('policyType');
  const watchSumAssured = watch('sumAssured');
  const watchDateOfBirth = watch('dateOfBirth');

  // Calculate age from date of birth
  const calculateAge = (dob) => {
    if (!dob) return 0;
    
    // Parse the date string properly (YYYY-MM-DD format)
    const [year, month, day] = dob.split('-').map(Number);
    const birthDate = new Date(year, month - 1, day); // Month is 0-indexed in JavaScript
    const today = new Date();
    
    // Check if birthDate is a valid date
    if (isNaN(birthDate.getTime())) return 0;
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  // Update age when date of birth changes
  useEffect(() => {
    if (watchDateOfBirth) {
      const age = calculateAge(watchDateOfBirth);
      setCalculatedAge(age);
    } else {
      setCalculatedAge(0);
    }
  }, [watchDateOfBirth]);

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return '₦0.00';
    
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Calculate premium based on form data
  const calculatePremium = () => {
    if (!watchPolicyType || !watchSumAssured || !watchDateOfBirth) return null;
    
    const age = calculatedAge;
    
    // More realistic premium calculation based on age, policy type, and sum assured
    const baseRates = {
      term: 0.008,      // 0.8% for term life
      whole: 0.015,     // 1.5% for whole life
      endowment: 0.02,  // 2.0% for endowment
      investment: 0.025, // 2.5% for investment-linked
    };
    
    // Age factor - premium increases with age
    let ageFactor;
    if (age < 25) ageFactor = 0.8;
    else if (age < 35) ageFactor = 1.0;
    else if (age < 45) ageFactor = 1.3;
    else if (age < 55) ageFactor = 1.7;
    else ageFactor = 2.2;
    
    const sumAssured = parseFloat(watchSumAssured) || 0;
    
    // Calculate annual premium: base rate × sum assured × age factor
    const annualPremium = sumAssured * baseRates[watchPolicyType] * ageFactor;
    
    // Calculate different payment frequencies
    const monthlyPremium = annualPremium / 12;
    const quarterlyPremium = annualPremium / 4;
    const semiAnnualPremium = annualPremium / 2;
    
    return {
      annual: parseFloat(annualPremium.toFixed(2)),
      semiAnnual: parseFloat(semiAnnualPremium.toFixed(2)),
      quarterly: parseFloat(quarterlyPremium.toFixed(2)),
      monthly: parseFloat(monthlyPremium.toFixed(2)),
      baseRate: baseRates[watchPolicyType],
      ageFactor: ageFactor,
      sumAssured: sumAssured
    };
  };

  // Handle document uploads
  const handleDocumentUpload = (e, type) => {
    const files = Array.from(e.target.files);
    
    if (type === 'passport') {
      if (files.length > 0) {
        setPassportPhoto(files[0]);
      }
    } else if (type === 'supporting') {
      setSupportingDocuments([...supportingDocuments, ...files]);
    }
  };

  // Remove supporting document
  const removeSupportingDocument = (index) => {
    setSupportingDocuments(supportingDocuments.filter((_, i) => i !== index));
  };

  // Show quotation modal
  const showQuotation = async () => {
    // Validate form before showing quotation
    const isValid = await trigger([
      'fullName', 'email', 'dateOfBirth', 'phoneNumber', 
      'gender', 'address', 'occupation', 'policyType', 
      'sumAssured', 'beneficiaryName', 'beneficiaryRelationship'
    ]);
    
    if (isValid) {
      const calculatedPremium = calculatePremium();
      if (calculatedPremium) {
        setPremiumBreakdown(calculatedPremium);
        setPremium(calculatedPremium.annual); // Default to annual
        setShowQuotationModal(true);
      } else {
        alert('Failed to calculate premium. Please check your inputs.');
      }
    } else {
      alert('Please fill all required fields correctly before generating quotation.');
    }
  };

  // Handle payment frequency change
  const handlePaymentFrequencyChange = (frequency) => {
    setPaymentFrequency(frequency);
    if (premiumBreakdown) {
      setPremium(premiumBreakdown[frequency]);
    }
  };



  // Handle quotation acceptance and form submission
  // Handle quotation acceptance and form submission
const handleAcceptAndSubmit = async () => {
    if (!quotationAccepted || !digitalConsent) {
      alert('Please accept the quotation and provide digital consent before submitting.');
      return;
    }
    
    // Get form data
    const formData = watch();
    
    setLoading(true);
    try {
      // Ensure we have CSRF token for Sanctum
    
  
      // Prepare proposal data for Laravel backend - Convert to JSON strings
      const proposalData = JSON.stringify({
        fullName: formData.fullName,
        email: formData.email,
        dateOfBirth: formData.dateOfBirth,
        phoneNumber: formData.phoneNumber,
        gender: formData.gender,
        address: formData.address,
        occupation: formData.occupation,
        nextOfKin: formData.nextOfKin,
        nin: formData.nin,
        bvn: formData.bvn,
        policyType: formData.policyType,
        sumAssured: formData.sumAssured,
        beneficiaryName: formData.beneficiaryName,
        beneficiaryRelationship: formData.beneficiaryRelationship,
        premium: premium,
        paymentFrequency: paymentFrequency,
        age: calculatedAge,
        quotationAccepted: quotationAccepted,
        digitalConsent: digitalConsent,
        acceptanceDate: new Date().toISOString()
      });
  
      const policyDetails = JSON.stringify({
        assurance_details: {
          type: formData.policyType,
          sum_assured: formData.sumAssured,
          premium_payable: premium,
          payment_frequency: paymentFrequency,
          commencement_date: new Date().toISOString().split('T')[0],
          duration: formData.policyType === 'term' ? 10 : formData.policyType === 'whole' ? 50 : 5,
          age: calculatedAge
        },
        beneficiary_info: {
          name: formData.beneficiaryName,
          relationship: formData.beneficiaryRelationship
        },
        quotation: {
          accepted: quotationAccepted,
          acceptance_date: new Date().toISOString(),
          digital_consent: digitalConsent
        },
        premium_breakdown: premiumBreakdown
      });
  
      // Submit to Laravel backend with Sanctum authentication
      const response = await axios.post(`${API_BASE_URL}/life-assurance-proposals`, {
        proposal_data: proposalData, // Now a JSON string
        policy_details: policyDetails, // Now a JSON string
        payment_method: 'offline',
        product_id: productId,
        cover_id: coverId
      }, {
        
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
  
      if (response.data.success) {
        // If there are files to upload, do it after creating the proposal
        if (passportPhoto || supportingDocuments.length > 0) {
          const formData = new FormData();
          if (passportPhoto) {
            formData.append('passport_photo', passportPhoto);
          }
          
          supportingDocuments.forEach((doc, index) => {
            formData.append(`supporting_documents[${index}]`, doc);
          });
          
          formData.append('proposal_id', response.data.data.proposal_id);
          
          await axios.post(`${API_BASE_URL}/life-assurance/upload-files`, formData, {
           
           headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          });
        }
        
        alert('Proposal submitted successfully!');
        setShowQuotationModal(false);
        router.push('/dashboard/agents/policies/managepolicy');
      }
    } catch (error) {
      console.error('Error submitting proposal:', error);
      if (error.response?.status === 401) {
        alert('Authentication failed. Please login again.');
        router.push('/login');
      } else if (error.response?.status === 419) {
        // CSRF token mismatch - try to get a new one and resubmit
        alert('Session expired. Please try again.');
        window.location.reload();
      } else {
        alert('Failed to submit proposal. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };



  return (
    <DashboardAgent>
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-12">
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Life Assurance Proposal</h5>
                <small className="opacity-75">PART A (TO BE COMPLETED FULLY AND IN BLOCK LETTERS)</small>
              </div>
              <div className="card-body">
                <h6 className="text-primary mb-3">Customer Information & Policy Details</h6>
                
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <h6 className="mb-0">Personal Information</h6>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label htmlFor="fullName" className="form-label">1. FULL NAMES (SURNAME FIRST) *</label>
                          <input
                            type="text"
                            id="fullName"
                            className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                            {...register('fullName', { required: 'Full names are required' })}
                          />
                          {errors.fullName && (
                            <div className="invalid-feedback">{errors.fullName.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="email" className="form-label">Email Address *</label>
                          <input
                            type="email"
                            id="email"
                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                            {...register('email', { 
                              required: 'Email is required',
                              pattern: {
                                value: /^\S+@\S+$/i,
                                message: 'Invalid email address'
                              }
                            })}
                          />
                          {errors.email && (
                            <div className="invalid-feedback">{errors.email.message}</div>
                          )}
                        </div>
                        <div className="col-md-4">
                          <label htmlFor="dateOfBirth" className="form-label">2. DATE OF BIRTH *</label>
                          <input
                            type="date"
                            id="dateOfBirth"
                            className={`form-control ${errors.dateOfBirth ? 'is-invalid' : ''}`}
                            {...register('dateOfBirth', { required: 'Date of birth is required' })}
                          />
                          {errors.dateOfBirth && (
                            <div className="invalid-feedback">{errors.dateOfBirth.message}</div>
                          )}
                        </div>
                        <div className="col-md-4">
                          <label htmlFor="phoneNumber" className="form-label">3. PHONE NUMBER *</label>
                          <input
                            type="tel"
                            id="phoneNumber"
                            className={`form-control ${errors.phoneNumber ? 'is-invalid' : ''}`}
                            {...register('phoneNumber', { required: 'Phone number is required' })}
                          />
                          {errors.phoneNumber && (
                            <div className="invalid-feedback">{errors.phoneNumber.message}</div>
                          )}
                        </div>
                        <div className="col-md-4">
                          <label htmlFor="gender" className="form-label">4. GENDER *</label>
                          <select
                            id="gender"
                            className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
                            {...register('gender', { required: 'Gender is required' })}
                          >
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                          </select>
                          {errors.gender && (
                            <div className="invalid-feedback">{errors.gender.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="nin" className="form-label">National Identity Number (NIN)</label>
                          <input
                            type="text"
                            id="nin"
                            className="form-control"
                            {...register('nin')}
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="bvn" className="form-label">Bank Verification Number (BVN)</label>
                          <input
                            type="text"
                            id="bvn"
                            className="form-control"
                            {...register('bvn')}
                          />
                        </div>
                        <div className="col-12">
                          <label htmlFor="address" className="form-label">5. ADDRESS *</label>
                          <textarea
                            id="address"
                            className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                            rows="3"
                            {...register('address', { required: 'Address is required' })}
                          ></textarea>
                          {errors.address && (
                            <div className="invalid-feedback">{errors.address.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="occupation" className="form-label">6. OCCUPATION *</label>
                          <input
                            type="text"
                            id="occupation"
                            className={`form-control ${errors.occupation ? 'is-invalid' : ''}`}
                            {...register('occupation', { required: 'Occupation is required' })}
                          />
                          {errors.occupation && (
                            <div className="invalid-feedback">{errors.occupation.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="nextOfKin" className="form-label">Next of Kin</label>
                          <input
                            type="text"
                            id="nextOfKin"
                            className="form-control"
                            {...register('nextOfKin')}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <h6 className="mb-0">Policy Details</h6>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label htmlFor="policyType" className="form-label">7. POLICY TYPE *</label>
                          <select
                            id="policyType"
                            className={`form-select ${errors.policyType ? 'is-invalid' : ''}`}
                            {...register('policyType', { required: 'Policy type is required' })}
                          >
                            <option value="">Select Policy Type</option>
                            <option value="term">Term Life Insurance</option>
                            <option value="whole">Whole Life Insurance</option>
                            <option value="endowment">Endowment Policy</option>
                            <option value="investment">Investment-Linked Policy</option>
                          </select>
                          {errors.policyType && (
                            <div className="invalid-feedback">{errors.policyType.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="sumAssured" className="form-label">8. SUM ASSURED (₦) *</label>
                          <input
                            type="number"
                            id="sumAssured"
                            className={`form-control ${errors.sumAssured ? 'is-invalid' : ''}`}
                            {...register('sumAssured', { 
                              required: 'Sum assured is required',
                              min: {
                                value: 1,
                                message: 'Sum assured must be greater than 0'
                              }
                            })}
                          />
                          {errors.sumAssured && (
                            <div className="invalid-feedback">{errors.sumAssured.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="beneficiaryName" className="form-label">9. BENEFICIARY NAME *</label>
                          <input
                            type="text"
                            id="beneficiaryName"
                            className={`form-control ${errors.beneficiaryName ? 'is-invalid' : ''}`}
                            {...register('beneficiaryName', { required: 'Beneficiary name is required' })}
                          />
                          {errors.beneficiaryName && (
                            <div className="invalid-feedback">{errors.beneficiaryName.message}</div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="beneficiaryRelationship" className="form-label">10. BENEFICIARY RELATIONSHIP *</label>
                          <input
                            type="text"
                            id="beneficiaryRelationship"
                            className={`form-control ${errors.beneficiaryRelationship ? 'is-invalid' : ''}`}
                            {...register('beneficiaryRelationship', { required: 'Beneficiary relationship is required' })}
                            placeholder="e.g., Spouse, Child, Parent"
                          />
                          {errors.beneficiaryRelationship && (
                            <div className="invalid-feedback">{errors.beneficiaryRelationship.message}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="card mb-4">
                    <div className="card-header bg-light">
                      <h6 className="mb-0">Document Upload</h6>
                    </div>
                    <div className="card-body">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label htmlFor="passportPhoto" className="form-label">Passport Photograph</label>
                          <input
                            type="file"
                            id="passportPhoto"
                            className="form-control"
                            accept="image/*"
                            onChange={(e) => handleDocumentUpload(e, 'passport')}
                          />
                          {passportPhoto && (
                            <div className="mt-2">
                              <span className="badge bg-success">
                                {passportPhoto.name || 'Passport photo selected'}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="supportingDocuments" className="form-label">Supporting Documents</label>
                          <input
                            type="file"
                            id="supportingDocuments"
                            className="form-control"
                            multiple
                            onChange={(e) => handleDocumentUpload(e, 'supporting')}
                          />
                          {supportingDocuments.length > 0 && (
                            <div className="mt-2">
                              {supportingDocuments.map((doc, index) => (
                                <span key={index} className="badge bg-primary me-2 mb-2">
                                  {doc.name}
                                  <button
                                    type="button"
                                    className="btn-close btn-close-white ms-1"
                                    aria-label="Remove"
                                    onClick={() => removeSupportingDocument(index)}
                                  ></button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-grid">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      onClick={showQuotation}
                    >
                      Generate Quotation
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quotation Modal */}
      {showQuotationModal && premiumBreakdown && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">Life Assurance Quotation</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowQuotationModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <div className="card mb-3">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Personal Information</h6>
                      </div>
                      <div className="card-body">
                        <p><strong>Name:</strong> {watch('fullName')}</p>
                        <p><strong>Date of Birth:</strong> {watch('dateOfBirth')}</p>
                        <p><strong>Age:</strong> {calculatedAge} years</p>
                        <p><strong>Phone:</strong> {watch('phoneNumber')}</p>
                        <p><strong>Email:</strong> {watch('email')}</p>
                        <p><strong>Occupation:</strong> {watch('occupation')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card mb-3">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Policy Details</h6>
                      </div>
                      <div className="card-body">
                        <p><strong>Policy Type:</strong> {watch('policyType')}</p>
                        <p><strong>Sum Assured:</strong> {formatCurrency(premiumBreakdown.sumAssured)}</p>
                        <p><strong>Beneficiary:</strong> {watch('beneficiaryName')}</p>
                        <p><strong>Relationship:</strong> {watch('beneficiaryRelationship')}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card mb-3">
                  <div className="card-header bg-info text-white">
                    <h6 className="mb-0">Premium Calculation Breakdown</h6>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <p><strong>Base Rate:</strong> {(premiumBreakdown.baseRate * 100).toFixed(2)}%</p>
                        <p><strong>Age Factor:</strong> {premiumBreakdown.ageFactor}x</p>
                        <p><strong>Calculation:</strong> {formatCurrency(premiumBreakdown.sumAssured)} × {(premiumBreakdown.baseRate * 100).toFixed(2)}% × {premiumBreakdown.ageFactor}x</p>
                        <p><strong>Annual Premium:</strong> {formatCurrency(premiumBreakdown.annual)}</p>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label htmlFor="paymentFrequency" className="form-label"><strong>Payment Frequency:</strong></label>
                          <select
                            id="paymentFrequency"
                            className="form-select"
                            value={paymentFrequency}
                            onChange={(e) => handlePaymentFrequencyChange(e.target.value)}
                          >
                            <option value="annually">Annually - {formatCurrency(premiumBreakdown.annual)}</option>
                            <option value="semiAnnual">Semi-Annually - {formatCurrency(premiumBreakdown.semiAnnual)}</option>
                            <option value="quarterly">Quarterly - {formatCurrency(premiumBreakdown.quarterly)}</option>
                            <option value="monthly">Monthly - {formatCurrency(premiumBreakdown.monthly)}</option>
                          </select>
                        </div>
                        <div className="mt-3 p-2 bg-light rounded">
                          <h6 className="text-center mb-0">
                            Selected Premium: <span className="text-primary">{formatCurrency(premium)}</span>
                            <small className="d-block text-muted">
                              {paymentFrequency === 'annually' ? 'per year' : 
                               paymentFrequency === 'semiAnnual' ? 'every 6 months' : 
                               paymentFrequency === 'quarterly' ? 'every 3 months' : 'per month'}
                            </small>
                          </h6>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card mb-3">
                  <div className="card-header bg-warning">
                    <h6 className="mb-0">Quotation Acceptance</h6>
                  </div>
                  <div className="card-body">
                    <div className="form-check mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="quotationAccepted"
                        checked={quotationAccepted}
                        onChange={(e) => setQuotationAccepted(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="quotationAccepted">
                        I accept this quotation and agree to pay {formatCurrency(premium)} {paymentFrequency === 'annually' ? 'annually' : 
                        paymentFrequency === 'semiAnnual' ? 'semi-annually' : 
                        paymentFrequency === 'quarterly' ? 'quarterly' : 'monthly'}
                      </label>
                    </div>
                    
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="digitalConsent"
                        checked={digitalConsent}
                        onChange={(e) => setDigitalConsent(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="digitalConsent">
                        I provide digital consent for this proposal and confirm that all information provided is accurate to the best of my knowledge.
                        I understand that any false or misleading information may invalidate my policy.
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowQuotationModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={handleAcceptAndSubmit}
                  disabled={loading || !quotationAccepted || !digitalConsent}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Submitting...
                    </>
                  ) : (
                    'Accept & Submit Proposal'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardAgent>
  );
};

export default LifeAssuranceProposalForm;