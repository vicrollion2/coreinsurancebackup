import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const Departments = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [departmentData, setDepartmentData] = useState({
    departmentName: '',
    description: '',
    subunits: [],
  });
  const [subunitDialogOpen, setSubunitDialogOpen] = useState(false);
  const [newSubunits, setNewSubunits] = useState([""]);
  const [departments, setDepartments] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await fetchData('departments');
      console.log("Fetched departments:", response); // Debugging
      setDepartments(response);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const handleToggleCreateDepartment = () => {
    setIsCreating((prev) => !prev);
  };

  const handleAddSubunitDialog = () => {
    setSubunitDialogOpen(true);
  };

  const handleCloseSubunitDialog = () => {
    setSubunitDialogOpen(false);
  };

  const handleAddSubunit = () => {
    setDepartmentData({
      ...departmentData,
      subunits: [...departmentData.subunits, ...newSubunits],
    });
    setSubunitDialogOpen(false);
    setNewSubunits([""]);
  };

  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    setIsSaving(true); // Set loading state
    try {
      const response = await axios.post(`${API_BASE_URL}/departments`, {
        department_name: departmentData.departmentName,
        description: departmentData.description,
        subunits: departmentData.subunits,
      });
      setDepartments([...departments, response.data]);
      setIsCreating(false);
      setDepartmentData({
        departmentName: '',
        description: '',
        subunits: [],
      });
    } catch (error) {
      console.error("Error saving department:", error);
    }
  finally {
    setIsSaving(false); // Remove loading state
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
                {!isCreating && (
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
                            departments.map((department, index) => (
                              <tr key={index}>
                                <td>{department.department_name}</td>
                                <td>{department.description}</td>
                                <td>{department.subunits.length}</td>
                                <td>{Array.isArray(department.subunits) && department.subunits.length > 0
            ? department.subunits.map(sub => <div key={sub.id}>{sub.subunit_name}</div>)
            : "No Subunits"}</td>
                                <td>{department.users.length}</td>
                                <td className="actions-btns">
                                  <button className="btn btn-sm btn-outline-primary">Edit</button>
                                  <button className="btn btn-sm btn-outline-danger ml-2">Delete</button>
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
                {isCreating && (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Create Department</h5>
                      <button className="btn btn-outline-secondary" onClick={handleToggleCreateDepartment}>
                        View Departments
                      </button>
                    </div>
                    <form onSubmit={handleSaveDepartment} className="create-department-form">
                      <h6 className="section-title mb-6">Department Information</h6>
                      <div className="form-row mb-6">
                        <div className="form-group col-md-6">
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
                        <div className="form-group col-md-6 mt-6">
                          <label htmlFor="description">Description</label>
                          <textarea
                            className="form-control"
                            id="description"
                            value={departmentData.description}
                            onChange={(e) => setDepartmentData({ ...departmentData, description: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                      <h6 className="section-title mb-6">Subunits</h6>
                      <div className="form-row mb-6">
                        <div className="col-md-12">
                          <button type="button" className="btn btn-outline-primary" onClick={handleAddSubunitDialog}>
                            Add Subunits
                          </button>
                        </div>
                      </div>
                      <div className="form-row mb-6">
                        {departmentData.subunits.length > 0 && (
                          <div className="col-md-12">
                            <h6>Added Subunits:</h6>
                            <ul>
                              {departmentData.subunits.map((subunit, index) => (
                                <li key={index}>{subunit}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <div className="form-row mb-6">
  <div className="col-md-12 text-right">
    <button 
      type="submit" 
      className="btn btn-primary" 
      onClick={handleSaveDepartment} 
      disabled={isSaving} 
      style={{ opacity: isSaving ? 0.6 : 1 }} // Dim the button when saving
    >
      {isSaving ? (
        <>
          <span className="spinner-border spinner-border-sm mr-2"></span>
          Saving...
        </>
      ) : (
        "Save Department"
      )}
    </button>
  </div>
</div>

                    </form>
                  </>
                )}


                {/* Subunit Dialog */}
                {subunitDialogOpen && (
                  <div className="modal show" style={{ display: 'block' }} tabIndex="-1" aria-hidden="true">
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
                          <div className="form-group">
                            {newSubunits.map((subunit, index) => (
                              <div key={index} className="row mb-3">
                                <div className="col-md-8">
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={subunit}
                                    onChange={(e) => {
                                      const updatedSubunits = [...newSubunits];
                                      updatedSubunits[index] = e.target.value;
                                      setNewSubunits(updatedSubunits);
                                    }}
                                    placeholder={`Subunit ${index + 1}`}
                                  />
                                </div>
                                <div className="col-md-4">
                                  {index === newSubunits.length - 1 && (
                                    <button
                                      type="button"
                                      className="btn btn-outline-success"
                                      onClick={() => setNewSubunits([...newSubunits, ""])}
                                    >
                                      Add Another
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="modal-footer">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleCloseSubunitDialog}
                          >
                            Close
                          </button>
                          <button type="button" className="btn btn-primary" onClick={handleAddSubunit}>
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
