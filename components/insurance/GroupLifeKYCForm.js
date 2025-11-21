import React, { useState } from 'react';
import KYCInsuranceForm from './KYCInsuranceForm';

const GroupLifeKYCForm = ({ onSubmit, initialData = {}, loading = false }) => {
  const [companyData, setCompanyData] = useState({
    company_name: '',
    company_registration_number: '',
    company_address: '',
    company_phone: '',
    company_email: '',
    total_employees: '',
    average_age: '',
    risk_category: ''
  });

  // Manual parent product - Group Life Insurance
  const manualParents = [
    { id: 79, name: 'Group Life Insurance' }
  ];

  // Manual children products
  const manualChildren = [
    { id: 80, name: 'GROUP STANDARD LIFE ACCUMULATOR SCHEME', parent_id: 79 },
    { id: 82, name: 'Group Life Assurance', parent_id: 79 }
  ];

  const handleCompanyDataChange = (e) => {
    const { name, value } = e.target;
    setCompanyData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      
      formData.append('policy_type', 'group_life');
      formData.append('application_type', 'group');
      
      Object.keys(companyData).forEach(key => {
        if (companyData[key]) {
          formData.append(key, companyData[key]);
        }
      });

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/group-life-applications`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        alert('Group Life KYC Application submitted successfully!');
        
        if (onSubmit) {
          onSubmit(result);
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error submitting Group Life KYC:', error);
      alert(`Error submitting application: ${error.message}`);
    }
  };

  return (
    <div>
      {/* Company Information Section */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="card-title mb-0">🏢 Company Information</h5>
          <small className="text-muted">Required for Group Life applications</small>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              <div className="form-group mb-3">
                <label className="form-label">Company Name *</label>
                <input
                  type="text"
                  name="company_name"
                  className="form-control"
                  value={companyData.company_name}
                  onChange={handleCompanyDataChange}
                  required
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group mb-3">
                <label className="form-label">Registration Number *</label>
                <input
                  type="text"
                  name="company_registration_number"
                  className="form-control"
                  value={companyData.company_registration_number}
                  onChange={handleCompanyDataChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="form-group mb-3">
                <label className="form-label">Company Email *</label>
                <input
                  type="email"
                  name="company_email"
                  className="form-control"
                  value={companyData.company_email}
                  onChange={handleCompanyDataChange}
                  required
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group mb-3">
                <label className="form-label">Company Phone *</label>
                <input
                  type="tel"
                  name="company_phone"
                  className="form-control"
                  value={companyData.company_phone}
                  onChange={handleCompanyDataChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-12">
              <div className="form-group mb-3">
                <label className="form-label">Company Address *</label>
                <textarea
                  name="company_address"
                  className="form-control"
                  rows="3"
                  value={companyData.company_address}
                  onChange={handleCompanyDataChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-4">
              <div className="form-group mb-3">
                <label className="form-label">Total Employees *</label>
                <input
                  type="number"
                  name="total_employees"
                  className="form-control"
                  value={companyData.total_employees}
                  onChange={handleCompanyDataChange}
                  required
                  min="1"
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-group mb-3">
                <label className="form-label">Average Age</label>
                <input
                  type="number"
                  name="average_age"
                  className="form-control"
                  value={companyData.average_age}
                  onChange={handleCompanyDataChange}
                  min="18"
                  max="65"
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-group mb-3">
                <label className="form-label">Risk Category</label>
                <select
                  name="risk_category"
                  className="form-control"
                  value={companyData.risk_category}
                  onChange={handleCompanyDataChange}
                >
                  <option value="">Select Risk Category</option>
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pass manual products to KYCInsuranceForm */}
      <KYCInsuranceForm
        parents={manualParents}
        onSubmit={handleFormSubmit}
        initialData={initialData}
        showUserSearch={true}
        loading={loading}
      />
    </div>
  );
};

export default GroupLifeKYCForm;