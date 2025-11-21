import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const Departments = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [departmentData, setDepartmentData] = useState({
    departmentName: '',
    description: '',
    subunits: [],
  });
  const [subunitDialogOpen, setSubunitDialogOpen] = useState(false);
  const [newSubunits, setNewSubunits] = useState([""]);
  const [departments, setDepartments] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await fetchData('departments');
      console.log("Fetched departments:", response);
      setDepartments(response);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const handleToggleCreateDepartment = () => {
    setIsCreating((prev) => !prev);
    setIsEditing(false);
    setEditingDepartmentId(null);
    setDepartmentData({
      departmentName: '',
      description: '',
      subunits: [],
    });
  };

  const handleEditDepartment = (department) => {
    setIsEditing(true);
    setIsCreating(false);
    setEditingDepartmentId(department.id);
    setDepartmentData({
      departmentName: department.department_name,
      description: department.description,
      subunits: department.subunits.map(sub => sub.subunit_name),
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingDepartmentId(null);
    setDepartmentData({
      departmentName: '',
      description: '',
      subunits: [],
    });
  };

  const handleAddSubunitDialog = () => {
    setSubunitDialogOpen(true);
    setNewSubunits([""]);
  };

  const handleCloseSubunitDialog = () => {
    setSubunitDialogOpen(false);
  };

  const handleAddSubunit = () => {
    const validSubunits = newSubunits.filter(subunit => subunit.trim() !== '');
    if (validSubunits.length > 0) {
      setDepartmentData({
        ...departmentData,
        subunits: [...departmentData.subunits, ...validSubunits],
      });
    }
    setSubunitDialogOpen(false);
    setNewSubunits([""]);
  };

  const handleRemoveSubunit = (index) => {
    const updatedSubunits = [...departmentData.subunits];
    updatedSubunits.splice(index, 1);
    setDepartmentData({
      ...departmentData,
      subunits: updatedSubunits,
    });
  };

  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      if (isEditing) {
        // Update existing department
        await axios.put(`${API_BASE_URL}/departments/${editingDepartmentId}`, {
          department_name: departmentData.departmentName,
          description: departmentData.description,
          subunits: departmentData.subunits,
        });
      } else {
        // Create new department
        await axios.post(`${API_BASE_URL}/departments`, {
          department_name: departmentData.departmentName,
          description: departmentData.description,
          subunits: departmentData.subunits,
        });
      }
      
      await fetchDepartments();
      setIsCreating(false);
      setIsEditing(false);
      setEditingDepartmentId(null);
      setDepartmentData({
        departmentName: '',
        description: '',
        subunits: [],
      });
    } catch (error) {
      console.error("Error saving department:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDepartment = async (departmentId) => {
    if (!window.confirm('Are you sure you want to delete this department?')) {
      return;
    }
    
    setIsDeleting(true);
    try {
      await axios.delete(`${API_BASE_URL}/departments/${departmentId}`);
      await fetchDepartments();
    } catch (error) {
      console.error("Error deleting department:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddNewSubunitField = () => {
    setNewSubunits([...newSubunits, ""]);
  };

  const handleRemoveNewSubunitField = (index) => {
    const updatedSubunits = [...newSubunits];
    updatedSubunits.splice(index, 1);
    setNewSubunits(updatedSubunits);
  };

  const handleNewSubunitChange = (index, value) => {
    const updatedSubunits = [...newSubunits];
    updatedSubunits[index] = value;
    setNewSubunits(updatedSubunits);
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                {!isCreating && !isEditing && (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Departments</h5>
                      <button className="btn btn-primary" onClick={handleToggleCreateDepartment}>
                        Add Department
                      </button>
                    </div>
                    <div className="table-responsive border rounded-4">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Department Name</th>
                            <th>Description</th>
                            <th>Number of Subunits</th>
                            <th>Subunit Names</th>
                            <th>Users in Department</th>
                            <th className="text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {departments.length > 0 ? (
                            departments.map((department) => (
                              <tr key={department.id}>
                                <td>{department.department_name}</td>
                                <td>{department.description}</td>
                                <td>{department.subunits.length}</td>
                                <td>
                                  {department.subunits.length > 0 ? (
                                    department.subunits.map(sub => (
                                      <div key={sub.id}>{sub.subunit_name}</div>
                                    ))
                                  ) : (
                                    "No Subunits"
                                  )}
                                </td>
                                <td>{department.users.length}</td>
                                <td className="text-center">
                                  <button 
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={() => handleEditDepartment(department)}
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteDepartment(department.id)}
                                    disabled={isDeleting}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="6" className="text-center">No record found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
                
                {(isCreating || isEditing) && (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">
                        {isEditing ? 'Edit Department' : 'Create Department'}
                      </h5>
                      <button className="btn btn-outline-secondary" onClick={isEditing ? handleCancelEdit : handleToggleCreateDepartment}>
                        {isEditing ? 'Cancel Edit' : 'View Departments'}
                      </button>
                    </div>
                    <form onSubmit={handleSaveDepartment} className="create-department-form">
                      <h6 className="section-title mb-3">Department Information</h6>
                      <div className="row mb-3">
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="departmentName">Department Name</label>
                            <input
                              type="text"
                              className="form-control"
                              id="departmentName"
                              value={departmentData.departmentName}
                              onChange={(e) => setDepartmentData({ ...departmentData, departmentName: e.target.value })}
                              required
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                              className="form-control"
                              id="description"
                              rows="3"
                              value={departmentData.description}
                              onChange={(e) => setDepartmentData({ ...departmentData, description: e.target.value })}
                              required
                            />
                          </div>
                        </div>
                      </div>
                      
                      <h6 className="section-title mb-3">Subunits</h6>
                      <div className="row mb-3">
                        <div className="col-md-12">
                          <button 
                            type="button" 
                            className="btn btn-outline-primary mb-3"
                            onClick={handleAddSubunitDialog}
                          >
                            Add Subunits
                          </button>
                          
                          {departmentData.subunits.length > 0 && (
                            <div className="mt-3">
                              <h6>Current Subunits:</h6>
                              <div className="list-group">
                                {departmentData.subunits.map((subunit, index) => (
                                  <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                                    {subunit}
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => handleRemoveSubunit(index)}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="row">
                        <div className="col-md-12 text-end">
                          <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={isSaving}
                            style={{ opacity: isSaving ? 0.6 : 1 }}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Saving...
                              </>
                            ) : (
                              isEditing ? 'Update Department' : 'Save Department'
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  </>
                )}

                {/* Subunit Dialog */}
                {subunitDialogOpen && (
                  <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                      <div className="modal-content">
                        <div className="modal-header">
                          <h5 className="modal-title">Add Subunits</h5>
                          <button
                            type="button"
                            className="btn-close"
                            onClick={handleCloseSubunitDialog}
                            aria-label="Close"
                          />
                        </div>
                        <div className="modal-body">
                          {newSubunits.map((subunit, index) => (
                            <div key={index} className="row mb-2">
                              <div className="col-8">
                                <input
                                  type="text"
                                  className="form-control"
                                  value={subunit}
                                  onChange={(e) => handleNewSubunitChange(index, e.target.value)}
                                  placeholder={`Subunit ${index + 1}`}
                                />
                              </div>
                              <div className="col-4">
                                {newSubunits.length > 1 && (
                                  <button
                                    type="button"
                                    className="btn btn-outline-danger me-2"
                                    onClick={() => handleRemoveNewSubunitField(index)}
                                  >
                                    Remove
                                  </button>
                                )}
                                {index === newSubunits.length - 1 && (
                                  <button
                                    type="button"
                                    className="btn btn-outline-success"
                                    onClick={handleAddNewSubunitField}
                                  >
                                    Add More
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="modal-footer">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleCloseSubunitDialog}
                          >
                            Close
                          </button>
                          <button 
                            type="button" 
                            className="btn btn-primary" 
                            onClick={handleAddSubunit}
                          >
                            Save Subunits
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

export default Departments;