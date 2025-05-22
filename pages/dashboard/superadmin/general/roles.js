import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [newRoleName, setNewRoleName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);  // State to track processing
  const [errorMessage, setErrorMessage] = useState('');  // State to store error message
  const [editingRole, setEditingRole] = useState(null); // State to handle editing of a role

  // Fetch roles and their permissions on component mount
  useEffect(() => {
    const fetchRolesAndPermissions = async () => {
      try {
        // Fetch roles
        const rolesResponse = await fetchData('roles');
        const rolesData = await rolesResponse;
        setRoles(rolesData);

        // Fetch permissions by category
        const permissionsResponse = await fetchData('permissions-by-category');
        const permissionsData = await permissionsResponse;
        setPermissions(permissionsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchRolesAndPermissions();
  }, []);

  const handleCreateRole = async () => {
    try {
      // Clear any previous error message
      setErrorMessage('');
      setIsProcessing(true);  // Set processing to true when creating a role
  
      // Get the token from local storage (or wherever you're storing it)
      const token = localStorage.getItem('token'); // Adjust as per your setup
      console.log(token);
  
      // Convert permissions to integers
      const roleData = {
        name: newRoleName,
        permissions: Object.keys(selectedPermissions)
          .filter((key) => selectedPermissions[key])
          .map((key) => parseInt(key)), // Ensure permissions are integers
      };
  
      // Log the data to verify it's correct
      console.log("Sending role data:", roleData);
      console.log("Permissions array:", roleData.permissions);
  
      // Post new role using axios directly with token in headers
      const response = await axios.post(`${API_BASE_URL}/roles`, roleData, {
        headers: {
          'Content-Type': 'application/json', // Ensure the correct content type
          'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
        },
      });
  
      // Check the response
      console.log('Response:', response.data);
  
      // Fetch the updated roles list after creating the new role
      const rolesResponse = await fetchData('roles');
      setRoles(rolesResponse);
  
      // Close modal and reset form state
      setShowModal(false);
      setNewRoleName('');
      setSelectedPermissions({});
      setIsProcessing(false);  // Set processing to false after completing the process
    } catch (error) {
      console.error('Error creating role:', error);
  
      // Stop default Next.js error handling
      if (error.response) {
        // Check if it's a validation error (422 status)
        if (error.response.status === 422) {
          // Extract the error message from the server's response
          const serverErrors = error.response.data.errors || {};
          const errorMessage = Object.values(serverErrors).join(' ') || 'An unknown error occurred.';
          
          setErrorMessage(errorMessage);  // Set error message to be shown in modal
        } else {
          // Other errors, handle accordingly
          setErrorMessage('An unexpected error occurred. Please try again.');
        }
      } else {
        // In case no response is available (network error, etc.)
        setErrorMessage('Network error. Please check your internet connection.');
      }
      
      setIsProcessing(false);  // Set processing to false in case of error
    }
  };

  const handleEditRole = async (roleId) => {
    // Fetch the role and its permissions
    try {
      // Since roles are already loaded in state, find the role
      const roleData = roles.find(role => role.id === roleId);
      if (roleData) {
        setEditingRole(roleData);
        setNewRoleName(roleData.name);
  
        // Set selected permissions from the role's permissions
        const permissionsMap = {};
        roleData.permissions.forEach(permission => {
          permissionsMap[permission.id] = true;
        });
        setSelectedPermissions(permissionsMap); // Pre-select permissions
      }
      
      setShowModal(true); // Show the modal for editing
    } catch (error) {
      console.error('Error fetching role details for editing:', error);
    }
  };
  

  const handleUpdateRole = async () => {
    try {
      // Clear any previous error message
      setErrorMessage('');
      setIsProcessing(true);
  
      const token = localStorage.getItem('token');
  
      // Prepare data for updating the role
      const roleData = {
        name: newRoleName,
        permissions: Object.keys(selectedPermissions)
          .filter((key) => selectedPermissions[key])
          .map((key) => parseInt(key)),
      };
  
      // Send the update request
      const response = await axios.put(`${API_BASE_URL}/roles/${editingRole.id}`, roleData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
  
      // Log the response and update the roles list
      console.log('Updated role:', response.data);
      const rolesResponse = await fetchData('roles');
      setRoles(rolesResponse);
  
      // Close modal and reset form state
      setShowModal(false);
      setEditingRole(null);
      setNewRoleName('');
      setSelectedPermissions({});
      setIsProcessing(false);
    } catch (error) {
      console.error('Error updating role:', error);
  
      if (error.response) {
        if (error.response.status === 422) {
          const serverErrors = error.response.data.errors || {};
          const errorMessage = Object.values(serverErrors).join(' ') || 'An unknown error occurred.';
          setErrorMessage(errorMessage);
        } else {
          setErrorMessage('An unexpected error occurred. Please try again.');
        }
      } else {
        setErrorMessage('Network error. Please check your internet connection.');
      }

      setIsProcessing(false);
    }
  };

  const handleDeleteRole = async (roleId) => {
    try {
      await deleteData(`roles/${roleId}`);
      setRoles(roles.filter(role => role.id !== roleId));
    } catch (error) {
      console.error('Error deleting role:', error);
    }
  };

  const handleSelectPermission = (category, permissionId) => {
    setSelectedPermissions(prevState => ({
      ...prevState,
      [permissionId]: !prevState[permissionId], // Toggle the permission ID
    }));
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                <h5 className="card-title">Roles and Permissions</h5>

                {/* Create Role Button */}
                <button
                  className="btn btn-primary mb-4"
                  onClick={() => setShowModal(true)}
                >
                  Create Role
                </button>

                {/* Display roles in a styled table */}
                <table className="table table-striped table-bordered">
                  <thead className="thead-dark">
                    <tr>
                      <th>Role Name</th>
                      <th>Permissions</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roles.length > 0 ? (
                      roles.map((role) => (
                        <tr key={role.id}>
                          <td>{role.name}</td>
                          <td style={{ color: 'black' }}>
                            {role.permissions.length > 0 ? (
                              role.permissions.map((permission) => (
                                <span key={permission.id} className="badge badge-info mr-2" style={{ color: 'grey' }}>
                                  {permission.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted">No permissions</span>
                            )}
                          </td>
                          <td>
                            {/* Edit and Delete buttons */}
                            <button 
                              className="btn btn-warning mr-2"
                              onClick={() => handleEditRole(role.id)}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-danger"
                              onClick={() => handleDeleteRole(role.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="text-center">Loading roles...</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create/Edit Role Modal */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block' }} aria-hidden="true">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingRole ? 'Edit Role' : 'Create New Role'}</h5>
                <button type="button" className="close" onClick={() => setShowModal(false)}>
                  <span>&times;</span>
                </button>
              </div>
              <div className="modal-body">
                {/* Input for Role Name */}
                <div className="mb-3">
                  <label htmlFor="roleName" className="form-label">Role Name</label>
                  <input
                    type="text"
                    id="roleName"
                    className="form-control"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    placeholder="Enter role name"
                  />
                </div>

                {/* Permissions by Category */}
                {Object.keys(permissions).map((category) => (
                  <div key={category}>
                    <h6>{category}</h6>
                    <div className="row">
                      {permissions[category].map((permission) => (
                        <div key={permission.id} className="col-md-4 mb-2">
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id={`permission-${permission.id}`}
                              checked={selectedPermissions[permission.id] || false}
                              onChange={() => handleSelectPermission(category, permission.id)}
                            />
                            <label className="form-check-label" htmlFor={`permission-${permission.id}`}>
                              {permission.name}
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={editingRole ? handleUpdateRole : handleCreateRole}
                  disabled={isProcessing}  // Disable the button while processing
                >
                  {isProcessing ? 'Processing...' : editingRole ? 'Update Role' : 'Create Role'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Roles;
