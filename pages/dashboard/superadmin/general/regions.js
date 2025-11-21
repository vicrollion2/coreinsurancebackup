import React, { useState, useEffect } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';

const Regions = () => {
  const [regions, setRegions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [regionData, setRegionData] = useState({
    name: '',
    code: '',
    description: '',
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
    fetchRegions();
  }, []);

  const fetchRegions = async () => {
    try {
      const response = await fetchData('regions');
      setRegions(response.data || response);
    } catch (error) {
      console.error("Error fetching regions:", error);
      setErrorMessage('Failed to fetch regions. Please try again.');
    }
  };

  const openModal = (region = null) => {
    setErrorMessage('');
    setSuccessMessage('');
    
    if (region) {
      setSelectedRegion(region);
      setRegionData({
        name: region.name || '',
        code: region.code || '',
        description: region.description || '',
        is_active: region.is_active ?? true
      });
    } else {
      setSelectedRegion(null);
      setRegionData({
        name: '',
        code: '',
        description: '',
        is_active: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRegion(null);
    setRegionData({
      name: '',
      code: '',
      description: '',
      is_active: true
    });
    setErrorMessage('');
  };

  const saveRegion = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const token = localStorage.getItem('token');
      const url = selectedRegion 
        ? `${API_BASE_URL}/regions/${selectedRegion.id}`
        : `${API_BASE_URL}/regions`;
      
      const method = selectedRegion ? 'PUT' : 'POST';

      const requestData = {
        name: safeTrim(regionData.name),
        code: safeTrim(regionData.code),
        description: safeTrim(regionData.description),
        is_active: regionData.is_active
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
      
      setSuccessMessage(selectedRegion ? 'Region updated successfully!' : 'Region created successfully!');
      await fetchRegions();
      setTimeout(() => {
        closeModal();
      }, 1000);
    } catch (error) {
      console.error("Error saving region:", error);
      setErrorMessage(error.message || 'Failed to save region');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteRegion = async (regionId) => {
    if (!window.confirm('Are you sure you want to delete this region? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/regions/${regionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setSuccessMessage('Region deleted successfully!');
      await fetchRegions();
    } catch (error) {
      console.error("Error deleting region:", error);
      setErrorMessage(error.message || 'Failed to delete region');
    }
  };

  const toggleRegionStatus = async (regionId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/regions/${regionId}`, {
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

      setSuccessMessage(`Region ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
      await fetchRegions();
    } catch (error) {
      console.error("Error updating region status:", error);
      setErrorMessage(error.message || 'Failed to update region status');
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
                  <h5 className="card-title mb-0">Regions Management</h5>
                  <button className="btn btn-primary" onClick={() => openModal()}>
                    <i className="fas fa-plus me-2"></i>Add Region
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
                        <th>Region Name</th>
                        <th>Code</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {regions.length > 0 ? (
                        regions.map((region) => (
                          <tr key={region.id}>
                            <td className="fw-semibold">{region.name}</td>
                            <td>
                              <span className="badge bg-secondary">{region.code || 'No Code'}</span>
                            </td>
                            <td>{region.description || '-'}</td>
                            <td>
                              <span 
                                className={`badge ${region.is_active ? 'bg-success' : 'bg-danger'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => toggleRegionStatus(region.id, region.is_active)}
                                title="Click to toggle status"
                              >
                                {region.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary me-2"
                                onClick={() => openModal(region)}
                                title="Edit Region"
                              >
                                <i className="fas fa-edit me-1"></i>Edit
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => deleteRegion(region.id)}
                                title="Delete Region"
                              >
                                <i className="fas fa-trash me-1"></i>Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center py-4">
                            <div className="text-muted">
                              <i className="fas fa-inbox fa-2x mb-2"></i>
                              <p>No regions found</p>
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
                            {selectedRegion ? `Edit Region: ${selectedRegion.name}` : "Add New Region"}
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
                              <label className="form-label">Region Name *</label>
                              <input
                                type="text"
                                className="form-control"
                                value={regionData.name}
                                onChange={(e) => setRegionData({...regionData, name: e.target.value})}
                                disabled={isSaving}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Region Code</label>
                              <input
                                type="text"
                                className="form-control"
                                value={regionData.code}
                                onChange={(e) => setRegionData({...regionData, code: e.target.value})}
                                disabled={isSaving}
                                placeholder="Optional code"
                              />
                            </div>
                          </div>

                          <div className="row mb-3">
                            <div className="col-12">
                              <label className="form-label">Description</label>
                              <textarea
                                className="form-control"
                                rows="3"
                                value={regionData.description}
                                onChange={(e) => setRegionData({...regionData, description: e.target.value})}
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
                                  checked={regionData.is_active}
                                  onChange={(e) => setRegionData({...regionData, is_active: e.target.checked})}
                                  disabled={isSaving}
                                />
                                <label className="form-check-label">
                                  Active Region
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
                            onClick={saveRegion}
                            disabled={isSaving || !safeTrim(regionData.name)}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                {selectedRegion ? 'Updating...' : 'Creating...'}
                              </>
                            ) : (
                              selectedRegion ? 'Update Region' : 'Create Region'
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

export default Regions;