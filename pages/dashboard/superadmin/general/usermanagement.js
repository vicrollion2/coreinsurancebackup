import React, { useState, useEffect } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [branches, setBranches] = useState([]);
  const [branchLocations, setBranchLocations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subunits, setSubunits] = useState([]);
  const [filteredSubunits, setFilteredSubunits] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState({
    region_id: '',
    branch_id: '',
    branch_location_id: '',
    employee_id: '',
    position: '',
    date_joined: '',
    role_id: '',
    department_id: '',
    subunit_id: '',
    is_active: true
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
    fetchRegions();
    fetchRoles();
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (userData.department_id) {
      fetchSubunitsByDepartment(userData.department_id);
    } else {
      setFilteredSubunits([]);
      setUserData(prev => ({ ...prev, subunit_id: '' }));
    }
  }, [userData.department_id]);

  const fetchUsers = async () => {
    try {
      const response = await fetchData('users?include=roles,department,subunit,region,branch,branchLocation');
      setUsers(response.data || response);
    } catch (error) {
      console.error("Error fetching users:", error);
      setErrorMessage('Failed to fetch users. Please try again.');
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

  const fetchRoles = async () => {
    try {
      const response = await fetchData('roles');
      setRoles(response.data || response);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await fetchData('departments');
      setDepartments(response.data || response);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const fetchSubunitsByDepartment = async (departmentId) => {
    try {
      const response = await fetchData(`departments/${departmentId}/subunits`);
      setFilteredSubunits(response.data || response);
    } catch (error) {
      console.error("Error fetching subunits:", error);
      setFilteredSubunits([]);
    }
  };

  const fetchBranches = async (regionId) => {
    try {
      const response = await fetchData(`branches/by-region/${regionId}`);
      setBranches(response.data || response);
      setBranchLocations([]);
      setUserData(prev => ({ ...prev, branch_id: '', branch_location_id: '' }));
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  const fetchBranchLocations = async (branchId) => {
    try {
      const response = await fetchData(`branch-locations/by-branch/${branchId}`);
      setBranchLocations(response.data || response);
      setUserData(prev => ({ ...prev, branch_location_id: '' }));
    } catch (error) {
      console.error("Error fetching branch locations:", error);
    }
  };

  const openModal = (user = null) => {
    setErrorMessage('');
    setSuccessMessage('');
    
    if (user) {
      setSelectedUser(user);
      setUserData({
        region_id: user.region_id || '',
        branch_id: user.branch_id || '',
        branch_location_id: user.branch_location_id || '',
        employee_id: user.employee_id || '',
        position: user.position || '',
        date_joined: user.date_joined || '',
        role_id: user.role_id || '',
        department_id: user.department_id || '',
        subunit_id: user.subunit_id || '',
        is_active: user.is_active ?? true
      });
      
      if (user.region_id) {
        fetchBranches(user.region_id);
        if (user.branch_id) {
          fetchBranchLocations(user.branch_id);
        }
      }
      
      if (user.department_id) {
        fetchSubunitsByDepartment(user.department_id);
      }
    } else {
      setSelectedUser(null);
      setUserData({
        region_id: '',
        branch_id: '',
        branch_location_id: '',
        employee_id: '',
        position: '',
        date_joined: '',
        role_id: '',
        department_id: '',
        subunit_id: '',
        is_active: true
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    setUserData({
      region_id: '',
      branch_id: '',
      branch_location_id: '',
      employee_id: '',
      position: '',
      date_joined: '',
      role_id: '',
      department_id: '',
      subunit_id: '',
      is_active: true
    });
    setBranches([]);
    setBranchLocations([]);
    setFilteredSubunits([]);
    setErrorMessage('');
  };

  const handleRegionChange = (regionId) => {
    setUserData({ ...userData, region_id: regionId, branch_id: '', branch_location_id: '' });
    if (regionId) {
      fetchBranches(regionId);
    } else {
      setBranches([]);
      setBranchLocations([]);
    }
  };

  const handleBranchChange = (branchId) => {
    setUserData({ ...userData, branch_id: branchId, branch_location_id: '' });
    if (branchId) {
      fetchBranchLocations(branchId);
    } else {
      setBranchLocations([]);
    }
  };

  const handleDepartmentChange = (departmentId) => {
    setUserData({ ...userData, department_id: departmentId, subunit_id: '' });
  };

  const saveUserAssignment = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/users/${selectedUser.id}/assign-organization`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      setSuccessMessage('User organization assignment updated successfully!');
      await fetchUsers();
      setTimeout(() => {
        closeModal();
      }, 1000);
    } catch (error) {
      console.error("Error updating user assignment:", error);
      setErrorMessage(error.message || 'Failed to update user assignment');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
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

      setSuccessMessage(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
      await fetchUsers();
    } catch (error) {
      console.error("Error updating user status:", error);
      setErrorMessage(error.message || 'Failed to update user status');
    }
  };

  const getUserInitials = (user) => {
    return `${user.firstname?.charAt(0) || ''}${user.lastname?.charAt(0) || ''}`.toUpperCase();
  };

  // Filter users based on search term and status
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.position?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && user.is_active) ||
      (statusFilter === 'inactive' && !user.is_active);
    
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="card-title mb-0">User Management</h5>
                  <button className="btn btn-outline-primary" onClick={() => fetchUsers()}>
                    <i className="fas fa-sync-alt me-2"></i>Refresh
                  </button>
                </div>

                {/* Search and Filter Section */}
                <div className="row mb-4">
                  <div className="col-md-6">
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="fas fa-search"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search users by name, email, employee ID, or position..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <select
                      className="form-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active Only</option>
                      <option value="inactive">Inactive Only</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <div className="text-muted small">
                      Showing {filteredUsers.length} of {users.length} users
                    </div>
                  </div>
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
                        <th>User</th>
                        <th>Contact</th>
                        <th>Organization</th>
                        <th>Role & Department</th>
                        <th>Status</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                          <tr key={user.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div 
                                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                                  style={{ width: '40px', height: '40px', fontSize: '14px' }}
                                >
                                  {getUserInitials(user)}
                                </div>
                                <div>
                                  <div className="fw-semibold">
                                    {user.firstname} {user.lastname}
                                  </div>
                                  <div className="text-muted small">
                                    {user.email}
                                  </div>
                                  {user.employee_id && (
                                    <div className="text-muted small">
                                      ID: {user.employee_id}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                {user.phone && <div><i className="fas fa-phone me-1 text-muted"></i>{user.phone}</div>}
                                <div className="text-muted small text-capitalize">
                                  {user.user_type}
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                {user.region ? (
                                  <span className="badge bg-info mb-1">{user.region.name}</span>
                                ) : (
                                  <span className="badge bg-secondary mb-1">No Region</span>
                                )}
                                <div className="small">
                                  {user.branch?.name || 'No Branch'}
                                </div>
                                <div className="small text-muted">
                                  {user.branch_location?.location_name || 'No Location'}
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                {user.roles ? (
                                  <span className="badge bg-primary mb-1">{user.roles.name}</span>
                                ) : (
                                  <span className="badge bg-secondary mb-1">No Role</span>
                                )}
                                <div className="small">
                                  {user.department?.department_name || 'No Department'}
                                </div>
                                <div className="small text-muted">
                                  {user.subunit?.subunit_name || 'No Subunit'}
                                </div>
                              </div>
                            </td>
                            <td>
                              <span 
                                className={`badge ${user.is_active ? 'bg-success' : 'bg-danger'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => toggleUserStatus(user.id, user.is_active)}
                                title="Click to toggle status"
                              >
                                {user.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => openModal(user)}
                                title="Assign Organization"
                              >
                                <i className="fas fa-edit me-1"></i>Assign
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center py-4">
                            <div className="text-muted">
                              <i className="fas fa-inbox fa-2x mb-2"></i>
                              <p>No users found</p>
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
                    <div className="modal-dialog modal-xl">
                      <div className="modal-content">
                        <div className="modal-header">
                          <h5 className="modal-title">
                            Assign Organization to {selectedUser?.firstname} {selectedUser?.lastname}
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

                          <div className="row">
                            <div className="col-md-6">
                              <h6 className="border-bottom pb-2 mb-3">Geographical Assignment</h6>
                              
                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Region</label>
                                  <select
                                    className="form-select"
                                    value={userData.region_id}
                                    onChange={(e) => handleRegionChange(e.target.value)}
                                  >
                                    <option value="">Select Region</option>
                                    {regions.map(region => (
                                      <option key={region.id} value={region.id}>
                                        {region.name} ({region.code})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Branch</label>
                                  <select
                                    className="form-select"
                                    value={userData.branch_id}
                                    onChange={(e) => handleBranchChange(e.target.value)}
                                    disabled={!userData.region_id}
                                  >
                                    <option value="">Select Branch</option>
                                    {branches.map(branch => (
                                      <option key={branch.id} value={branch.id}>
                                        {branch.name} ({branch.code})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Branch Location</label>
                                  <select
                                    className="form-select"
                                    value={userData.branch_location_id}
                                    onChange={(e) => setUserData({...userData, branch_location_id: e.target.value})}
                                    disabled={!userData.branch_id}
                                  >
                                    <option value="">Select Location</option>
                                    {branchLocations.map(location => (
                                      <option key={location.id} value={location.id}>
                                        {location.location_name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row mb-3">
                                <div className="col-md-6">
                                  <label className="form-label">Employee ID</label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={userData.employee_id}
                                    onChange={(e) => setUserData({...userData, employee_id: e.target.value})}
                                  />
                                </div>
                                <div className="col-md-6">
                                  <label className="form-label">Position</label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={userData.position}
                                    onChange={(e) => setUserData({...userData, position: e.target.value})}
                                  />
                                </div>
                              </div>

                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Date Joined</label>
                                  <input
                                    type="date"
                                    className="form-control"
                                    value={userData.date_joined}
                                    onChange={(e) => setUserData({...userData, date_joined: e.target.value})}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="col-md-6">
                              <h6 className="border-bottom pb-2 mb-3">Organizational Assignment</h6>
                              
                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Role</label>
                                  <select
                                    className="form-select"
                                    value={userData.role_id}
                                    onChange={(e) => setUserData({...userData, role_id: e.target.value})}
                                  >
                                    <option value="">Select Role</option>
                                    {roles.map(role => (
                                      <option key={role.id} value={role.id}>
                                        {role.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Department</label>
                                  <select
                                    className="form-select"
                                    value={userData.department_id}
                                    onChange={(e) => handleDepartmentChange(e.target.value)}
                                  >
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (
                                      <option key={dept.id} value={dept.id}>
                                        {dept.department_name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row mb-3">
                                <div className="col-12">
                                  <label className="form-label">Subunit</label>
                                  <select
                                    className="form-select"
                                    value={userData.subunit_id}
                                    onChange={(e) => setUserData({...userData, subunit_id: e.target.value})}
                                    disabled={!userData.department_id}
                                  >
                                    <option value="">Select Subunit</option>
                                    {filteredSubunits.map(subunit => (
                                      <option key={subunit.id} value={subunit.id}>
                                        {subunit.subunit_name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row mt-4">
                                <div className="col-12">
                                  <div className="form-check form-switch">
                                    <input
                                      className="form-check-input"
                                      type="checkbox"
                                      checked={userData.is_active}
                                      onChange={(e) => setUserData({...userData, is_active: e.target.checked})}
                                    />
                                    <label className="form-check-label fw-semibold">
                                      Active User
                                    </label>
                                  </div>
                                  <div className="form-text">
                                    Toggle to activate or deactivate this user account
                                  </div>
                                </div>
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
                            onClick={saveUserAssignment}
                            disabled={isSaving}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Updating...
                              </>
                            ) : (
                              'Update Assignment'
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

export default UserManagement;