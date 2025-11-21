import React, { useState, useEffect } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';

const Branches = () => {
  const [branches, setBranches] = useState([]);
  const [regions, setRegions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [branchData, setBranchData] = useState({
    name: '',
    code: '',
    description: '',
    region_id: '',
    address: '',
    phone: '',
    email: '',
    is_active: true
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Safe trim function
  const safeTrim = (value) => {
    return value ? value.trim() : '';
  };

  useEffect(() => {
    fetchBranches();
    fetchRegions();
  }, []);

  const fetchBranches = async () => {
    try {
      const response = await fetchData('branches?include=region');
      setBranches(response.data || response);
    } catch (error) {
      console.error("Error fetching branches:", error);
      setErrorMessage('Failed to fetch branches. Please try again.');
    }
  };

  const fetchRegions = async () => {
    try {
      const response = await fetchData('regions');
      setRegions(response.data || response);
    } catch (error) {
      console.error("Error fetching regions:", error);
    }
  };

  const openModal = (branch = null) => {
    setErrorMessage('');
    setSuccessMessage('');
    
    if (branch) {
      setSelectedBranch(branch);
      setBranchData({
        name: branch.name || '',
        code: branch.code || '',
        description: branch.description || '',
        region_id: branch.region_id || '',
        address: branch.address || '',
        phone: branch.phone || '',
        email: branch.email || '',
        is_active: branch.is_active ?? true
      });
    } else {
      setSelectedBranch(null);
      setBranchData({
        name: '',
        code: '',
        description: '',
        region_id: '',
        address: '',
        phone: '',
        email: '',
        is_active: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBranch(null);
    setBranchData({
      name: '',
      code: '',
      description: '',
      region_id: '',
      address: '',
      phone: '',
      email: '',
      is_active: true
    });
    setErrorMessage('');
  };

  const saveBranch = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const token = localStorage.getItem('token');
      const url = selectedBranch 
        ? `${API_BASE_URL}/branches/${selectedBranch.id}`
        : `${API_BASE_URL}/branches`;
      
      const method = selectedBranch ? 'PUT' : 'POST';

      const requestData = {
        name: safeTrim(branchData.name),
        code: safeTrim(branchData.code),
        description: safeTrim(branchData.description),
        region_id: branchData.region_id,
        address: safeTrim(branchData.address),
        phone: safeTrim(branchData.phone),
        email: safeTrim(branchData.email),
        is_active: branchData.is_active
      };

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      setSuccessMessage(selectedBranch ? 'Branch updated successfully!' : 'Branch created successfully!');
      await fetchBranches();
      setTimeout(() => {
        closeModal();
      }, 1000);
    } catch (error) {
      console.error("Error saving branch:", error);
      setErrorMessage(error.message || 'Failed to save branch');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteBranch = async (branchId) => {
    if (!window.confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/branches/${branchId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setSuccessMessage('Branch deleted successfully!');
      await fetchBranches();
    } catch (error) {
      console.error("Error deleting branch:", error);
      setErrorMessage(error.message || 'Failed to delete branch');
    }
  };

  const toggleBranchStatus = async (branchId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/branches/${branchId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          is_active: !currentStatus
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setSuccessMessage(`Branch ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
      await fetchBranches();
    } catch (error) {
      console.error("Error updating branch status:", error);
      setErrorMessage(error.message || 'Failed to update branch status');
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
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="card-title mb-0">Branches Management</h5>
                  <button className="btn btn-primary" onClick={() => openModal()}>
                    <i className="fas fa-plus me-2"></i>Add Branch
                  </button>
                </div>

                {/* Success/Error Messages */}
                {errorMessage && (
                  <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    {errorMessage}
                    <button type="button" className="btn-close" onClick={() => setErrorMessage('')}></button>
                  </div>
                )}
                {successMessage && (
                  <div className="alert alert-success alert-dismissible fade show" role="alert">
                    {successMessage}
                    <button type="button" className="btn-close" onClick={() => setSuccessMessage('')}></button>
                  </div>
                )}

                <div className="table-responsive border rounded-4">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Branch Name</th>
                        <th>Code</th>
                        <th>Region</th>
                        <th>Contact</th>
                        <th>Status</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branches.length > 0 ? (
                        branches.map((branch) => (
                          <tr key={branch.id}>
                            <td className="fw-semibold">{branch.name}</td>
                            <td>
                              <span className="badge bg-secondary">{branch.code || 'No Code'}</span>
                            </td>
                            <td>
                              {branch.region ? (
                                <span className="badge bg-info">{branch.region.name}</span>
                              ) : (
                                <span className="text-muted">No Region</span>
                              )}
                            </td>
                            <td>
                              <div>
                                {branch.phone && <div><i className="fas fa-phone me-1"></i>{branch.phone}</div>}
                                {branch.email && <div><i className="fas fa-envelope me-1"></i>{branch.email}</div>}
                              </div>
                            </td>
                            <td>
                              <span 
                                className={`badge ${branch.is_active ? 'bg-success' : 'bg-danger'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => toggleBranchStatus(branch.id, branch.is_active)}
                                title="Click to toggle status"
                              >
                                {branch.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary me-2"
                                onClick={() => openModal(branch)}
                                title="Edit Branch"
                              >
                                <i className="fas fa-edit me-1"></i>Edit
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => deleteBranch(branch.id)}
                                title="Delete Branch"
                              >
                                <i className="fas fa-trash me-1"></i>Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center py-4">
                            <div className="text-muted">
                              <i className="fas fa-inbox fa-2x mb-2"></i>
                              <p>No branches found</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Modal */}
                {showModal && (
                  <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
                    <div className="modal-dialog modal-lg">
                      <div className="modal-content">
                        <div className="modal-header">
                          <h5 className="modal-title">
                            {selectedBranch ? `Edit Branch: ${selectedBranch.name}` : "Add New Branch"}
                          </h5>
                          <button
                            type="button"
                            className="btn-close"
                            onClick={closeModal}
                            disabled={isSaving}
                          ></button>
                        </div>
                        <div className="modal-body">
                          {errorMessage && (
                            <div className="alert alert-danger mb-3">
                              {errorMessage}
                            </div>
                          )}

                          <div className="row mb-3">
                            <div className="col-md-6">
                              <label className="form-label">Branch Name *</label>
                              <input
                                type="text"
                                className="form-control"
                                value={branchData.name}
                                onChange={(e) => setBranchData({...branchData, name: e.target.value})}
                                disabled={isSaving}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Branch Code</label>
                              <input
                                type="text"
                                className="form-control"
                                value={branchData.code}
                                onChange={(e) => setBranchData({...branchData, code: e.target.value})}
                                disabled={isSaving}
                                placeholder="Optional code"
                              />
                            </div>
                          </div>

                          <div className="row mb-3">
                            <div className="col-12">
                              <label className="form-label">Region *</label>
                              <select
                                className="form-select"
                                value={branchData.region_id}
                                onChange={(e) => setBranchData({...branchData, region_id: e.target.value})}
                                disabled={isSaving}
                                required
                              >
                                <option value="">Select Region</option>
                                {regions.map(region => (
                                  <option key={region.id} value={region.id}>
                                    {/* FIX: Only show code if it exists */}
                                    {region.name} {region.code ? `(${region.code})` : ''}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="row mb-3">
                            <div className="col-12">
                              <label className="form-label">Description</label>
                              <textarea
                                className="form-control"
                                rows="2"
                                value={branchData.description}
                                onChange={(e) => setBranchData({...branchData, description: e.target.value})}
                                disabled={isSaving}
                              />
                            </div>
                          </div>

                          <div className="row mb-3">
                            <div className="col-md-6">
                              <label className="form-label">Phone</label>
                              <input
                                type="text"
                                className="form-control"
                                value={branchData.phone}
                                onChange={(e) => setBranchData({...branchData, phone: e.target.value})}
                                disabled={isSaving}
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Email</label>
                              <input
                                type="email"
                                className="form-control"
                                value={branchData.email}
                                onChange={(e) => setBranchData({...branchData, email: e.target.value})}
                                disabled={isSaving}
                              />
                            </div>
                          </div>

                          <div className="row mb-3">
                            <div className="col-12">
                              <label className="form-label">Address</label>
                              <textarea
                                className="form-control"
                                rows="2"
                                value={branchData.address}
                                onChange={(e) => setBranchData({...branchData, address: e.target.value})}
                                disabled={isSaving}
                              />
                            </div>
                          </div>

                          <div className="row mb-3">
                            <div className="col-12">
                              <div className="form-check form-switch">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  checked={branchData.is_active}
                                  onChange={(e) => setBranchData({...branchData, is_active: e.target.checked})}
                                  disabled={isSaving}
                                />
                                <label className="form-check-label">
                                  Active Branch
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="modal-footer">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={closeModal}
                            disabled={isSaving}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={saveBranch}
                            // FIX: Use safeTrim to handle null/undefined
                            disabled={isSaving || !safeTrim(branchData.name) || !safeTrim(branchData.region_id)}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                {selectedBranch ? 'Updating...' : 'Creating...'}
                              </>
                            ) : (
                              selectedBranch ? 'Update Branch' : 'Create Branch'
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Branches;