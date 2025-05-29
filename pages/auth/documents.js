import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Modal from '@components/modal';
import formDataStore from '@components/formStore'; // Import your formDataStore

const MAX_FILE_SIZE_BYTES = 700 * 1024; // 700 KB

const SignupPage = () => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [hasLicense, setHasLicense] = useState(false);
  const [fileSizeErrors, setFileSizeErrors] = useState({});

  const [formData, setFormData] = useState({
    idCard: null,
    utilityBill: null,
    passportPhoto: null,
    proofOfEducation: null,
    changeOfName: null,         // optional
    licenseFile: null,           // optional
  });

  const [modalState, setModalState] = useState({
    showModal: false,
    isSuccess: false,
    message: '',
  });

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
    formDataStore.setUserInfo({ hasLicense: hasLicense });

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

  return (
    <AuthLayout
      title="Register - Standard Alliance Insurance"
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

      <Modal
        isOpen={modalState.showModal}
        message={modalState.message}
        isSuccess={modalState.isSuccess}
        closeModal={closeModal}
      />
    </AuthLayout>
  );
};

export default SignupPage;