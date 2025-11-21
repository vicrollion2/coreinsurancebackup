// pages/dashboard/agents/callback.js
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';
import { formatPolicyDate } from '@components/formatDate';

const PaystackCallback = () => {
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState('verifying');
  const [policyResponse, setPolicyResponse] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Dynamic module path
  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  useEffect(() => {
    const verifyPayment = async () => {
      // Extract reference or trxref
      const { reference, trxref } = router.query;
      const paymentReference = reference || trxref;
      console.log('Router query:', router.query);
      console.log('Extracted payment reference:', paymentReference);

      if (!paymentReference) {
        console.warn('No payment reference provided in query parameters');
        setErrorMessage('No payment reference provided');
        setPaymentStatus('failed');
        return;
      }

      try {
        console.log('Verifying payment with reference:', paymentReference);
        const response = await axios.post(`${API_BASE_URL}/verify-payment-web`, { reference: paymentReference }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        console.log('Verification response:', response.data);

        if (response.data.success) {
          const { metadata, paymentData } = response.data.data;

          // Log metadata for debugging
          console.log('Metadata received:', metadata);

          // Parse policyDetails to add email if missing
          let policyDetailsArray;
          try {
            policyDetailsArray = JSON.parse(metadata.policyDetails || '[]');
            if (!Array.isArray(policyDetailsArray)) {
              throw new Error('policyDetails is not an array');
            }
            // Add email from paymentData.customer.email if missing
            policyDetailsArray = policyDetailsArray.map(detail => ({
              ...detail,
              email: detail.email || paymentData.customer?.email || 'chidirollion@gmail.com',
            }));
          } catch (e) {
            console.error('Error parsing policyDetails:', e);
            setErrorMessage('Invalid policy details format');
            setPaymentStatus('failed');
            return;
          }

          // Construct formData for policy creation
          const formData = new FormData();
          formData.append('policyDetails', JSON.stringify(policyDetailsArray));
          formData.append('selectedCover', JSON.stringify(metadata.selectedCover || {}));
          formData.append('paymentMethod', metadata.paymentMethod || 'Online');
          formData.append('extendedCover', metadata.extendedCover || '');
          formData.append('extendedPricing', metadata.extendedPricing || '');
          formData.append('coverPeriod', metadata.coverPeriod || '1');
          formData.append('selectedChild', metadata.selectedChild || '');
          formData.append('agentId', metadata.agentId || '');
          formData.append('coverId', metadata.coverId || '');
          formData.append('renewalStatus', metadata.renewalStatus || 'new');
          formData.append('amount', (paymentData.amount / 100).toString());
          formData.append('paymentChannel', paymentData.channel || 'card');
          formData.append('state_code', 'LA'); // Explicitly add state_code

          // Log formData for debugging
          const formDataEntries = {};
          for (const [key, value] of formData.entries()) {
            formDataEntries[key] = value;
          }
          console.log('FormData sent to /policy-purchases:', formDataEntries);

          const policyResponse = await fetch(`${API_BASE_URL}/policy-purchases`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
            body: formData,
          });

          const policyData = await policyResponse.json();
          console.log('Policy purchase response:', policyData);

          if (!policyResponse.ok) {
            throw new Error(policyData.error || policyData.message || 'Failed to save policy');
          }

          setPolicyResponse(policyData);
          setPaymentStatus('success');
        } else {
          throw new Error(response.data.message || 'Payment verification failed');
        }
      } catch (error) {
        console.error('Payment verification error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Server error during verification';
        setErrorMessage(errorMessage);
        setPaymentStatus('failed');
      }
    };

    if (router.isReady) {
      console.log('Router is ready, proceeding with verification');
      verifyPayment();
    } else {
      console.log('Router not ready, waiting for query parameters');
    }
  }, [router.isReady, router.query]);

  return (
    <div className="container mt-5">
      {paymentStatus === 'verifying' && (
        <div className="text-center">
          <h4>Verifying Payment...</h4>
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
      {paymentStatus === 'success' && policyResponse && (
        <div className="card">
          <div className="card-body">
            <h4 className="text-primary">Payment Successful!</h4>
            <p>Your policy has been purchased successfully.</p>
            <div className="bg-light p-3 rounded">
              <h5>Policy Information</h5>
              <p><strong>Policy No:</strong> {policyResponse.policy.policy_no}</p>
              <p><strong>NAICOM No:</strong> {policyResponse.policy.naicom_no || 'N/A'}</p>
              <p><strong>Start Date:</strong> {formatPolicyDate(policyResponse.policy.start_date)}</p>
              <p><strong>End Date:</strong> {formatPolicyDate(policyResponse.policy.end_date)}</p>
              <p><strong>Status:</strong> {policyResponse.policy.status}</p>
            </div>
            <div className="bg-light p-3 rounded mt-3">
              <h5>Vehicle Details</h5>
              {policyResponse.policy.policy_details && (
                (() => {
                  let policyDetails;
                  try {
                    policyDetails = JSON.parse(policyResponse.policy.policy_details);
                  } catch (e) {
                    console.error('Error parsing policy_details:', e);
                    return <p>Error loading vehicle details</p>;
                  }
                  const vehicle = Array.isArray(policyDetails) ? policyDetails[0] : policyDetails;
                  return (
                    <>
                      <p><strong>Registration No:</strong> {vehicle?.registrationNo || 'N/A'}</p>
                      <p><strong>Model:</strong> {vehicle?.model || 'N/A'}</p>
                      
                      <p><strong>Engine Number:</strong> {vehicle?.engineNumber || 'N/A'}</p>
                      <p><strong>Chassis Number:</strong> {vehicle?.chasisNumber || 'N/A'}</p>
                      {vehicle?.vehiclePrice && (
                        <p><strong>Vehicle Price:</strong> ₦{vehicle.vehiclePrice.toLocaleString()}</p>
                      )}
                    </>
                  );
                })()
              )}
            </div>
            <div className="bg-light p-3 rounded mt-3">
              <h5>Transaction Details</h5>
              <p><strong>Transaction Reference:</strong> {policyResponse.transaction?.transaction_ref || 'N/A'}</p>
              <p><strong>Amount:</strong> ₦{(policyResponse.transaction?.amount || 0).toLocaleString()}</p>
              <p><strong>Payment Method:</strong> {policyResponse.transaction?.method || 'N/A'}</p>
            </div>
            <button
              className="btn btn-primary mt-3"
              onClick={() => router.push(`${modulePath}/policies/managepolicy`)}
            >
              Go to Policies
            </button>
          </div>
        </div>
      )}
      {paymentStatus === 'failed' && (
        <div className="card">
          <div className="card-body">
            <h4 className="text-danger">Payment Failed</h4>
            <p>{errorMessage || 'There was an issue with your payment. Please try again.'}</p>
            <button
              className="btn btn-primary"
              onClick={() => router.push(`${modulePath}/policies/purchase`)}
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaystackCallback;