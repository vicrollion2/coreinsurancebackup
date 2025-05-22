import React, { useState } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";

const Regions = () => {
  const [regions, setRegions] = useState([
    { id: 1, name: "Northwest", states: ["Kano", "Kaduna"] },
    { id: 2, name: "Southwest", states: ["Lagos", "Oyo"] },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [newRegion, setNewRegion] = useState("");
  const [newState, setNewState] = useState("");
  const [states, setStates] = useState([]);

  const openModal = (region) => {
    setSelectedRegion(region);
    setStates(region?.states || []);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRegion(null);
    setNewRegion("");
    setStates([]);
  };

  const saveRegion = () => {
    if (selectedRegion) {
      // Update existing region
      setRegions((prev) =>
        prev.map((r) =>
          r.id === selectedRegion.id ? { ...r, states } : r
        )
      );
    } else {
      // Add new region
      setRegions((prev) => [
        ...prev,
        { id: Date.now(), name: newRegion, states },
      ]);
    }
    closeModal();
  };

  const addState = () => {
    if (newState && !states.includes(newState)) {
      setStates((prev) => [...prev, newState]);
      setNewState("");
    }
  };

  const removeState = (state) => {
    setStates((prev) => prev.filter((s) => s !== state));
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
      <div className="row gx-6">

      <SidebarNavigation />
      <div className="col-12 col-lg-8">
        <h4 className="mb-4">Regions Management</h4>
        <div className="card">
          <div className="card-body">
            <button
              className="btn btn-primary mb-3"
              onClick={() => openModal(null)}
            >
              Add Region
            </button>
            <table className="table">
              <thead>
                <tr>
                  <th>Region</th>
                  <th>States</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {regions.map((region) => (
                  <tr key={region.id}>
                    <td>{region.name}</td>
                    <td>{region.states.join(", ") || "None"}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openModal(region)}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    {selectedRegion ? `Edit Region: ${selectedRegion.name}` : "Add New Region"}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModal}
                  ></button>
                </div>
                <div className="modal-body">
                  {!selectedRegion && (
                    <input
                      type="text"
                      className="form-control mb-3"
                      placeholder="Region Name"
                      value={newRegion}
                      onChange={(e) => setNewRegion(e.target.value)}
                    />
                  )}
                  <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Add State"
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                  />
                  <button
                    className="btn btn-sm btn-success mb-3"
                    onClick={addState}
                  >
                    Add State
                  </button>
                  <ul className="list-group">
                    {states.map((state, index) => (
                      <li
                        key={index}
                        className="list-group-item d-flex justify-content-between align-items-center"
                      >
                        {state}
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeState(state)}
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
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={saveRegion}
                  >
                    Save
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

export default Regions;
