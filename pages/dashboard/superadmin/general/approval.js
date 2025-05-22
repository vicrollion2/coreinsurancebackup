
import React, { useState } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";

const Approval = () => {
  // Sample data
  const [policies] = useState([
    "Employers Liability",
    "Fidelity Guarantee",
    "General Third Party Liability",
    "GPA Policy",
    "Money",
    "NuelKafor Nig Ltd",
    "Pl Policy",
    "Indemnity Policy",
    "Rensource Distributed",
    "Saturn Mining",
    "Private Motor",
    "Buglary",
  ]);

  const [departments] = useState([
    "Finance",
    "Customer Service",
    "Marketers",
    "Agents",
    "Brokers",
  ]);

  const [staff] = useState([
    { id: 1, name: "ED Tech", role: "Tech" },
    { id: 2, name: "ED Finance", role: "Finance" },
    { id: 3, name: "Head of Marketers", role: "Marketers" },
    { id: 4, name: "Head of Finance", role: "Finance" },
    { id: 5, name: "Head of Customer Service", role: "Customer Service" },
    { id: 6, name: "MD", role: "Management" },
    { id: 7, name: "Head of Brokers", role: "Brokers" },
    { id: 8, name: "Head of Agents", role: "Agents" },
    { id: 9, name: "Head of Tech", role: "Tech" },
  ]);

  const [approvers, setApprovers] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [selectedApprovers, setSelectedApprovers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const openModal = (entityType, entityName) => {
    const key = `${entityType}-${entityName}`;
    setSelectedEntity({ entityType, entityName });
    setSelectedApprovers(approvers[key] || []);
    setShowModal(true);
  };

  const saveApprovers = () => {
    const key = `${selectedEntity.entityType}-${selectedEntity.entityName}`;
    setApprovers((prev) => ({
      ...prev,
      [key]: selectedApprovers,
    }));
    setShowModal(false);
  };

  const addApprover = (staff) => {
    if (!selectedApprovers.some((s) => s.id === staff.id)) {
      setSelectedApprovers([...selectedApprovers, staff]);
    }
  };

  const removeApprover = (staffId) => {
    setSelectedApprovers(selectedApprovers.filter((s) => s.id !== staffId));
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          <div className="col-12 col-lg-8">
            {/* Policies Table */}
            <div className="card mb-6">
              <div className="card-body">
                <h5 className="card-title">Policies</h5>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Policy</th>
                      <th>Approvers</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policies.map((policy, index) => (
                      <tr key={index}>
                        <td>{policy}</td>
                        <td>
                          {(approvers[`policy-${policy}`] || [])
                            .map((s) => s.name)
                            .join(", ") || "None"}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => openModal("policy", policy)}
                          >
                            Manage Approvers
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Departments Table */}
            <div className="card mb-6">
              <div className="card-body">
                <h5 className="card-title">Departments</h5>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Approvers</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((department, index) => (
                      <tr key={index}>
                        <td>{department}</td>
                        <td>
                          {(approvers[`department-${department}`] || [])
                            .map((s) => s.name)
                            .join(", ") || "None"}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => openModal("department", department)}
                          >
                            Manage Approvers
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Manage Approvers Modal */}
            {showModal && (
              <div className="modal show d-block" tabIndex="-1">
                <div className="modal-dialog">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">
                        Manage Approvers for {selectedEntity?.entityName}
                      </h5>
                      <button
                        type="button"
                        className="btn-close"
                        onClick={() => setShowModal(false)}
                      ></button>
                    </div>
                    <div className="modal-body">
                      <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Search staff by role or name"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      <div className="list-group mb-3">
                        {staff
                          .filter(
                            (s) =>
                              s.name
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase()) ||
                              s.role
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase())
                          )
                          .map((s) => (
                            <button
                              key={s.id}
                              className="list-group-item list-group-item-action"
                              onClick={() => addApprover(s)}
                            >
                              {s.name} - {s.role}
                            </button>
                          ))}
                      </div>
                      <h6>Selected Approvers:</h6>
                      <ul className="list-group">
                        {selectedApprovers.map((s) => (
                          <li
                            key={s.id}
                            className="list-group-item d-flex justify-content-between align-items-center"
                          >
                            {s.name} - {s.role}
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => removeApprover(s.id)}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="modal-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowModal(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={saveApprovers}
                      >
                        Save Approvers
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Approval;
