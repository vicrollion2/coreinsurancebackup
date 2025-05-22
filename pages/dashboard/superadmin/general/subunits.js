import React, { useState } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";

const Subunits = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [newSubunits, setNewSubunits] = useState([""]);
  const [subunitsData, setSubunitsData] = useState([
    { department: "HR", subunits: ["Recruitment", "Payroll"] },
    { department: "Engineering", subunits: ["Frontend", "Backend"] },
  ]);

  const handleEdit = (department) => {
    setIsEditing(true);
    setIsAdding(false);
    setSelectedDepartment(department);
    setNewSubunits(department.subunits);
  };

  const handleAdd = (department) => {
    setIsAdding(true);
    setIsEditing(false);
    setSelectedDepartment(department);
    setNewSubunits([""]);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const updatedData = subunitsData.map((data) =>
      data.department === selectedDepartment.department
        ? { ...data, subunits: newSubunits }
        : data
    );
    setSubunitsData(updatedData);
    resetForm();
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    const updatedData = subunitsData.map((data) =>
      data.department === selectedDepartment.department
        ? { ...data, subunits: [...data.subunits, ...newSubunits] }
        : data
    );
    setSubunitsData(updatedData);
    resetForm();
  };

  const resetForm = () => {
    setIsEditing(false);
    setIsAdding(false);
    setSelectedDepartment(null);
    setNewSubunits([""]);
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          {/* Navigation */}
          <SidebarNavigation />
          {/* Main Content */}
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                {/* Subunits Table */}
                {!isEditing && !isAdding && (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Subunits</h5>
                    </div>

                    <div className="table-responsive border rounded-4">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Department</th>
                            <th>Number of Subunits</th>
                            <th>Subunits</th>
                            <th className="text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subunitsData.length > 0 ? (
                            subunitsData.map((data, index) => (
                              <tr key={index}>
                                <td>{data.department}</td>
                                <td>{data.subunits.length}</td>
                                <td>{data.subunits.join(", ")}</td>
                                <td className="text-center">
                                  <button
                                    className="btn btn-sm btn-outline-primary mr-2"
                                    onClick={() => handleEdit(data)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-success"
                                    onClick={() => handleAdd(data)}
                                  >
                                    Add
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="4" className="text-center">
                                No record found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {/* Edit Subunits Form */}
                {isEditing && (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Edit Subunits</h5>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={resetForm}
                      >
                        Back to List
                      </button>
                    </div>

                    <form onSubmit={handleSaveEdit}>
                      <div className="form-group">
                        <label htmlFor="department">Department</label>
                        <input
                          type="text"
                          className="form-control"
                          id="department"
                          value={selectedDepartment.department}
                          readOnly
                        />
                      </div>

                      <h6 className="section-title mb-6">Subunits</h6>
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

                      <div className="text-right">
                        <button type="submit" className="btn btn-primary">
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {/* Add Subunits Form */}
                {isAdding && (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Add Subunits</h5>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={resetForm}
                      >
                        Back to List
                      </button>
                    </div>

                    <form onSubmit={handleSaveAdd}>
                      <div className="form-group">
                        <label htmlFor="department">Department</label>
                        <input
                          type="text"
                          className="form-control"
                          id="department"
                          value={selectedDepartment.department}
                          readOnly
                        />
                      </div>

                      <h6 className="section-title mb-6">Subunits</h6>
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

                      <div className="text-right">
                        <button type="submit" className="btn btn-primary">
                          Add Subunits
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

export default Subunits;
