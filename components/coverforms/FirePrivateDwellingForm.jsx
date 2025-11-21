// components/cover-forms/FirePrivateDwellingForm.jsx
import React, { useState, useEffect } from 'react';

const FirePrivateDwellingForm = ({ policyData, coverDetails, onSave, isEditing = false }) => {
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

    // Description Section
    premisesAddresses: '',
    externalWallsConstruction: '',
    roofConstruction: '',
    buildingType: '',
    coverType: 'FIRE (PRIVATE DWELLING)',
    
    // Occupation of Premises
    isWholeBuildingResidential: '',
    isRetailTradeCarriedOn: '',
    manufacturingProcesses: '',
    otherTradeBusiness: '',
    premisesContent: '',
    hasHazardousGoods: '',
    hazardousGoodsOutside: '',
    
    // Adjacent Property
    distanceToNearestBuilding: '',
    
    // Fire Extinguishing Services
    extinguishingAppliances: '',
    hasHydrants: '',
    hasHoseReels: '',
    waterSupply: '',
    hasPrivateBrigade: '',
    distanceToFireBrigade: '',
    
    // Existing Fire Insurance
    existingInsurerName: '',
    existingInsuranceAmount: ''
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

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fire-private-dwelling-form">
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

        {/* Description Section */}
        <div className="row g-4 mb-4">
          <div className="col-12">
            <h6 className="section-title">DESCRIPTION</h6>
          </div>
          
          <div className="col-12">
            <label className="form-label">1. Full address(es) of premises</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.premisesAddresses}
              onChange={(e) => handleChange('premisesAddresses', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">2. Construction of (a) External walls</label>
            <select
              className="form-select"
              value={formData.externalWallsConstruction}
              onChange={(e) => handleChange('externalWallsConstruction', e.target.value)}
              disabled={!isEditing}
            >
              <option value="">Select Construction Type</option>
              <option value="Concrete">Concrete</option>
              <option value="Brick">Brick</option>
              <option value="Wood">Wood</option>
              <option value="Metal">Metal</option>
              <option value="Mixed">Mixed</option>
            </select>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(b) Roof</label>
            <select
              className="form-select"
              value={formData.roofConstruction}
              onChange={(e) => handleChange('roofConstruction', e.target.value)}
              disabled={!isEditing}
            >
              <option value="">Select Roof Type</option>
              <option value="Concrete">Concrete</option>
              <option value="Asphalt Shingles">Asphalt Shingles</option>
              <option value="Metal">Metal</option>
              <option value="Tile">Tile</option>
              <option value="Thatch">Thatch</option>
            </select>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">3. Type of Building</label>
            <select
              className="form-select"
              value={formData.buildingType}
              onChange={(e) => handleChange('buildingType', e.target.value)}
              disabled={!isEditing}
            >
              <option value="">Select Building Type</option>
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Industrial">Industrial</option>
              <option value="Mixed Use">Mixed Use</option>
            </select>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">4. Type of Cover</label>
            <input
              type="text"
              className="form-control"
              value={formData.coverType}
              disabled
            />
          </div>
        </div>

        {/* Occupation of Premises Section */}
        <div className="row g-4 mb-4">
          <div className="col-12">
            <h6 className="section-title">OCCUPATION OF PREMISES</h6>
          </div>
          
          <div className="col-12">
            <label className="form-label">(a) Is the whole building for Residential use only?</label>
            <div className="d-flex gap-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="isWholeBuildingResidential"
                  value="yes"
                  checked={formData.isWholeBuildingResidential === 'yes'}
                  onChange={(e) => handleChange('isWholeBuildingResidential', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">Yes</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="isWholeBuildingResidential"
                  value="no"
                  checked={formData.isWholeBuildingResidential === 'no'}
                  onChange={(e) => handleChange('isWholeBuildingResidential', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">No</label>
              </div>
            </div>
          </div>
          
          {formData.isWholeBuildingResidential === 'no' && (
            <>
              <div className="col-12">
                <label className="form-label">(b) Is any retail trade carried on?</label>
                <div className="d-flex gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="isRetailTradeCarriedOn"
                      value="yes"
                      checked={formData.isRetailTradeCarriedOn === 'yes'}
                      onChange={(e) => handleChange('isRetailTradeCarriedOn', e.target.value)}
                      disabled={!isEditing}
                    />
                    <label className="form-check-label">Yes</label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="isRetailTradeCarriedOn"
                      value="no"
                      checked={formData.isRetailTradeCarriedOn === 'no'}
                      onChange={(e) => handleChange('isRetailTradeCarriedOn', e.target.value)}
                      disabled={!isEditing}
                    />
                    <label className="form-check-label">No</label>
                  </div>
                </div>
              </div>
              
              <div className="col-12">
                <label className="form-label">(c) What manufacturing processes or repair work (if any)</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={formData.manufacturingProcesses}
                  onChange={(e) => handleChange('manufacturingProcesses', e.target.value)}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="col-12">
                <label className="form-label">(d) Is any trade or business other than that of the proposer carried on within the premises? If so, give particulars.</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={formData.otherTradeBusiness}
                  onChange={(e) => handleChange('otherTradeBusiness', e.target.value)}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="col-12">
                <label className="form-label">(e) What is the content of the premises</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={formData.premisesContent}
                  onChange={(e) => handleChange('premisesContent', e.target.value)}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="col-12">
                <label className="form-label">(f) Are any of the goods to be insured of a hazardous nature such as those listed on the back of this form?</label>
                <div className="d-flex gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="hasHazardousGoods"
                      value="yes"
                      checked={formData.hasHazardousGoods === 'yes'}
                      onChange={(e) => handleChange('hasHazardousGoods', e.target.value)}
                      disabled={!isEditing}
                    />
                    <label className="form-check-label">Yes</label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="hasHazardousGoods"
                      value="no"
                      checked={formData.hasHazardousGoods === 'no'}
                      onChange={(e) => handleChange('hasHazardousGoods', e.target.value)}
                      disabled={!isEditing}
                    />
                    <label className="form-check-label">No</label>
                  </div>
                </div>
              </div>
              
              <div className="col-12">
                <label className="form-label">(g) Are there any hazardous goods located outside the building(s) and within 30 feet/10 meter thereof? If so give particulars</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={formData.hazardousGoodsOutside}
                  onChange={(e) => handleChange('hazardousGoodsOutside', e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </>
          )}
        </div>

        {/* Adjacent Property Section */}
        <div className="row g-4 mb-4">
          <div className="col-12">
            <h6 className="section-title">ADJACENT PROPERTY</h6>
          </div>
          
          <div className="col-12">
            <label className="form-label">If the building is isolated, what is the distance between it and the nearest building?</label>
            <input
              type="text"
              className="form-control"
              value={formData.distanceToNearestBuilding}
              onChange={(e) => handleChange('distanceToNearestBuilding', e.target.value)}
              disabled={!isEditing}
              placeholder="e.g., 50 meters"
            />
          </div>
        </div>

        {/* Fire Extinguishing Services Section */}
        <div className="row g-4 mb-4">
          <div className="col-12">
            <h6 className="section-title">FIRE EXTINGUISHING SERVICES</h6>
          </div>
          
          <div className="col-12">
            <label className="form-label">7. What are the arrangements made on risk improvements such as:</label>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(a) Type of extinguishing appliances secured</label>
            <select
              className="form-select"
              value={formData.extinguishingAppliances}
              onChange={(e) => handleChange('extinguishingAppliances', e.target.value)}
              disabled={!isEditing}
            >
              <option value="">Select Type</option>
              <option value="Fire Extinguishers">Fire Extinguishers</option>
              <option value="Sprinkler System">Sprinkler System</option>
              <option value="Fire Hose Reels">Fire Hose Reels</option>
              <option value="Fire Blankets">Fire Blankets</option>
              <option value="None">None</option>
            </select>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(b) Hydrants</label>
            <div className="d-flex gap-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="hasHydrants"
                  value="yes"
                  checked={formData.hasHydrants === 'yes'}
                  onChange={(e) => handleChange('hasHydrants', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">Yes</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="hasHydrants"
                  value="no"
                  checked={formData.hasHydrants === 'no'}
                  onChange={(e) => handleChange('hasHydrants', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">No</label>
              </div>
            </div>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(c) Hose reels</label>
            <div className="d-flex gap-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="hasHoseReels"
                  value="yes"
                  checked={formData.hasHoseReels === 'yes'}
                  onChange={(e) => handleChange('hasHoseReels', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">Yes</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="hasHoseReels"
                  value="no"
                  checked={formData.hasHoseReels === 'no'}
                  onChange={(e) => handleChange('hasHoseReels', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">No</label>
              </div>
            </div>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(d) Water Supply</label>
            <select
              className="form-select"
              value={formData.waterSupply}
              onChange={(e) => handleChange('waterSupply', e.target.value)}
              disabled={!isEditing}
            >
              <option value="">Select Water Supply</option>
              <option value="Municipal Supply">Municipal Supply</option>
              <option value="Borehole/Well">Borehole/Well</option>
              <option value="Water Tank">Water Tank</option>
              <option value="None">None</option>
            </select>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(e) Private Brigade</label>
            <div className="d-flex gap-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="hasPrivateBrigade"
                  value="yes"
                  checked={formData.hasPrivateBrigade === 'yes'}
                  onChange={(e) => handleChange('hasPrivateBrigade', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">Yes</label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="hasPrivateBrigade"
                  value="no"
                  checked={formData.hasPrivateBrigade === 'no'}
                  onChange={(e) => handleChange('hasPrivateBrigade', e.target.value)}
                  disabled={!isEditing}
                />
                <label className="form-check-label">No</label>
              </div>
            </div>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(f) Distance between the building and the nearest fire Brigade station</label>
            <input
              type="text"
              className="form-control"
              value={formData.distanceToFireBrigade}
              onChange={(e) => handleChange('distanceToFireBrigade', e.target.value)}
              disabled={!isEditing}
              placeholder="e.g., 5 km"
            />
          </div>
        </div>

        {/* Existing Fire Insurance Section */}
        <div className="row g-4">
          <div className="col-12">
            <h6 className="section-title">EXISTING FIRE INSURANCE</h6>
          </div>
          
          <div className="col-md-6">
            <label className="form-label">8. If there is any fire insured in force on the same property. State: (a) Name of Insurer(s)</label>
            <input
              type="text"
              className="form-control"
              value={formData.existingInsurerName}
              onChange={(e) => handleChange('existingInsurerName', e.target.value)}
              disabled={!isEditing}
            />
          </div>
          
          <div className="col-md-6">
            <label className="form-label">(b) Amount of Insurance(s)</label>
            <input
              type="text"
              className="form-control"
              value={formData.existingInsuranceAmount}
              onChange={(e) => handleChange('existingInsuranceAmount', e.target.value)}
              disabled={!isEditing}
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
      `}</style>
    </div>
  );
};

export default FirePrivateDwellingForm;