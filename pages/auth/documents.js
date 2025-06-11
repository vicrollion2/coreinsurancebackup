import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Modal from '@components/modal'; // Keep this for your general purpose modals
import formDataStore from '@components/formStore'; // Import your formDataStore

const MAX_FILE_SIZE_BYTES = 700 * 1024; // 700 KB

const SignupPage = () => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [hasLicense, setHasLicense] = useState(false);
  const [fileSizeErrors, setFileSizeErrors] = useState({});
  const [agreedToCooperative, setAgreedToCooperative] = useState(false); // State for cooperative membership

  const [formData, setFormData] = useState({
    idCard: null,
    utilityBill: null,
    passportPhoto: null,
    proofOfEducation: null,
    changeOfName: null, // optional
    licenseFile: null, // optional
  });

  const [modalState, setModalState] = useState({
    showModal: false,
    isSuccess: false,
    message: '',
  });

  // State for the cooperative membership information modal
  const [cooperativeInfoModalOpen, setCooperativeInfoModalOpen] = useState(false);

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];

    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      setFileSizeErrors((prevErrors) => ({
        ...prevErrors,
        [name]: `File "${file.name}" is too large. Maximum size is 700KB.`,
      }));
      setFormData((prevData) => ({
        ...prevData,
        [name]: null,
      }));
    } else {
      setFileSizeErrors((prevErrors) => ({
        ...prevErrors,
        [name]: '',
      }));
      setFormData((prevData) => ({
        ...prevData,
        [name]: file,
      }));
    }
  };

  const handleCheckboxChange = (e) => {
    setHasLicense(e.target.checked);
    if (!e.target.checked) {
      setFormData((prevData) => ({ ...prevData, licenseFile: null }));
      setFileSizeErrors((prevErrors) => ({ ...prevErrors, licenseFile: '' }));
    }
  };

  const handleCooperativeCheckboxChange = (e) => {
    setAgreedToCooperative(e.target.checked);
  };

  const validateForm = () => {
    const {
      idCard,
      utilityBill,
      passportPhoto,
      proofOfEducation,
    } = formData;

    if (!idCard || !utilityBill || !passportPhoto || !proofOfEducation) {
      return 'Please upload all required documents.';
    }

    if (hasLicense && !formData.licenseFile) {
      return 'Please upload your license.';
    }

    const hasSizeError = Object.values(fileSizeErrors).some((error) => error !== '');
    if (hasSizeError) {
      return 'One or more uploaded files are too large.';
    }

    // Validation: user must opt into cooperative society
    if (!agreedToCooperative) {
      return 'You must agree to the Cooperative Society Membership to proceed.';
    }

    return ''; // Valid
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const errorMessage = validateForm();
    if (errorMessage) {
      setModalState({
        showModal: true,
        isSuccess: false,
        message: errorMessage,
      });
      setIsLoading(false);
      return;
    }

    const uploadedFilesData = {
      idCard: formData.idCard,
      utilityBill: formData.utilityBill,
      passportPhoto: formData.passportPhoto,
      proofOfEducation: formData.proofOfEducation,
      changeOfName: formData.changeOfName,
      licenseFile: formData.licenseFile,
    };
    formDataStore.setUploadedFiles(uploadedFilesData);
    formDataStore.setUserInfo({ hasLicense: hasLicense, agreedToCooperative: agreedToCooperative });

    console.log('Saved files to formDataStore:', formDataStore.uploadedFiles);
    console.log('Saved user info to formDataStore:', formDataStore.userInfo);

    router.push('/auth/guarantor');
  };

  const closeModal = () => {
    setModalState({
      showModal: false,
      isSuccess: false,
      message: '',
    });
  };

  // Handlers for the custom cooperative membership information modal
  const openCooperativeInfoModal = () => {
    setCooperativeInfoModalOpen(true);
  };

  const closeCooperativeInfoModal = () => {
    setCooperativeInfoModalOpen(false);
  };

  return (
    <AuthLayout
      title="Register - Fortis Global Insurance"
      subtitle="Sign in to your account"
      page="signup"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '600px' }}>
          <div className="d-flex align-items-center mb-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => router.back()}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px' }}
            >
              <i className="fa fa-arrow-left"></i>
              Back
            </button>
          </div>

          <h4 className="mb-1 text-center">Documents Upload!</h4>
          <p className="mb-5 text-center">Kindly upload required documents.</p>

          <form className="mb-5 mt-8" onSubmit={handleSubmit} style={{ marginTop: '45px' }}>
            <div className="mb-3">
              <label>ID Card (PDF or Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="idCard"
                accept=".pdf,image/*"
                onChange={handleFileChange}
                required
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.idCard && <div className="text-danger">{fileSizeErrors.idCard}</div>}
            </div>

            <div className="mb-3">
              <label>Utility Bill (PDF or Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="utilityBill"
                accept=".pdf,image/*"
                onChange={handleFileChange}
                required
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.utilityBill && <div className="text-danger">{fileSizeErrors.utilityBill}</div>}
            </div>

            <div className="mb-3">
              <label>Passport Photograph (Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="passportPhoto"
                accept="image/*"
                onChange={handleFileChange}
                required
              />
              <small className="text-muted">Accepted formats: JPG, PNG</small>
              {fileSizeErrors.passportPhoto && <div className="text-danger">{fileSizeErrors.passportPhoto}</div>}
            </div>

            <div className="mb-3">
              <label>Proof of Education (Minimum of OND) (PDF or Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="proofOfEducation"
                accept=".pdf,image/*"
                onChange={handleFileChange}
                required
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.proofOfEducation && <div className="text-danger">{fileSizeErrors.proofOfEducation}</div>}
            </div>

            <div className="mb-3">
              <label>Evidence of Change of Name (if applicable) (PDF or Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="changeOfName"
                accept=".pdf,image/*"
                onChange={handleFileChange}
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.changeOfName && <div className="text-danger">{fileSizeErrors.changeOfName}</div>}
            </div>

            <div className="form-check mb-3">
              <input
                type="checkbox"
                className="form-check-input"
                id="hasLicense"
                onChange={handleCheckboxChange}
              />
              <label className="form-check-label mt-2" htmlFor="hasLicense">I have a license</label>
            </div>

            {hasLicense && (
              <div className="mb-3">
                <label>Upload License (PDF or Image)</label>
                <input
                  type="file"
                  className="form-control mt-2"
                  name="licenseFile"
                  accept=".pdf,image/*"
                  onChange={handleFileChange}
                  required={hasLicense}
                />
                <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
                {fileSizeErrors.licenseFile && <div className="text-danger">{fileSizeErrors.licenseFile}</div>}
              </div>
            )}

            {/* Cooperative Society Membership Checkbox with Info Icon */}
            <div className="form-check mb-3 d-flex align-items-center">
              <input
                type="checkbox"
                className="form-check-input"
                id="cooperativeMembership"
                checked={agreedToCooperative}
                onChange={handleCooperativeCheckboxChange}
              />
              <label className="form-check-label ms-2" htmlFor="cooperativeMembership">
                I opt into Cooperative Society Membership
              </label>
              <button
                type="button"
                className="btn btn-link p-0 ms-2 d-flex align-items-center"
                onClick={openCooperativeInfoModal}
                style={{ textDecoration: 'none', color: '#007bff' }}
              >
                <i className="fa fa-info-circle me-1" style={{ fontSize: '1.1rem' }}></i> Why?
              </button>
            </div>

            <button className="btn btn-primary d-grid w-100" disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Continue'}
            </button>
          </form>

          <p className="text-center">
            <span>Already have an account?</span>{' '}
            <Link href="/auth/login">
              <span>Log in</span>
            </Link>
          </p>
        </div>
      </div>

      {/* General success/error modal (using your existing @components/modal) */}
      <Modal
        isOpen={modalState.showModal}
        message={modalState.message}
        isSuccess={modalState.isSuccess}
        closeModal={closeModal}
      />

      {/* Bootstrap Modal for Cooperative Society Membership Information */}
      {cooperativeInfoModalOpen && (
        <div
          className="modal fade show"
          style={{ display: 'block', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          tabIndex="-1"
          role="dialog"
          aria-labelledby="cooperativeInfoModalLabel"
          aria-hidden={!cooperativeInfoModalOpen} // Set aria-hidden based on state
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              {/* Modal Header */}
              <div className="modal-header" style={{ backgroundColor: '#f0f0f0', borderBottom: '1px solid #e9ecef' }}>
                <h5 className="modal-title" id="cooperativeInfoModalLabel" style={{ color: '#333' }}>
                  Cooperative Society Membership and Contribution Consent
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={closeCooperativeInfoModal}
                ></button>
              </div>

              {/* Modal Body */}
              <div className="modal-body" style={{ padding: '20px' }}>
                <p style={{ lineHeight: '1.6', marginBottom: '15px' }}>
                  As part of our commitment to financial empowerment and mutual support, all Agents, Unit Managers, and Agency managers are required to be members of the Fortis Global Insurance Cooperative Society. Membership is compulsory and a condition of engagement.
                </p>
                <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>By signing this agreement, I consent to:</p>
                <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                  <li style={{ marginBottom: '5px' }}>Automatic enrolment into the Cooperative Society;</li>
                  <li style={{ marginBottom: '5px' }}>Monthly contributions of ₦5,000- N15,000 depending on cadre to be deducted from my earnings;</li>
                  <li style={{ marginBottom: '5px' }}>Participation in the benefits and responsibilities of the cooperative, including access to loans, dividends, and savings.</li>
                </ul>
              </div>

              {/* Modal Footer */}
              <div className="modal-footer" style={{ backgroundColor: '#f0f0f0', borderTop: '1px solid #e9ecef' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeCooperativeInfoModal}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
};

export default SignupPage;