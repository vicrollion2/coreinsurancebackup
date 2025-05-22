const AddRoleModal = ({
    show,
    onClose,
    onSave,
    roleName,
    setRoleName,
    permissions,
    togglePermission,
  }) => {
    if (!show) return null;
  
    return (
      <div className="modal show d-block">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Add New Role</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Role Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Permissions</label>
                <div>
                  <label className="form-check-label me-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={permissions["Read"]}
                      onChange={() => togglePermission("Read")}
                    />{" "}
                    Read
                  </label>
                  <label className="form-check-label me-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={permissions["Write"]}
                      onChange={() => togglePermission("Write")}
                    />{" "}
                    Write
                  </label>
                  <label className="form-check-label">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={permissions["Execute"]}
                      onChange={() => togglePermission("Execute")}
                    />{" "}
                    Execute
                  </label>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={onSave}>
                Save Role
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  export default AddRoleModal;
  