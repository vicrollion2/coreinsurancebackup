import React, { useEffect } from "react";

const EditUserModal = ({ isOpen, toggle, customer }) => {
  useEffect(() => {
    if (isOpen) {
      const modalElement = document.getElementById("editUser");
      const modal = new window.bootstrap.Modal(modalElement);
      modal.show();
    }
  }, [isOpen]);

  return (
    <div
      className={`modal fade ${isOpen ? "show" : ""}`}
      id="editUser"
      tabIndex="-1"
      aria-hidden={!isOpen}
      style={{ display: isOpen ? "block" : "none" }}
    >
      <div className="modal-dialog modal-lg modal-simple modal-edit-user">
        <div className="modal-content">
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
            onClick={toggle}
          ></button>
          <div className="modal-body p-0">
            <div className="text-center mb-6">
              <h4 className="mb-2">Edit User Information</h4>
              <p className="mb-6">Updating user details will receive a privacy audit.</p>
            </div>
            <form id="editUserForm" className="row g-5" onSubmit={(e) => e.preventDefault()}>
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="text"
                    id="modalEditUserFirstName"
                    name="modalEditUserFirstName"
                    className="form-control"
                    defaultValue={customer?.firstName || ""}
                    placeholder="First Name"
                  />
                  <label htmlFor="modalEditUserFirstName">First Name</label>
                </div>
              </div>
              {/* Other fields */}
              <div className="col-12 col-md-6">
                <button type="submit" className="btn btn-primary">
                  Submit
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={toggle}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;
