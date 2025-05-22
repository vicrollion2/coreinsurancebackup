const StoreDetails = () => (
    <div className="card mb-6">
      <div className="card-header">
        <h5 className="card-title m-0">Profile</h5>
      </div>
      <div className="card-body">
        <div className="row mb-5 g-5">
          {/* Store Name Field */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                className="form-control"
                id="ecommerce-settings-details-name"
                placeholder="Store Name"
              />
              <label htmlFor="ecommerce-settings-details-name">Store Name</label>
            </div>
          </div>
  
          {/* Phone Number Field */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="tel"
                className="form-control phone-mask"
                id="ecommerce-settings-details-phone"
                placeholder="+(123) 456-7890"
              />
              <label htmlFor="ecommerce-settings-details-phone">Phone Number</label>
            </div>
          </div>
  
          {/* Address Line 1 Field */}
          <div className="col-12">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                className="form-control"
                id="ecommerce-settings-details-address-line1"
                placeholder="123 Main Street"
              />
              <label htmlFor="ecommerce-settings-details-address-line1">Address Line 1</label>
            </div>
          </div>
  
          {/* Address Line 2 Field */}
          <div className="col-12">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                className="form-control"
                id="ecommerce-settings-details-address-line2"
                placeholder="Apartment, suite, etc. (optional)"
              />
              <label htmlFor="ecommerce-settings-details-address-line2">Address Line 2</label>
            </div>
          </div>
  
          {/* City Field */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                className="form-control"
                id="ecommerce-settings-details-city"
                placeholder="City"
              />
              <label htmlFor="ecommerce-settings-details-city">City</label>
            </div>
          </div>
  
          {/* Postal Code Field */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                className="form-control"
                id="ecommerce-settings-details-postal-code"
                placeholder="12345"
              />
              <label htmlFor="ecommerce-settings-details-postal-code">Postal Code</label>
            </div>
          </div>
  
          {/* Country Dropdown */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <select
                className="form-select"
                id="ecommerce-settings-details-country"
                defaultValue=""
              >
                <option value="" disabled>
                  Select a Country
                </option>
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="UK">United Kingdom</option>
                <option value="AU">Australia</option>
                {/* Add more countries as needed */}
              </select>
              <label htmlFor="ecommerce-settings-details-country">Country</label>
            </div>
          </div>
  
          {/* State/Province Dropdown */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <select
                className="form-select"
                id="ecommerce-settings-details-state"
                defaultValue=""
              >
                <option value="" disabled>
                  Select a State/Province
                </option>
                <option value="CA">California</option>
                <option value="TX">Texas</option>
                <option value="NY">New York</option>
                {/* Add more states/provinces as needed */}
              </select>
              <label htmlFor="ecommerce-settings-details-state">State/Province</label>
            </div>
          </div>
        </div>
  
        <div className="d-flex justify-content-end">
          <button type="button" className="btn btn-primary">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
  
  export default StoreDetails;
  