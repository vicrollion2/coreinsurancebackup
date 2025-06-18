'use client';

import AuthLayout from '@components/AuthLayout';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import formDataStore from '@components/formStore'; // Assuming this path is correct
import axios from 'axios';
import { API_BASE_URL } from '@utils/api'; // Assuming this path is correct
import Modal from '@components/modal'; // Assuming this path is correct

const LOCAL_STORAGE_KEY_MULTI_STEP = 'multiStepFormData';

const GuarantorPage = () => {
  const router = useRouter();
  const [showRequirements, setShowRequirements] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileSizeErrors, setFileSizeErrors] = useState({});
  const MAX_FILE_SIZE_BYTES = 700 * 1024; // 700 KB

  const [formData, setFormData] = useState({
    guarantorPhoto: null,
    workIdCard: null,
    guarantorIdDocument: null,
    guarantorUtilityBill: null,
    guarantorHomeAddress: '',
  });

  // userInfo state is not actively used or set within this component,
  // formDataStore manages it directly. Can be removed if not needed for local component state.
  // const [userInfo, setUserInfo] = useState(null);

  const [modalState, setModalState] = useState({
    showModal: false,
    isSuccess: false,
    message: '',
  });

  const [showDocumentsWarningModal, setShowDocumentsWarningModal] = useState(false);
  const [documentsWarningMessage, setDocumentsWarningMessage] = useState('');

  // UPDATED VALIDATION LOGIC HERE
  function validatePreviousDocuments() {
    const uploadedFiles = formDataStore.getUploadedFiles();
    const { idCard, utilityBill, passportPhoto } = uploadedFiles || {};

    // For the final submission from this page, the backend needs actual File objects.
    // If the files in formDataStore are just metadata objects loaded from localStorage (after refresh),
    // they are not sufficient for direct appending to FormData.
    // Therefore, we consider them 'missing' if they are not actual File instances.
    const isIdCardActuallyPresent = idCard instanceof File;
    const isUtilityBillActuallyPresent = utilityBill instanceof File;
    const isPassportPhotoActuallyPresent = passportPhoto instanceof File;

    if (!isIdCardActuallyPresent || !isUtilityBillActuallyPresent || !isPassportPhotoActuallyPresent) {
      return 'It seems some required documents (ID Card, Utility Bill, Passport Photo) from the previous step are missing or were not fully loaded. Please go back to the documents upload page to re-upload them.';
    }

    return null;
  }

  useEffect(() => {
    // This block ensures that if initial signup data is missing (e.g., direct navigation or cleared storage),
    // the user is redirected to the signup page.
    if (!formDataStore.hasInitialFormFilled()) {
      // Attempt to load from localStorage just in case formDataStore.init() wasn't fully effective
      // or if this useEffect runs before the store is fully initialized in some edge cases.
      // However, formDataStore.init() should handle this on module load.
      // The crucial part is the router.replace.
      try {
        if (typeof window !== 'undefined') {
          const savedData = localStorage.getItem(LOCAL_STORAGE_KEY_MULTI_STEP);
          if (savedData) {
            const parsedData = JSON.parse(savedData);
            // formDataStore.setUserInfo(parsedData) would overwrite if only partial data existed.
            // formDataStore.init() handles both userInfo and uploadedFiles on module import.
            // So, this explicit setUserInfo might not be strictly necessary if init() is reliable.
            // But it doesn't hurt.
            formDataStore.setUserInfo(parsedData.userInfo || {}); // Ensure only userInfo is passed if parsedData contains other keys
            // If you want to also re-set uploadedFiles here, you'd do:
            // formDataStore.setUploadedFiles(parsedData.uploadedFiles || {});
            // However, remember this will store metadata, not File objects, which is precisely why
            // `validatePreviousDocuments` needs to be strict about `instanceof File`.
          }
        }
      } catch (error) {
        console.error('Error loading user info from localStorage in useEffect:', error);
      }

      router.replace('/auth/agents');
      return; // Stop execution if redirecting
    }

    // After ensuring initial form is filled, validate the previously uploaded documents.
    // This will trigger the warning modal and redirect if files are not actual File objects.
    const missingDocsMessage = validatePreviousDocuments();
    if (missingDocsMessage) {
      setDocumentsWarningMessage(missingDocsMessage);
      setShowDocumentsWarningModal(true);
    }
  }, [router]); // `router` is included as a dependency because `router.replace` is used inside

  const handleInputChange = (e) => {
    const { name, type, files, value } = e.target;
    if (type === 'file') {
      const file = files[0];
      if (file && file.size > MAX_FILE_SIZE_BYTES) {
        setFileSizeErrors((prevErrors) => ({
          ...prevErrors,
          [name]: `File "${file.name}" is too large. Maximum size is 700KB.`,
        }));
        setFormData((prev) => ({ ...prev, [name]: null }));
      } else {
        setFileSizeErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));
        setFormData((prev) => ({ ...prev, [name]: file }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Re-validate initial form info just before submission (good defensive programming)
    if (!formDataStore.hasInitialFormFilled()) {
      setModalState({
        showModal: true,
        isSuccess: false,
        message: 'Your initial signup information is missing. Please go back to the signup page and re-enter your details.',
      });
      setIsLoading(false);
      return;
    }

    // Re-validate previous documents right before submission
    const previousDocsCheckMessage = validatePreviousDocuments();
    if (previousDocsCheckMessage) {
      setDocumentsWarningMessage(previousDocsCheckMessage);
      setShowDocumentsWarningModal(true);
      setIsLoading(false);
      return;
    }

    const hasSizeError = Object.values(fileSizeErrors).some((error) => error !== '');
    if (hasSizeError) {
      setModalState({
        showModal: true,
        isSuccess: false,
        message: 'One or more uploaded files are too large. Please check the errors below.',
      });
      setIsLoading(false);
      return;
    }

    // Validate current guarantor form fields
    if (!formData.guarantorPhoto || !formData.workIdCard || !formData.guarantorIdDocument || !formData.guarantorUtilityBill || !formData.guarantorHomeAddress.trim()) {
      setModalState({
        showModal: true,
        isSuccess: false,
        message: 'Please fill in all required guarantor details and upload all files.',
      });
      setIsLoading(false);
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('guarantorHomeAddress', formData.guarantorHomeAddress);
    // These are the *current* guarantor files, which are actual File objects from the input change handler
    if (formData.guarantorPhoto) formDataToSend.append('guarantorPhoto', formData.guarantorPhoto);
    if (formData.workIdCard) formDataToSend.append('workIdCard', formData.workIdCard);
    if (formData.guarantorIdDocument) formDataToSend.append('guarantorIdDocument', formData.guarantorIdDocument);
    if (formData.guarantorUtilityBill) formDataToSend.append('guarantorUtilityBill', formData.guarantorUtilityBill);


    // Append initial user info
    const allStoredData = formDataStore.getAllData();

    for (const key in allStoredData.userInfo) {
      if (Object.prototype.hasOwnProperty.call(allStoredData.userInfo, key)) {
        const value = allStoredData.userInfo[key];
        if (typeof value === 'boolean') {
          formDataToSend.append(key, value ? '1' : '0');
        } else if (value !== null && value !== undefined) {
          formDataToSend.append(key, value);
        }
      }
    }

    // Append previously uploaded files (from the documents page).
    // This loop is CRITICAL and *must* only append `File` objects.
    // If allStoredData.uploadedFiles contains only metadata after a refresh,
    // they won't be appended here, which is why the `validatePreviousDocuments`
    // needs to ensure they ARE File objects.
    for (const key in allStoredData.uploadedFiles) {
      if (Object.prototype.hasOwnProperty.call(allStoredData.uploadedFiles, key)) {
        const file = allStoredData.uploadedFiles[key];
        if (file instanceof File) { // Only append if it's an actual File object
          formDataToSend.append(key, file);
        }
      }
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/agentsignup`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      formDataStore.clear(); // Clear store on successful submission
      router.push('/auth/agentsuccess');
    } catch (error) {
      let errorMessage = 'Failed to submit guarantor information. Please try again.';
      if (error.response?.data?.message) {
        try {
          const parsedMessage = JSON.parse(error.response.data.message);
          errorMessage = `Failed to submit: ${JSON.stringify(parsedMessage)}`;
        } catch {
          errorMessage = `Failed to submit: ${error.response.data.message}`;
        }
      }
      setModalState({
        showModal: true,
        isSuccess: false,
        message: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const closeGeneralModal = () => {
    setModalState({ showModal: false, isSuccess: false, message: '' });
  };

  const closeDocumentsWarningModal = () => {
    setShowDocumentsWarningModal(false);
    router.push('/auth/documents'); // This is the redirection to the documents page
  };

  return (
    <AuthLayout
      title="Guarantor Information"
      subtitle="Provide your guarantor's details"
      page="guarantor"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '600px' }}>
          <div className="d-flex align-items-center mb-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => router.back()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '25px',
              }}
            >
              <i className="fa fa-arrow-left"></i>
              Back
            </button>
          </div>
          <h4 className="mb-1 text-center">Guarantor Details</h4>

          <p className="text-center mb-4">
            <a href="#" onClick={() => setShowRequirements(true)}>
              Click to View Guarantor Requirements
            </a>
          </p>

          <form onSubmit={handleSubmit} style={{ marginTop: '35px' }}>
            <div className="mb-3">
              <label>Passport Photograph of Guarantor (Image)</label>
              <input type="file" className="form-control mt-2" name="guarantorPhoto" accept="image/*" required onChange={handleInputChange} />
              <small className="text-muted">Accepted formats: JPG, PNG</small>
              {fileSizeErrors.guarantorPhoto && <div className="text-danger">{fileSizeErrors.guarantorPhoto}</div>}
              {formData.guarantorPhoto && <small className="text-success ms-2">File selected: {formData.guarantorPhoto.name}</small>}
            </div>

            <div className="mb-3">
              <label>Photocopy of Work Identity Card (PDF or Image)</label>
              <input type="file" className="form-control mt-2" name="workIdCard" accept=".pdf,image/*" required onChange={handleInputChange} />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.workIdCard && <div className="text-danger">{fileSizeErrors.workIdCard}</div>}
              {formData.workIdCard && <small className="text-success ms-2">File selected: {formData.workIdCard.name}</small>}
            </div>

            <div className="mb-3">
              <label>Driver’s License / National ID Card / International Passport (PDF or Image)</label>
              <input type="file" className="form-control mt-2" name="guarantorIdDocument" accept=".pdf,image/*" required onChange={handleInputChange} />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.guarantorIdDocument && <div className="text-danger">{fileSizeErrors.guarantorIdDocument}</div>}
              {formData.guarantorIdDocument && <small className="text-success ms-2">File selected: {formData.guarantorIdDocument.name}</small>}
            </div>

            <div className="mb-3">
              <label>Most Recent Utility Bill (PDF or Image)</label>
              <input type="file" className="form-control mt-2" name="guarantorUtilityBill" accept=".pdf,image/*" required onChange={handleInputChange} />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.guarantorUtilityBill && <div className="text-danger">{fileSizeErrors.guarantorUtilityBill}</div>}
              {formData.guarantorUtilityBill && <small className="text-success ms-2">File selected: {formData.guarantorUtilityBill.name}</small>}
            </div>

            <div className="mb-3">
              <label>Home Address</label>
              <input type="text" className="form-control mt-2" name="guarantorHomeAddress" placeholder="Enter guarantor's home address" required value={formData.guarantorHomeAddress} onChange={handleInputChange} />
            </div>

            <button className="btn btn-primary d-grid w-100 mt-4" type="submit" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>
      </div>

      {showRequirements && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Guarantor Requirements</h5>
                <button type="button" className="close" onClick={() => setShowRequirements(false)}>
                  <span>&times;</span>
                </button>
              </div>
              <div className="modal-body">
                <table className="table table-bordered">
                  <thead>
                    <tr>
                      <th>Guarantor</th>
                      <th>Requirement</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>Civil Servants</td><td>From level 12 upwards</td></tr>
                    <tr><td>Academic Staff of Higher Institutions</td><td>From Asst Lecturer upwards</td></tr>
                    <tr><td>Non-Academic Staff</td><td>From Level 10 upwards</td></tr>
                    <tr><td>Staff of Licensed Financial Institutions and Multi-nationals</td><td>From Asst. Manager upwards</td></tr>
                    <tr><td>Staff of Other Registered and/or Known Institutions</td><td>From Manager Grade upwards</td></tr>
                    <tr><td>Community Leaders</td><td>CDA Chairman, CDC Chairman, Royal Fathers</td></tr>
                    <tr><td>CAC Registered and Active Businesses</td><td>Directors/Owners</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRequirements(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={modalState.showModal} message={modalState.message} isSuccess={modalState.isSuccess} closeModal={closeGeneralModal} />
      <Modal isOpen={showDocumentsWarningModal} message={documentsWarningMessage} isSuccess={false} closeModal={closeDocumentsWarningModal} buttonText="Go Back to Documents Upload" />
    </AuthLayout>
  );
};

export default GuarantorPage;