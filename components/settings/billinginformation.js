const BillingInformation = () => (
    <div className="card mb-6">
      <div className="card-header">
        <h5 className="card-title m-0">Billing Information</h5>
      </div>
      <div className="card-body">
        <div className="row g-5">
          {/* Legal Business Name */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                id="business-name"
                className="form-control"
                placeholder="Business name"
              />
              <label htmlFor="business-name">Legal Business Name</label>
            </div>
          </div>
  
          {/* Country/Region */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <select
                id="country_region"
                className="form-select"
                defaultValue=""
              >
                <option value="" disabled>
                  Select Country/Region
                </option>
                <option value="United States">United States</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="India">India</option>
                {/* Add more countries */}
              </select>
              <label htmlFor="country_region">Country/Region</label>
            </div>
          </div>
  
          {/* Address */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                id="bill_address"
                className="form-control"
                placeholder="Address"
              />
              <label htmlFor="bill_address">Address</label>
            </div>
          </div>
  
          {/* Apartment/Suite */}
          <div className="col-12 col-md-6">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                id="apa_suite"
                className="form-control"
                placeholder="Apartment, suite, etc."
              />
              <label htmlFor="apa_suite">Apartment, Suite, etc.</label>
            </div>
          </div>
  
          {/* City */}
          <div className="col-12 col-md-4">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                id="bill_city"
                className="form-control"
                placeholder="City"
              />
              <label htmlFor="bill_city">City</label>
            </div>
          </div>
  
          {/* State */}
          <div className="col-12 col-md-4">
            <div className="form-floating form-floating-outline">
              <input
                type="text"
                id="bill_state"
                className="form-control"
                placeholder="State"
              />
              <label htmlFor="bill_state">State</label>
            </div>
          </div>
  
          {/* PIN Code */}
          <div className="col-12 col-md-4">
            <div className="form-floating form-floating-outline">
              <input
                type="number"
                id="bill_pincode"
                className="form-control"
                placeholder="PIN Code"
                min="0"
                max="999999"
              />
              <label htmlFor="bill_pincode">PIN Code</label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  
  export default BillingInformation;
  