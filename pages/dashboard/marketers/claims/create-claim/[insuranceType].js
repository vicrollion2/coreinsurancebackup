// pages/create-claim/[insuranceType].js
import { useRouter } from 'next/router';
import DashboardLayout from '@components/layoutagents';
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '@utils/api';

import MotorClaimForm from '@components/claimsforms/MotorClaimForm';

const CreateClaimPage = () => {
  const router = useRouter();
  const { insuranceType, policyId } = router.query;

  console.log('CREATE CLAIM PAGE: Component rendering. insuranceType:', insuranceType, 'policyId:', policyId);

  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [submissionMessage, setSubmissionMessage] = useState('');

  const handleFormSubmit = async (formData, supportingFiles, signatureFile, submittedPolicyId) => {
    console.log("CREATE CLAIM PAGE: === handleFormSubmit START ===");
    console.log('CREATE CLAIM PAGE: Received formData:', formData);
    console.log('CREATE CLAIM PAGE: Received supportingFiles:', supportingFiles);
    console.log('CREATE CLAIM PAGE: Received submittedPolicyId:', submittedPolicyId);

    setSubmissionStatus('submitting');
    setSubmissionMessage('Submitting your claim...');

    console.log("CREATE CLAIM PAGE: Checking for authentication token...");
    const token = localStorage.getItem('token');
    if (!token) {
      console.error("CREATE CLAIM PAGE: ERROR: Authentication token NOT found in localStorage. Aborting submission.");
      setSubmissionStatus('error');
      setSubmissionMessage('Authentication token not found. Please log in.');
      // Important: Add a return here if you want to stop the function
      return; // <--- This is the most likely place execution is stopping
    }
    console.log("CREATE CLAIM PAGE: Token found. Length:", token.length, "(first 15 chars):", token.substring(0, 15), "...");

    const dataToSend = new FormData();
    dataToSend.append('policyId', submittedPolicyId);
    dataToSend.append('claimData', JSON.stringify(formData));
    console.log("CREATE CLAIM PAGE: FormData prepared with policyId and claimData.");

    if (supportingFiles && supportingFiles.length > 0) {
      supportingFiles.forEach((file, index) => {
        dataToSend.append(`supportingDocuments[${index}]`, file);
        console.log(`CREATE CLAIM PAGE: Appended supporting file: ${file.name}`);
      });
    } else {
      console.log("CREATE CLAIM PAGE: No supporting documents provided.");
    }

    // This block will always be skipped since signatureFile is null
    if (signatureFile) {
      dataToSend.append('declarationSignatureFile', signatureFile);
      console.log("CREATE CLAIM PAGE: Appended signature file (expected to be skipped).");
    } else {
      console.log("CREATE CLAIM PAGE: No signature file to append (as expected).");
    }

    console.log(`CREATE CLAIM PAGE: Preparing to send request to: ${API_BASE_URL}/claims/motor-accident`);
    console.log("CREATE CLAIM PAGE: FormData content check (for debugging, NOT for production):");
    // For debugging FormData content - not ideal for production with large files
    for (let pair of dataToSend.entries()) {
        console.log(`  ${pair[0]}:`, pair[1]);
    }


    try {
      const response = await fetch(`${API_BASE_URL}/claims/motor-accident`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // DO NOT set 'Content-Type': 'multipart/form-data' here. FormData handles it automatically.
        },
        body: dataToSend,
      });

      console.log(`CREATE CLAIM PAGE: Fetch request sent. Response status: ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("CREATE CLAIM PAGE: API Error Response:", errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setSubmissionStatus('success');
      setSubmissionMessage(`Claim submitted successfully! Claim Reference: ${result.claimReference || 'N/A'}`);
      console.log('CREATE CLAIM PAGE: Claim submission successful:', result);
      router.push('/dashboard/agents/claims/allclaims'); // Redirect to claims dashboard or success page
    } catch (error) {
      setSubmissionStatus('error');
      setSubmissionMessage(`Failed to submit claim: ${error.message}`);
      console.error('CREATE CLAIM PAGE: Error in fetch or processing response:', error);
    }
    console.log("CREATE CLAIM PAGE: === handleFormSubmit END ===");
  };

  const renderClaimForm = () => {
    if (!router.isReady) {
      console.log('CREATE CLAIM PAGE: Router not ready, showing loading message for form...');
      return <p className="alert alert-info">Loading page...</p>;
    }

    switch (insuranceType) {
      case 'motor':
        return <MotorClaimForm onSubmit={handleFormSubmit} isSubmitting={submissionStatus === 'submitting'} />;
      default:
        return <p>Select an insurance type to file a claim.</p>;
    }
  };

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2>File a {insuranceType ? `${insuranceType.charAt(0).toUpperCase() + insuranceType.slice(1)}` : ''} Claim</h2>
          <p>Please fill out the details for your claim below.</p>

          {submissionStatus && submissionStatus !== 'idle' && (
            <div className={`alert ${submissionStatus === 'success' ? 'alert-success' : 'alert-danger'} mb-4`} role="alert">
              {submissionStatus === 'submitting' ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                  {submissionMessage}
                </>
              ) : (
                submissionMessage
              )}
            </div>
          )}

          {insuranceType ? (
            renderClaimForm()
          ) : (
            <p>Loading claim form or no insurance type selected.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CreateClaimPage;