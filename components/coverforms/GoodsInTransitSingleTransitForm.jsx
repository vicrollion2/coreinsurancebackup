// components/cover-forms/GoodsInTransitSingleTransitForm.jsx
import React, { useState, useEffect } from 'react';

const GoodsInTransitSingleTransitForm = ({ policyData, coverDetails, onSave, isEditing = false }) => {
  const [formData, setFormData] = useState({
    // Organization Information
    organizationName: '',
    rcNumber: '',
    dateOfIncorporation: '',
    stateOfIncorporation: '',
    countryOfIncorporation: '',
    businessAddress: '',
    organizationCity: '',
    organizationState: '',
    organizationCountry: '',
    organizationTelephone: '',
    organizationEmail: '',
    organizationFax: '',
    organizationWebsite: '',
    taxIdentificationNumber: '',
    bankVerificationNumber: '',
    industrySector: '',
    natureOfBusiness: '',
    organizationBank: '',
    organizationAccountNumber: '',

    // Goods in Transit Specific Fields
    coverType: 'GOODS IN TRANSIT (SINGLE TRANSIT)',
    nameOfProposer: '',
    postalAddress: '',
    postalCode: '',
    telephoneOffice: '',
    telephoneHouse: '',
    mobile: '',
    fax: '',
    email: '',
    natureOfBusinessProposer: '',
    periodOfIndemnityFrom: '',
    periodOfIndemnityTo: '',
    natureOfProperty: '',
    methodOfPacking: '',
    modeOfTransport: '',
    goodsCarriedAt: '', // owner's or carrier's risk
    vehicles: [
      { registrationNo: '', make: '', limitPerLoad: '' }
    ],
    extentOfJourney: '',
    totalValueGoodsPerYear: '',
    policyAmountRequired: '',
    indemnityPerLoss: '',
    specificTransitDetails: '',
    consignmentNoteNumber: '',
    dateOfDispatch: '',
    expectedDeliveryDate: ''
  });

  useEffect(() => {
    if (coverDetails) {
      setFormData(prev => ({
        ...prev,
        ...coverDetails
      }));
    }
  }, [coverDetails]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleVehicleChange = (index, field, value) => {
    const updatedVehicles = [...formData.vehicles];
    updatedVehicles[index] = { ...updatedVehicles[index], [field]: value };
    setFormData(prev => ({ ...prev, vehicles: updatedVehicles }));
  };

  const addVehicle = () => {
    setFormData(prev => ({
      ...prev,
      vehicles: [...prev.vehicles, { registrationNo: '', make: '', limitPerLoad: '' }]
    }));
  };

  const removeVehicle = (index) => {
    if (formData.vehicles.length > 1) {
      const updatedVehicles = formData.vehicles.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, vehicles: updatedVehicles }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const calculateTotalLimit = () => {
    return formData.vehicles.reduce((total, vehicle) => {
      return total + (parseFloat(vehicle.limitPerLoad) || 0);
    }, 0);
  };

  return (
    <div className="goods-in-transit-form">
      <form onSubmit={handleSubmit}>
        {/* Organization Information Section */}
        <div className="row g-4 mb-4">
          <div className="col-12">
            <h6 className="section-title">ORGANIZATION INFORMATION</h6>
            <p className="text-muted">(if you are acquiring insurance based on your affiliation with an organization/association)</p>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Name of Organization</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationName}
              onChange={(e) => handleChange('organizationName', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">RC Number</label>
            <input
              type="text"
              className="form-control"
              value={formData.rcNumber}
              onChange={(e) => handleChange('rcNumber', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">Date of Incorporation/Registration</label>
            <input
              type="date"
              className="form-control"
              value={formData.dateOfIncorporation}
              onChange={(e) => handleChange('dateOfIncorporation', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">State of Incorporation/Registration</label>
            <input
              type="text"
              className="form-control"
              value={formData.stateOfIncorporation}
              onChange={(e) => handleChange('stateOfIncorporation', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">Country of Incorporation/Registration</label>
            <input
              type="text"
              className="form-control"
              value={formData.countryOfIncorporation}
              onChange={(e) => handleChange('countryOfIncorporation', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-12">
            <label className="form-label">Business Address</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.businessAddress}
              onChange={(e) => handleChange('businessAddress', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">City</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationCity}
              onChange={(e) => handleChange('organizationCity', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">State</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationState}
              onChange={(e) => handleChange('organizationState', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">Country</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationCountry}
              onChange={(e) => handleChange('organizationCountry', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Organization Telephone</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationTelephone}
              onChange={(e) => handleChange('organizationTelephone', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Organization Email</label>
            <input
              type="email"
              className="form-control"
              value={formData.organizationEmail}
              onChange={(e) => handleChange('organizationEmail', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">Fax (if available)</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationFax}
              onChange={(e) => handleChange('organizationFax', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">Website (if available)</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationWebsite}
              onChange={(e) => handleChange('organizationWebsite', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-4">
            <label className="form-label">Tax Identification Number</label>
            <input
              type="text"
              className="form-control"
              value={formData.taxIdentificationNumber}
              onChange={(e) => handleChange('taxIdentificationNumber', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Bank Verification Number</label>
            <input
              type="text"
              className="form-control"
              value={formData.bankVerificationNumber}
              onChange={(e) => handleChange('bankVerificationNumber', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Industry/Sector</label>
            <input
              type="text"
              className="form-control"
              value={formData.industrySector}
              onChange={(e) => handleChange('industrySector', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Nature of Business</label>
            <textarea
              className="form-control"
              rows="2"
              value={formData.natureOfBusiness}
              onChange={(e) => handleChange('natureOfBusiness', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Organization's Bank</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationBank}
              onChange={(e) => handleChange('organizationBank', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">Organization's Account Number</label>
            <input
              type="text"
              className="form-control"
              value={formData.organizationAccountNumber}
              onChange={(e) => handleChange('organizationAccountNumber', e.target.value)}
              disabled={!isEditing}
            />
          </div>
        </div>

        {/* Goods in Transit Specific Section */}
        <div className="row g-4 mb-4">
          <div className="col-12">
            <h6 className="section-title">GOODS IN TRANSIT - SINGLE TRANSIT DETAILS</h6>
          </div>

          <div className="col-md-6">
            <label className="form-label">1. Name of Proposer(s) in full</label>
            <input
              type="text"
              className="form-control"
              value={formData.nameOfProposer}
              onChange={(e) => handleChange('nameOfProposer', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">2. Postal address</label>
            <textarea
              className="form-control"
              rows="2"
              value={formData.postalAddress}
              onChange={(e) => handleChange('postalAddress', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Postal code</label>
            <input
              type="text"
              className="form-control"
              value={formData.postalCode}
              onChange={(e) => handleChange('postalCode', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Telephone - Office</label>
            <input
              type="text"
              className="form-control"
              value={formData.telephoneOffice}
              onChange={(e) => handleChange('telephoneOffice', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Telephone - House</label>
            <input
              type="text"
              className="form-control"
              value={formData.telephoneHouse}
              onChange={(e) => handleChange('telephoneHouse', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Mobile</label>
            <input
              type="text"
              className="form-control"
              value={formData.mobile}
              onChange={(e) => handleChange('mobile', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Fax</label>
            <input
              type="text"
              className="form-control"
              value={formData.fax}
              onChange={(e) => handleChange('fax', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-12">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-12">
            <label className="form-label">3. Nature of business</label>
            <textarea
              className="form-control"
              rows="2"
              value={formData.natureOfBusinessProposer}
              onChange={(e) => handleChange('natureOfBusinessProposer', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          {/* Single Transit Specific Fields */}
          <div className="col-12">
            <label className="form-label">4. Specific details of this transit</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.specificTransitDetails}
              onChange={(e) => handleChange('specificTransitDetails', e.target.value)}
              disabled={!isEditing}
              placeholder="Describe the goods being transported, route, and any special requirements"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">5. Consignment Note Number</label>
            <input
              type="text"
              className="form-control"
              value={formData.consignmentNoteNumber}
              onChange={(e) => handleChange('consignmentNoteNumber', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">6. Date of Dispatch</label>
            <input
              type="date"
              className="form-control"
              value={formData.dateOfDispatch}
              onChange={(e) => handleChange('dateOfDispatch', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">7. Expected Delivery Date</label>
            <input
              type="date"
              className="form-control"
              value={formData.expectedDeliveryDate}
              onChange={(e) => handleChange('expectedDeliveryDate', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-12">
            <label className="form-label">8. State the nature of property for which insurance is required</label>
            <textarea
              className="form-control"
              rows="2"
              value={formData.natureOfProperty}
              onChange={(e) => handleChange('natureOfProperty', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-12">
            <label className="form-label">9. State the method of packing and materials used</label>
            <textarea
              className="form-control"
              rows="2"
              value={formData.methodOfPacking}
              onChange={(e) => handleChange('methodOfPacking', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-12">
            <label className="form-label">10. State the mode of transport i.e. whether by rail, road, carrier, post or own vehicles</label>
            <select
              className="form-select"
              value={formData.modeOfTransport}
              onChange={(e) => handleChange('modeOfTransport', e.target.value)}
              disabled={!isEditing}
            >
              <option value="">Select Mode of Transport</option>
              <option value="Rail">Rail</option>
              <option value="Road">Road</option>
              <option value="Carrier">Carrier</option>
              <option value="Post">Post</option>
              <option value="Own Vehicles">Own Vehicles</option>
              <option value="Multiple">Multiple</option>
            </select>
          </div>

          <div className="col-12">
            <label className="form-label">11. Are goods carried at owner's or carrier's risk?</label>
            <div className="d-flex gap-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="goodsCarriedAt"
                  value="owner"
                  checked={formData.goodsCarriedAt === 'owner'}
                  onChange={(e) => handleChange('goodsCarriedAt', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">Owner's Risk</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="goodsCarriedAt"
                  value="carrier"
                  checked={formData.goodsCarriedAt === 'carrier'}
                  onChange={(e) => handleChange('goodsCarriedAt', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">Carrier's Risk</label>
              </div>
            </div>
          </div>

          {/* Vehicles Section */}
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <label className="form-label mb-0">12. Number of vehicles involved and their specification</label>
              {isEditing && (
                <button type="button" className="btn btn-sm btn-primary" onClick={addVehicle}>
                  <i className="ri-add-line me-1"></i>Add Vehicle
                </button>
              )}
            </div>
            
            {formData.vehicles.map((vehicle, index) => (
              <div key={index} className="vehicle-entry mb-3 p-3 border rounded">
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Registration No.</label>
                    <input
                      type="text"
                      className="form-control"
                      value={vehicle.registrationNo}
                      onChange={(e) => handleVehicleChange(index, 'registrationNo', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Make</label>
                    <input
                      type="text"
                      className="form-control"
                      value={vehicle.make}
                      onChange={(e) => handleVehicleChange(index, 'make', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Limit in respect of one load (N)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={vehicle.limitPerLoad}
                      onChange={(e) => handleVehicleChange(index, 'limitPerLoad', e.target.value)}
                      disabled={!isEditing}
                      step="0.01"
                    />
                  </div>
                  <div className="col-md-1">
                    <label className="form-label">&nbsp;</label>
                    {isEditing && formData.vehicles.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger w-100"
                        onClick={() => removeVehicle(index)}
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <div className="mt-3 p-3 bg-light rounded">
              <strong>Total Limit: N {calculateTotalLimit().toLocaleString()}</strong>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label">13. State the extent of the journey</label>
            <textarea
              className="form-control"
              rows="2"
              value={formData.extentOfJourney}
              onChange={(e) => handleChange('extentOfJourney', e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">14. (a) State the amount for which the Policy is required</label>
            <input
              type="number"
              className="form-control"
              value={formData.policyAmountRequired}
              onChange={(e) => handleChange('policyAmountRequired', e.target.value)}
              disabled={!isEditing}
              step="0.01"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">(b) State the amount of indemnity required in respect of any one loss</label>
            <input
              type="number"
              className="form-control"
              value={formData.indemnityPerLoss}
              onChange={(e) => handleChange('indemnityPerLoss', e.target.value)}
              disabled={!isEditing}
              step="0.01"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Type of Cover</label>
            <input
              type="text"
              className="form-control"
              value={formData.coverType}
              disabled
            />
          </div>
        </div>

        {isEditing && (
          <div className="row mt-4">
            <div className="col-12">
              <div className="d-flex justify-content-end gap-2">
                <button type="submit" className="btn btn-primary">
                  <i className="ri-save-line me-2"></i>Save Cover Details
                </button>
              </div>
            </div>
          </div>
        )}
      </form>

      <style jsx>{`
        .section-title {
          color: #495057;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e9ecef;
          position: relative;
        }
        
        .section-title::before {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 40px;
          height: 2px;
          background: #007bff;
        }
        
        .form-control:disabled,
        .form-select:disabled {
          background-color: #f8f9fa;
          border-color: #e9ecef;
          color: #6c757d;
        }
        
        .vehicle-entry {
          background-color: #f8f9fa;
        }
      `}</style>
    </div>
  );
};

export default GoodsInTransitSingleTransitForm;