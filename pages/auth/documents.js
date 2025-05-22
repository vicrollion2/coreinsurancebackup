import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Modal from '@components/modal';
import formDataStore from '@components/formStore'; // Import your formDataStore

const SignupPage = () => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [hasLicense, setHasLicense] = useState(false);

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

  const handleInputChange = (e) => {
    const { name, type, checked, files } = e.target;
  
    if (type === 'file') {
      setFormData((prevData) => ({
        ...prevData,
        [name]: files[0],
      }));
    } else if (type === 'checkbox') {
      setHasLicense(checked);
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

    // Save uploaded files to formDataStore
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
    console.log('Saved user info to formDataStore:', formDataStore.userInfo); // Optional: Log userInfo

    // You can remove or keep this localStorage part depending on your needs
    // const filesToSave = {
    //   idCard: formData.idCard?.name || '',
    //   utilityBill: formData.utilityBill?.name || '',
    //   passportPhoto: formData.passportPhoto?.name || '',
    //   proofOfEducation: formData.proofOfEducation?.name || '',
    //   changeOfName: formData.changeOfName?.name || '',
    //   licenseFile: formData.licenseFile?.name || '',
    //   hasLicense,
    // };
    // localStorage.setItem('signupDocs', JSON.stringify(filesToSave));

    // Navigate to guarantor page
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
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom:'25px' }}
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
              <input type="file" className="form-control mt-2" name="idCard" accept=".pdf,image/*" onChange={handleInputChange} required />
            </div>

            <div className="mb-3">
              <label>Utility Bill</label>
              <input type="file" className="form-control mt-2" name="utilityBill" accept=".pdf,image/*" onChange={handleInputChange} required />
            </div>

            <div className="mb-3">
              <label>Passport Photograph</label>
              <input type="file" className="form-control mt-2" name="passportPhoto" accept="image/*" onChange={handleInputChange} required />
            </div>

            <div className="mb-3">
              <label>Proof of Education (Minimum of OND)</label>
              <input type="file" className="form-control mt-2" name="proofOfEducation" accept=".pdf,image/*" onChange={handleInputChange} required />
            </div>

            <div className="mb-3">
              <label>Evidence of Change of Name (if applicable)</label>
              <input type="file" className="form-control mt-2" name="changeOfName" accept=".pdf,image/*" onChange={handleInputChange} />
            </div>

            <div className="form-check mb-3">
              <input type="checkbox" className="form-check-input" id="hasLicense" onChange={handleInputChange} />
              <label className="form-check-label mt-2" htmlFor="hasLicense">I have a license</label>
            </div>

            {hasLicense && (
              <div className="mb-3">
                <label>Upload License</label>
                <input type="file" className="form-control mt-2" name="licenseFile" accept=".pdf,image/*" onChange={handleInputChange} />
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