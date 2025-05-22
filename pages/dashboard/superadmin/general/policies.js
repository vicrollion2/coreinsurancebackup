import React, { useState } from "react";
import DashboardLayout from "@components/layout";
import SidebarNavigation from "@components/settings/navigation";

const InsuranceManagement = () => {
  const [insurances, setInsurances] = useState([
    {
      id: 1,
      name: "Health Insurance",
      covers: [],
    },
  ]);

  const [showInsuranceModal, setShowInsuranceModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [modalType, setModalType] = useState("add"); // "add" or "edit"
  const [selectedInsurance, setSelectedInsurance] = useState(null);
  const [selectedCover, setSelectedCover] = useState(null);

  const [newInsurance, setNewInsurance] = useState({ name: "", covers: [] });
  const [newCover, setNewCover] = useState({ name: "" });
  const [newClass, setNewClass] = useState({
    name: "",
    type: "",
    tppdLimit: "",
    premium: "",
  });

  const openInsuranceModal = (type, insurance = null) => {
    setModalType(type);
    if (type === "edit") {
      setSelectedInsurance(insurance);
      setNewInsurance(insurance);
    } else {
      setNewInsurance({ name: "", covers: [] });
    }
    setShowInsuranceModal(true);
  };

  const openClassModal = (cover) => {
    setSelectedCover(cover);
    const parentInsurance = insurances.find((insurance) =>
      insurance.covers.some((c) => c.id === cover.id)
    );
    setSelectedInsurance(parentInsurance);
    setNewClass({ name: "", type: "", tppdLimit: "", premium: "" });
    setShowClassModal(true);
  };
  
  const closeModals = () => {
    setShowInsuranceModal(false);
    setShowClassModal(false);
    setSelectedInsurance(null);
    setSelectedCover(null);
  };

  const saveInsurance = () => {
    if (modalType === "add") {
      setInsurances((prev) => [
        ...prev,
        { id: Date.now(), ...newInsurance },
      ]);
    } else {
      setInsurances((prev) =>
        prev.map((ins) =>
          ins.id === selectedInsurance.id ? newInsurance : ins
        )
      );
    }
    closeModals();
  };

  const addCover = () => {
    setNewInsurance((prev) => ({
      ...prev,
      covers: [...prev.covers, { id: Date.now(), ...newCover, classes: [] }],
    }));
    setNewCover({ name: "" });
  };

  const removeCover = (coverId) => {
    if (!selectedInsurance) {
      console.error("Selected insurance is not set.");
      return;
    }
  
    setInsurances((prev) =>
      prev.map((insurance) => {
        if (insurance.id === selectedInsurance.id) {
          const updatedCovers = insurance.covers.filter(
            (cover) => cover.id !== coverId
          );
          return { ...insurance, covers: updatedCovers };
        }
        return insurance;
      })
    );
    setSelectedCover(null); // Reset the selected cover
  };
  

  const saveClass = () => {
    if (!selectedInsurance || !selectedCover) {
      console.error("Selected insurance or cover is not set.");
      return;
    }
  
    setInsurances((prev) =>
      prev.map((insurance) => {
        if (insurance.id === selectedInsurance.id) {
          const updatedCovers = insurance.covers.map((cover) => {
            if (cover.id === selectedCover.id) {
              return {
                ...cover,
                classes: [
                  ...cover.classes,
                  {
                    id: Date.now(),
                    name: newClass.name,
                    type: newClass.type,
                    tppdLimit: +newClass.tppdLimit,
                    premium: +newClass.premium,
                  },
                ],
              };
            }
            return cover;
          });
          return { ...insurance, covers: updatedCovers };
        }
        return insurance;
      })
    );
    closeModals();
  };
  
  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
      <div className="row gx-6">
          {/* Navigation */}
          <SidebarNavigation />
          {/* Main Content */}
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
        <h4 className="mb-4">Insurance Management</h4>
        <button
          className="btn btn-primary mb-3"
          onClick={() => openInsuranceModal("add")}
        >
          Add Insurance
        </button>
        <table className="table">
          <thead>
            <tr>
              <th>Insurance</th>
              <th>Covers</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {insurances.map((insurance) => (
              <tr key={insurance.id}>
                <td>{insurance.name}</td>
                <td>
                  {insurance.covers.map((cover) => (
                    <div key={cover.id}>
                      <strong>{cover.name}</strong>
                      <ul>
                        {cover.classes.map((cls) => (
                          <li key={cls.id}>
                            {cls.name} ({cls.type}) - TPPD Limit: {cls.tppdLimit} - Premium: {cls.premium}
                          </li>
                        ))}
                      </ul>
                      <button
                        className="btn btn-sm btn-outline-secondary me-2"
                        onClick={() => openClassModal(cover)}
                      >
                        Add Class
                      </button>
                      <button
  className="btn btn-sm btn-outline-danger"
  onClick={() => removeCover(cover.id)}
>
  Remove Cover
</button>
                    </div>
                  ))}
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => openInsuranceModal("edit", insurance)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Insurance Modal */}
        {showInsuranceModal && (
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    {modalType === "add" ? "Add Insurance" : `Edit Insurance`}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModals}
                  ></button>
                </div>
                <div className="modal-body">
                  <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Insurance Name"
                    value={newInsurance.name}
                    onChange={(e) =>
                      setNewInsurance({ ...newInsurance, name: e.target.value })
                    }
                  />

                  <h6>Covers</h6>
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Cover Name"
                    value={newCover.name}
                    onChange={(e) =>
                      setNewCover({ ...newCover, name: e.target.value })
                    }
                  />
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={addCover}
                  >
                    Add Cover
                  </button>
                  <ul className="list-group mt-3">
                    {newInsurance.covers.map((cover) => (
                      <li key={cover.id} className="list-group-item d-flex justify-content-between align-items-center">
                        {cover.name}
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeCover(cover.id)}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={closeModals}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={saveInsurance}
                  >
                    Save Insurance
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Class Modal */}
        {showClassModal && (
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    Add Class for {selectedCover?.name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModals}
                  ></button>
                </div>
                <div className="modal-body">
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Class Name"
                    value={newClass.name}
                    onChange={(e) =>
                      setNewClass({ ...newClass, name: e.target.value })
                    }
                  />
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Type"
                    value={newClass.type}
                    onChange={(e) =>
                      setNewClass({ ...newClass, type: e.target.value })
                    }
                  />
                  <input
                    type="number"
                    className="form-control mb-2"
                    placeholder="TPPD Limit"
                    value={newClass.tppdLimit}
                    onChange={(e) =>
                      setNewClass({ ...newClass, tppdLimit: e.target.value })
                    }
                  />
                  <input
                    type="number"
                    className="form-control mb-2"
                    placeholder="Premium"
                    value={newClass.premium}
                    onChange={(e) =>
                      setNewClass({ ...newClass, premium: e.target.value })
                    }
                  />
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={closeModals}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={saveClass}
                  >
                    Save Class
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

export default InsuranceManagement;
