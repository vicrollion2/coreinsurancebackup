import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const CedingCompanies = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [cedingCompanyData, setCedingCompanyData] = useState({
    name: '',
    contact_person: '',
    contact_email: '',
    phone: '',
    address: '',
    account_details: '',
  });
  const [cedingCompanies, setCedingCompanies] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [currentCedingCompanyId, setCurrentCedingCompanyId] = useState(null);

  useEffect(() => {
    fetchCedingCompanies();
  }, []);

  const fetchCedingCompanies = async () => {
    try {
      const response = await fetchData('ceding-companies'); // Changed API endpoint
      setCedingCompanies(response);
    } catch (error) {
      console.error("Error fetching ceding companies:", error);
    }
  };

  const handleToggleCreate = () => {
    setIsCreating((prev) => !prev);
    setIsEditing(false); // Ensure editing mode is off when creating
    setCedingCompanyData({ // Reset form
      name: '',
      contact_person: '',
      contact_email: '',
      phone: '',
      address: '',
      account_details: '',
    });
    setCurrentCedingCompanyId(null);
  };

  const handleEditCedingCompany = (company) => {
    setIsCreating(true); // Open the form
    setIsEditing(true); // Set to editing mode
    setCurrentCedingCompanyId(company.id);
    setCedingCompanyData({ // Populate form with existing data
      name: company.name,
      contact_person: company.contact_person || '',
      contact_email: company.contact_email || '',
      phone: company.phone || '',
      address: company.address || '',
      account_details: company.account_details || '',
    });
  };

  const handleSaveCedingCompany = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (isEditing) {
        // Update existing ceding company
        const response = await axios.put(`${API_BASE_URL}/ceding-companies/${currentCedingCompanyId}`, cedingCompanyData);
        setCedingCompanies(cedingCompanies.map(c => c.id === currentCedingCompanyId ? response.data : c));
      } else {
        // Create new ceding company
        const response = await axios.post(`${API_BASE_URL}/ceding-companies`, cedingCompanyData);
        setCedingCompanies([...cedingCompanies, response.data]);
      }
      handleToggleCreate(); // Close form and reset
    } catch (error) {
      console.error("Error saving ceding company:", error);
      // You can add more specific error handling/messages here
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCedingCompany = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ceding company?')) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/ceding-companies/${id}`);
      setCedingCompanies(cedingCompanies.filter(c => c.id !== id));
    } catch (error) {
      console.error("Error deleting ceding company:", error);
      // You can add more specific error handling/messages here
    }
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          {/* Sidebar Navigation */}
          <SidebarNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                {!isCreating ? (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Ceding Companies</h5>
                      <button className="btn btn-primary" onClick={handleToggleCreate}>
                        Add Ceding Company
                      </button>
                    </div>
                    <div className="table-responsive border rounded-4">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Contact Person</th>
                            <th>Contact Email</th>
                            <th>Phone</th>
                            <th>Address</th>
                            <th>Account Details</th>
                            <th className="text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cedingCompanies.length > 0 ? (
                            cedingCompanies.map((company) => (
                              <tr key={company.id}>
                                <td>{company.name}</td>
                                <td>{company.contact_person || 'N/A'}</td>
                                <td>{company.contact_email || 'N/A'}</td>
                                <td>{company.phone || 'N/A'}</td>
                                <td>{company.address || 'N/A'}</td>
                                <td>{company.account_details || 'N/A'}</td>
                                <td className="actions-btns text-center">
                                  <button
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={() => handleEditCedingCompany(company)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteCedingCompany(company.id)}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="6" className="text-center">No ceding companies found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">{isEditing ? 'Edit Ceding Company' : 'Create Ceding Company'}</h5>
                      <button className="btn btn-outline-secondary" onClick={handleToggleCreate}>
                        View Ceding Companies
                      </button>
                    </div>
                    <form onSubmit={handleSaveCedingCompany} className="create-ceding-company-form">
                      <h6 className="section-title mb-3">Company Information</h6>
                      <div className="row mb-3">
                        <div className="col-md-6">
                          <label htmlFor="companyName" className="form-label">Company Name</label>
                          <input
                            type="text"
                            className="form-control"
                            id="companyName"
                            value={cedingCompanyData.name}
                            onChange={(e) => setCedingCompanyData({ ...cedingCompanyData, name: e.target.value })}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="contactPerson" className="form-label">Contact Person</label>
                          <input
                            type="text"
                            className="form-control"
                            id="contactPerson"
                            value={cedingCompanyData.contact_person}
                            onChange={(e) => setCedingCompanyData({ ...cedingCompanyData, contact_person: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="row mb-3">
                        <div className="col-md-6">
                          <label htmlFor="contactEmail" className="form-label">Contact Email</label>
                          <input
                            type="email"
                            className="form-control"
                            id="contactEmail"
                            value={cedingCompanyData.contact_email}
                            onChange={(e) => setCedingCompanyData({ ...cedingCompanyData, contact_email: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="phone" className="form-label">Phone Number</label>
                          <input
                            type="tel"
                            className="form-control"
                            id="phone"
                            value={cedingCompanyData.phone}
                            onChange={(e) => setCedingCompanyData({ ...cedingCompanyData, phone: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="row mb-4">
                        <div className="col-md-12">
                          <label htmlFor="address" className="form-label">Address</label>
                          <textarea
                            className="form-control"
                            id="address"
                            rows="3"
                            value={cedingCompanyData.address}
                            onChange={(e) => setCedingCompanyData({ ...cedingCompanyData, address: e.target.value })}
                          ></textarea>
                        </div>
                      </div>

                      <div className="text-end">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={isSaving}
                          style={{ opacity: isSaving ? 0.6 : 1 }}
                        >
                          {isSaving ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Saving...
                            </>
                          ) : (
                            isEditing ? "Update Company" : "Save Company"
                          )}
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CedingCompanies;