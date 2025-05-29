import AuthLayout from '@components/AuthLayout';
import { useState } from 'react';
import { useRouter } from 'next/router';
import formDataStore from '@components/formStore';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';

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

    const hasSizeError = Object.values(fileSizeErrors).some((error) => error !== '');
    if (hasSizeError) {
      alert('One or more uploaded files are too large. Please check the errors below.');
      setIsLoading(false);
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('guarantorHomeAddress', formData.guarantorHomeAddress);

    if (formData.guarantorPhoto) formDataToSend.append('guarantorPhoto', formData.guarantorPhoto);
    if (formData.workIdCard) formDataToSend.append('workIdCard', formData.workIdCard);
    if (formData.guarantorIdDocument) formDataToSend.append('guarantorIdDocument', formData.guarantorIdDocument);
    if (formData.guarantorUtilityBill) formDataToSend.append('guarantorUtilityBill', formData.guarantorUtilityBill);

    const storedUserInfo = formDataStore.getUserInfo();
    formDataToSend.append('hasLicense', storedUserInfo.hasLicense ? '1' : '0');

    const storedData = formDataStore.getAllData();
    for (const key in storedData) {
      const value = storedData[key];
      if (value instanceof File) {
        formDataToSend.append(key, value);
      } else if (typeof value === 'string') {
        formDataToSend.append(key, value);
      }
    }

    console.log('FormData contents:');
    for (let pair of formDataToSend.entries()) {
      console.log(pair[0] + ', ' + pair[1]);
    }
    console.dir(formDataToSend);

    try {
      const response = await axios.post(`${API_BASE_URL}/agentsignup`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('API Response:', response.data);
      router.push('/auth/success');
    } catch (error) {
      console.error('Error sending data:', error);
      if (error.response && error.response.data && error.response.data.message) {
        alert(`Failed to submit guarantor information: ${JSON.stringify(error.response.data.message)}`);
      } else {
        alert('Failed to submit guarantor information. Please try again.');
      }
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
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

          {/* View Requirements Link */}
          <p className="text-center mb-4">
            <a href="#" onClick={() => setShowRequirements(true)}>
              Click to View Guarantor Requirements
            </a>
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ marginTop: '35px' }}>
            <div className="mb-3">
              <label>Passport Photograph of Guarantor (Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="guarantorPhoto"
                accept="image/*"
                required
                onChange={handleInputChange}
              />
              <small className="text-muted">Accepted formats: JPG, PNG</small>
              {fileSizeErrors.guarantorPhoto && <div className="text-danger">{fileSizeErrors.guarantorPhoto}</div>}
            </div>

            <div className="mb-3">
              <label>Photocopy of Work Identity Card (PDF or Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="workIdCard"
                accept=".pdf,image/*"
                required
                onChange={handleInputChange}
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.workIdCard && <div className="text-danger">{fileSizeErrors.workIdCard}</div>}
            </div>

            <div className="mb-3">
              <label>
                Driver’s License / National ID Card / International Passport (PDF or Image)
              </label>
              <input
                type="file"
                className="form-control mt-2"
                name="guarantorIdDocument"
                accept=".pdf,image/*"
                required
                onChange={handleInputChange}
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.guarantorIdDocument && <div className="text-danger">{fileSizeErrors.guarantorIdDocument}</div>}
            </div>

            <div className="mb-3">
              <label>Most Recent Utility Bill (PDF or Image)</label>
              <input
                type="file"
                className="form-control mt-2"
                name="guarantorUtilityBill"
                accept=".pdf,image/*"
                required
                onChange={handleInputChange}
              />
              <small className="text-muted">Accepted formats: PDF, JPG, PNG</small>
              {fileSizeErrors.guarantorUtilityBill && <div className="text-danger">{fileSizeErrors.guarantorUtilityBill}</div>}
            </div>

            <div className="mb-3">
              <label>Home Address</label>
              <input
                type="text"
                className="form-control mt-2"
                name="guarantorHomeAddress"
                placeholder="Enter guarantor's home address"
                required
                onChange={handleInputChange}
              />
            </div>

            <button className="btn btn-primary d-grid w-100 mt-4" type="submit" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>
      </div>

      {/* Requirements Modal */}
      {showRequirements && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-lg" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Guarantor Requirements</h5>
                <button
                  type="button"
                  className="close"
                  onClick={() => setShowRequirements(false)}
                >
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
                      <td>
                        Staff of Licensed Financial Institutions and Multi-nationals
                      </td>
                      <td>From Asst. Manager upwards</td>
                    </tr>
                    <tr>
                      <td>
                        Staff of Other Registered and/or Known Institutions
                      </td>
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
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowRequirements(false)}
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

export default GuarantorPage;