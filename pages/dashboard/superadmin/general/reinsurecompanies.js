import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const Reinsurers = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [reinsurerData, setReinsurerData] = useState({
    name: '',
    contact_person: '',
    contact_email: '',
    phone: '',
    address: '',
    account_details: '',
    is_primary: false, // <--- ADDED: Initialize as false
  });
  const [reinsurers, setReinsurers] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [currentReinsurerId, setCurrentReinsurerId] = useState(null);

  useEffect(() => {
    fetchReinsurers();
  }, []);

  const fetchReinsurers = async () => {
    try {
      const response = await fetchData('reinsurers');
      console.log(response)
      setReinsurers(response);
    } catch (error) {
      console.error("Error fetching reinsurers:", error);
      // Handle error display to user if needed
    }
  };

  const handleToggleCreate = () => {
    setIsCreating((prev) => !prev);
    setIsEditing(false); // Ensure editing mode is off when creating
    setReinsurerData({ // Reset form data
      name: '',
      contact_person: '',
      contact_email: '',
      phone: '',
      address: '',
      account_details: '',
      is_primary: false, // <--- Reset to false
    });
    setCurrentReinsurerId(null);
  };

  const handleEditReinsurer = (reinsurer) => {
    setIsCreating(true); // Open the form
    setIsEditing(true); // Set to editing mode
    setCurrentReinsurerId(reinsurer.id);
    setReinsurerData({ // Populate form with existing data
      name: reinsurer.name,
      contact_person: reinsurer.contact_person || '',
      contact_email: reinsurer.contact_email || '',
      phone: reinsurer.phone || '',
      address: reinsurer.address || '',
      account_details: reinsurer.account_details || '',
      is_primary: reinsurer.is_primary, // <--- Populate is_primary
    });
  };

  const handleSaveReinsurer = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (isEditing) {
        const response = await axios.put(`${API_BASE_URL}/reinsurers/${currentReinsurerId}`, reinsurerData);
        setReinsurers(reinsurers.map(r => r.id === currentReinsurerId ? response.data : r));
      } else {
        const response = await axios.post(`${API_BASE_URL}/reinsurers`, reinsurerData);
        setReinsurers([...reinsurers, response.data]);
      }
      handleToggleCreate(); // Close form and reset
    } catch (error) {
      console.error("Error saving reinsurer:", error);
      if (error.response && error.response.data && error.response.data.errors) {
        const errors = error.response.data.errors;
        let errorMessage = 'Validation Error:\n';
        for (const key in errors) {
          errorMessage += `${key}: ${errors[key].join(', ')}\n`;
        }
        alert(errorMessage);
      } else {
        alert('An error occurred while saving the reinsurer.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReinsurer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reinsurer?')) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/reinsurers/${id}`);
      setReinsurers(reinsurers.filter(r => r.id !== id));
    } catch (error) {
      console.error("Error deleting reinsurer:", error);
      alert('An error occurred while deleting the reinsurer.');
    }
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                {!isCreating ? (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Reinsurance Companies</h5>
                      <button className="btn btn-primary" onClick={handleToggleCreate}>
                        Add Reinsurer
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
                            <th>Primary</th> {/* <--- ADDED TABLE HEADER */}
                            <th className="text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reinsurers.length > 0 ? (
                            reinsurers.map((reinsurer) => (
                              <tr key={reinsurer.id}>
                                <td>{reinsurer.name}</td>
                                <td>{reinsurer.contact_person || 'N/A'}</td>
                                <td>{reinsurer.contact_email || 'N/A'}</td>
                                <td>{reinsurer.phone || 'N/A'}</td>
                                <td>{reinsurer.address || 'N/A'}</td>
                                <td>{reinsurer.account_details || 'N/A'}</td>
                                <td className="text-center">
                                  {reinsurer.is_primary ? (
                                    <span className="badge bg-success">Primary</span> // <--- DISPLAY PRIMARY LABEL
                                  ) : (
                                    <span className="badge bg-secondary">No</span>
                                  )}
                                </td>
                                <td className="actions-btns text-center">
                                  <button
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={() => handleEditReinsurer(reinsurer)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteReinsurer(reinsurer.id)}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="8" className="text-center">No reinsurance companies found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">{isEditing ? 'Edit Reinsurer' : 'Create Reinsurer'}</h5>
                      <button className="btn btn-outline-secondary" onClick={handleToggleCreate}>
                        View Reinsurers
                      </button>
                    </div>
                    <form onSubmit={handleSaveReinsurer} className="create-reinsurer-form">
                      <h6 className="section-title mb-3">Reinsurer Information</h6>
                      <div className="row mb-3">
                        <div className="col-md-6">
                          <label htmlFor="name" className="form-label">Company Name</label>
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            value={reinsurerData.name}
                            onChange={(e) => setReinsurerData({ ...reinsurerData, name: e.target.value })}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="contactPerson" className="form-label">Contact Person</label>
                          <input
                            type="text"
                            className="form-control"
                            id="contactPerson"
                            value={reinsurerData.contact_person}
                            onChange={(e) => setReinsurerData({ ...reinsurerData, contact_person: e.target.value })}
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
                            value={reinsurerData.contact_email}
                            onChange={(e) => setReinsurerData({ ...reinsurerData, contact_email: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="phone" className="form-label">Phone Number</label>
                          <input
                            type="tel"
                            className="form-control"
                            id="phone"
                            value={reinsurerData.phone}
                            onChange={(e) => setReinsurerData({ ...reinsurerData, phone: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="row mb-3">
                        <div className="col-md-12">
                          <label htmlFor="address" className="form-label">Address</label>
                          <textarea
                            className="form-control"
                            id="address"
                            rows="3"
                            value={reinsurerData.address}
                            onChange={(e) => setReinsurerData({ ...reinsurerData, address: e.target.value })}
                          ></textarea>
                        </div>
                      </div>
                      <div className="row mb-4">
                        <div className="col-md-6">
                          <label htmlFor="maxCapacity" className="form-label">Account Details</label>
                          <textarea
                            className="form-control"
                            id="account_details"
                            rows="3"
                            value={reinsurerData.account_details}
                            onChange={(e) => setReinsurerData({ ...reinsurerData, account_details: e.target.value })}
                          ></textarea>
                        </div>
                        <div className="col-md-6 d-flex align-items-end">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id="isPrimary"
                              checked={reinsurerData.is_primary}
                              onChange={(e) => setReinsurerData({ ...reinsurerData, is_primary: e.target.checked })}
                            />
                            <label className="form-check-label" htmlFor="isPrimary">
                              Set as Primary Reinsurer
                            </label>
                          </div>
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
                            isEditing ? "Update Reinsurer" : "Save Reinsurer"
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

export default Reinsurers;