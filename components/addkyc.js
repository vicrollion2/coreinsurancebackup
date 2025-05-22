import { useState } from "react";

const AddressModal = () => {
  const [activeTab, setActiveTab] = useState("home");

  return (
    <div className="modal fade" id="addNewAddress" tabIndex="-1" aria-hidden="true">
      <div className="modal-dialog modal-lg modal-simple modal-add-new-address">
        <div className="modal-content">
          <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          <div className="modal-body p-0">
            <div className="text-center mb-4">
              <h4 className="address-title mb-2">Add New Address</h4>
              <p className="address-subtitle">Add new address for express delivery</p>
            </div>

            {/* Tabs for Address Type */}
            <ul className="nav nav-pills justify-content-center mb-4">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "home" ? "active" : ""}`}
                  onClick={() => setActiveTab("home")}
                >
                  <i className="ri-home-smile-2-line ri-20px me-1"></i> Home
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "office" ? "active" : ""}`}
                  onClick={() => setActiveTab("office")}
                >
                  <i className="ri-building-line ri-20px me-1"></i> Office
                </button>
              </li>
            </ul>

            {/* Form Based on Tab Selection */}
            <form className="row g-4" onSubmit={(e) => e.preventDefault()}>
              {activeTab === "home" && (
                <>
                  <div className="col-12 col-md-6">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="John" />
                      <label>First Name</label>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="Doe" />
                      <label>Last Name</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="123 Main St" />
                      <label>Address Line 1</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="Apt 4B" />
                      <label>Address Line 2</label>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "office" && (
                <>
                  <div className="col-12 col-md-6">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="Company Name" />
                      <label>Company Name</label>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="Office Number" />
                      <label>Office Number</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <input type="text" className="form-control" placeholder="123 Business Park" />
                      <label>Office Address</label>
                    </div>
                  </div>
                </>
              )}

              <div className="col-12 d-flex justify-content-center gap-4">
                <button type="submit" className="btn btn-primary">
                  Submit
                </button>
                <button type="reset" className="btn btn-outline-secondary" data-bs-dismiss="modal">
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

export default AddressModal;
