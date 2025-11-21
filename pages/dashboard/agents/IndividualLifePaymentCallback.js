// pages/dashboard/agents/callback.js
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://yourdomain.com/api';

const IndividualLifePaymentCallback = () => {
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState('verifying');
  const [policyResponse, setPolicyResponse] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState(null);
  
  // Use refs to track processing state that doesn't trigger re-renders
  const isProcessingRef = useRef(false);
  const processedReferenceRef = useRef(null);

  useEffect(() => {
    // Retrieve form data from localStorage that was saved before payment
    const savedFormData = localStorage.getItem('individualLifeFormData');
    if (savedFormData) {
      setFormData(JSON.parse(savedFormData));
    }
  }, []);

  useEffect(() => {
    const processPayment = async () => {
      // Extract reference from query parameters
      const { reference, trxref } = router.query;
      const paymentReference = reference || trxref;
      
      console.log('Payment callback - Router query:', router.query);
      console.log('Payment reference:', paymentReference);
      console.log('Form data available:', !!formData);

      // Prevent multiple executions
      if (!paymentReference || !formData) {
        return;
      }

      // Check if we're already processing or have already processed this reference
      if (isProcessingRef.current || processedReferenceRef.current === paymentReference) {
        console.log('Payment already processed or processing for reference:', paymentReference);
        return;
      }

      // Mark as processing
      isProcessingRef.current = true;
      processedReferenceRef.current = paymentReference;

      try {
        console.log('Processing individual life payment with reference:', paymentReference);
        console.log('Form data to send:', formData);

        // Check if transaction already exists before processing
        const checkResponse = await axios.get(
          `${API_BASE_URL}/check-transaction/${paymentReference}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        // If transaction already exists, show success
        if (checkResponse.data.exists) {
          console.log('Transaction already processed:', checkResponse.data);
          setPolicyResponse(checkResponse.data);
          setPaymentStatus('success');
          localStorage.removeItem('individualLifeFormData');
          return;
        }

        // Call your backend processIndividualLifePayment function
        const response = await axios.post(
          `${API_BASE_URL}/process-individual-life-payment`, 
          {
            reference: paymentReference,
            form_data: formData,
            state_code: 'LA',
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
              'Content-Type': 'application/json',
            },
          }
        );

        console.log('Payment processing response:', response.data);

        if (response.data.success) {
          setPolicyResponse(response.data);
          setPaymentStatus('success');
          
          // Store policy info in localStorage for immediate access
          if (response.data.data) {
            localStorage.setItem('lastCreatedPolicy', JSON.stringify(response.data.data.policy));
            localStorage.setItem('lastTransaction', JSON.stringify(response.data.data.transaction));
          }

          // Clean up stored form data
          localStorage.removeItem('individualLifeFormData');
          
        } else {
          throw new Error(response.data.message || 'Payment processing failed');
        }

      } catch (error) {
        console.error('Payment processing error:', error);
        
        // If it's a duplicate error, treat it as success
        if (error.response?.data?.message?.includes('Duplicate entry') || 
            error.response?.data?.message?.includes('transaction_ref')) {
          setPaymentStatus('success');
          setErrorMessage('Payment was already processed successfully.');
          
          // Clean up stored form data even on duplicate error
          localStorage.removeItem('individualLifeFormData');
        } else {
          const errorMsg = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'An error occurred while processing your payment';
          setErrorMessage(errorMsg);
          setPaymentStatus('failed');
        }
      } finally {
        // Reset processing flag after a delay to prevent immediate re-processing
        setTimeout(() => {
          isProcessingRef.current = false;
        }, 5000); // 5 second cooldown
      }
    };

    if (router.isReady && formData) {
      processPayment();
    }
  }, [router.isReady, router.query, formData]);

  const handleNavigateToPolicies = () => {
    router.push('/dashboard/agents/policies');
  };

  const handleNavigateToIndividualLife = () => {
    router.push('/dashboard/agents/individual-life');
  };

  const handleRetryPayment = () => {
    router.push('/dashboard/agents/individual-life?retry=true');
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="container-fluid">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg border-0">
            <div className="card-body p-5 text-center">
              
              {/* Verifying State */}
              {paymentStatus === 'verifying' && (
                <>
                  <div className="mb-4">
                    <div className="spinner-border text-primary" style={{ width: '4rem', height: '4rem' }} role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                  <h3 className="text-primary mb-3">
                    {!formData ? 'Loading Application Data...' : 'Processing Your Payment'}
                  </h3>
                  <p className="text-muted">
                    {!formData 
                      ? 'Retrieving your application information...'
                      : 'Please wait while we process your payment and create your policy...'
                    }
                  </p>
                  {formData && (
                    <div className="progress mb-3">
                      <div 
                        className="progress-bar progress-bar-striped progress-bar-animated" 
                        style={{ width: '75%' }}
                      ></div>
                    </div>
                  )}
                </>
              )}

              {/* Success State */}
              {paymentStatus === 'success' && (
                <>
                  <div className="mb-4">
                    <div className="text-success" style={{ fontSize: '4rem' }}>
                      ✓
                    </div>
                  </div>
                  <h3 className="text-success mb-3">Payment Successful!</h3>
                  <p className="lead mb-4">
                    {errorMessage || 'Your individual life insurance policy has been created successfully.'}
                  </p>

                  {/* Policy Information */}
                  {policyResponse?.data?.policy && (
                    <div className="card bg-light border-0 mb-4">
                      <div className="card-body text-start">
                        <h5 className="card-title mb-3">📄 Policy Information</h5>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Policy Number:</strong></div>
                          <div className="col-sm-8">
                            <code className="text-primary fs-6">
                              {policyResponse.data.policy.policy_no}
                            </code>
                          </div>
                        </div>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Status:</strong></div>
                          <div className="col-sm-8">
                            <span className="badge bg-success">Active</span>
                          </div>
                        </div>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Start Date:</strong></div>
                          <div className="col-sm-8">
                            {formatDate(policyResponse.data.policy.start_date)}
                          </div>
                        </div>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>End Date:</strong></div>
                          <div className="col-sm-8">
                            {formatDate(policyResponse.data.policy.end_date)}
                          </div>
                        </div>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Sum Assured:</strong></div>
                          <div className="col-sm-8">
                          ₦{parseFloat(policyResponse.data.policy.sum_assured || 0).toLocaleString('en-NG', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}
                          </div>
                        </div>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Premium Paid:</strong></div>
                          <div className="col-sm-8">
                            ₦{(policyResponse.data.policy.premium || 0).toLocaleString()}
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-sm-4"><strong>Policy Type:</strong></div>
                          <div className="col-sm-8">Individual Life Insurance</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Transaction Details */}
                  {policyResponse?.data?.transaction && (
                    <div className="card bg-light border-0 mb-4">
                      <div className="card-body text-start">
                        <h5 className="card-title mb-3">💳 Transaction Details</h5>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Reference:</strong></div>
                          <div className="col-sm-8">
                            <code>{policyResponse.data.transaction.transaction_ref}</code>
                          </div>
                        </div>
                        <div className="row mb-2">
                          <div className="col-sm-4"><strong>Amount:</strong></div>
                          <div className="col-sm-8">
                            ₦{(policyResponse.data.transaction.amount || 0).toLocaleString()}
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-sm-4"><strong>Status:</strong></div>
                          <div className="col-sm-8">
                            <span className="badge bg-success">
                              {policyResponse.data.transaction.payment_status || 'Successful'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Next Steps */}
                  <div className="alert alert-info mb-4">
                    <h6>Next Steps:</h6>
                    <ul className="mb-0 ps-3">
                      <li>Policy documents will be sent to your email</li>
                      <li>You can view and manage your policy in the policies section</li>
                      <li>Keep your policy number for future reference</li>
                      <li>Underwriting process will begin shortly</li>
                    </ul>
                  </div>

                  <div className="d-flex gap-3 justify-content-center">
                    <button 
                      onClick={handleNavigateToPolicies}
                      className="btn btn-primary btn-lg px-5"
                    >
                      View My Policies
                    </button>
                    <button 
                      onClick={handleNavigateToIndividualLife}
                      className="btn btn-outline-primary btn-lg px-4"
                    >
                      New Application
                    </button>
                  </div>
                </>
              )}

              {/* Failed State */}
              {paymentStatus === 'failed' && (
                <>
                  <div className="mb-4">
                    <div className="text-danger" style={{ fontSize: '4rem' }}>
                      ✗
                    </div>
                  </div>
                  <h3 className="text-danger mb-3">Payment Processing Failed</h3>
                  <p className="lead mb-4">
                    {errorMessage || 'There was an issue processing your payment.'}
                  </p>
                  
                  <div className="alert alert-warning mb-4">
                    <h6>What to do next:</h6>
                    <ul className="mb-0 ps-3">
                      <li>Check if funds were deducted from your account</li>
                      <li>Ensure your payment details are correct</li>
                      <li>Try again with a different payment method if needed</li>
                      <li>Contact support if the issue persists</li>
                    </ul>
                  </div>

                  <div className="d-flex gap-3 justify-content-center">
                    <button 
                      onClick={handleRetryPayment}
                      className="btn btn-primary px-4"
                    >
                      Try Again
                    </button>
                    <button 
                      onClick={() => router.push('/dashboard/agents')}
                      className="btn btn-outline-secondary px-4"
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Support Information */}
          <div className="text-center mt-4">
            <p className="text-muted small">
              Need help? Contact our support team at{' '}
              <a href="mailto:support@fortisglobal.com">support@fortisglobal.com</a>
              {' '}or call {' '}
              <a href="tel:+2347000000000">+234 700 000 0000</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndividualLifePaymentCallback;