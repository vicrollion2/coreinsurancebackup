import AuthLayout from '@components/AuthLayout';
import { useState } from 'react';
import Modal from '@components/modal'; // assuming same modal can be reused
import { useRouter } from 'next/router';
import formDataStore from '@components/formStore'; // Import your formDataStore
import axios from 'axios';
import { API_BASE_URL } from '@utils/api'; // Assuming you have this defined

const GuarantorPage = () => {
  const router = useRouter();
  const [showRequirements, setShowRequirements] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [modalState, setModalState] = useState({
    showModal: false,
    isSuccess: false,
    message: '',
  });
  const [formData, setFormData] = useState({
    guarantorPhoto: null,
    workIdCard: null,
    idDocument: null,
    utilityBill: null,
    homeAddress: '',
  });

  const handleInputChange = (e) => {
    const { name, type, files, value } = e.target;
    if (type === 'file') {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Retrieve all data from the store
    const allFormData = formDataStore.getAllData();

    // Add the guarantor's data from the current form
    const requestData = {
      ...allFormData,
      guarantorPhoto: formData.guarantorPhoto,
      workIdCard: formData.workIdCard,
      idDocument: formData.idDocument,
      guarantorUtilityBill: formData.utilityBill, // Renamed to avoid conflict
      guarantorHomeAddress: formData.homeAddress, // Renamed to avoid conflict
    };

    console.log('Request Data to send:', requestData);

    try {
      const response = await axios.post(`${API_BASE_URL}/agentsignup`, requestData, {
        headers: { 'Content-Type': 'application/json' },
      });

      console.log('API Response:', response.data);

      if (response.data.success) {
        // Clear the form store on successful submission
        formDataStore.clear();
        router.push('/auth/success');
      } else {
        setModalState({
          showModal: true,
          isSuccess: false,
          message: response.data.message || 'Signup failed. Please try again.',
        });
      }
    } catch (error) {
      console.error('API Error:', error);
      setModalState({
        showModal: true,
        isSuccess: false,
        message: 'An error occurred during signup. Please check your connection and try again.',
      });
    } finally {
      setIsLoading(false);
    }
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
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom:'25px' }}
        >
          <i className="fa fa-arrow-left"></i>
          Back
        </button>
      </div>
          <h4 className="mb-1 text-center">Guarantor Details</h4>

          {/* View Requirements Link */}
          <p className="text-center mb-4">
            <a href="#" onClick={() => setShowRequirements(true)}>
              Click to View Guarantor Requirements
            </a>
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ marginTop: '35px' }}>

            <div className="mb-3">
              <label>Passport Photograph of Guarantor</label>
              <input type="file" className="form-control mt-2" name="guarantorPhoto" accept="image/*" required onChange={handleInputChange} />
            </div>

            <div className="mb-3">
              <label>Photocopy of Work Identity Card</label>
              <input type="file" className="form-control mt-2" name="workIdCard" accept=".pdf,image/*" required onChange={handleInputChange} />
            </div>

            <div className="mb-3">
              <label>Driver’s License / National ID Card / International Passport</label>
              <input type="file" className="form-control mt-2" name="idDocument" accept=".pdf,image/*" required onChange={handleInputChange} />
            </div>

            <div className="mb-3">
              <label>Most Recent Utility Bill</label>
              <input type="file" className="form-control mt-2" name="utilityBill" accept=".pdf,image/*" required onChange={handleInputChange} />
            </div>

            <div className="mb-3">
              <label>Home Address</label>
              <input type="text" className="form-control mt-2" name="homeAddress" placeholder="Enter guarantor's home address" required onChange={handleInputChange} />
            </div>

            <button className="btn btn-primary d-grid w-100 mt-4" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>
      </div>

      {/* Requirements Modal */}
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
                    <tr>
                      <td>Civil Servants</td>
                      <td>From level 12 upwards</td>
                    </tr>
                    <tr>
                      <td>Academic Staff of Higher Institutions</td>
                      <td>From Asst Lecturer upwards</td>
                    </tr>
                    <tr>
                      <td>Non-Academic Staff</td>
                      <td>From Level 10 upwards</td>
                    </tr>
                    <tr>
                      <td>Staff of Licensed Financial Institutions and Multi-nationals</td>
                      <td>From Asst. Manager upwards</td>
                    </tr>
                    <tr>
                      <td>Staff of Other Registered and/or Known Institutions</td>
                      <td>From Manager Grade upwards</td>
                    </tr>
                    <tr>
                      <td>Community Leaders</td>
                      <td>CDA Chairman, CDC Chairman, Royal Fathers</td>
                    </tr>
                    <tr>
                      <td>CAC Registered and Active Businesses</td>
                      <td>Directors/Owners</td>
                    </tr>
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

      <Modal
        isOpen={modalState.showModal}
        message={modalState.message}
        isSuccess={modalState.isSuccess}
        closeModal={closeModal}
      />
    </AuthLayout>
  );
};

export default GuarantorPage;