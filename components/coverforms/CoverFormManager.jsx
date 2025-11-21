// components/cover-forms/CoverFormManager.jsx
import React from 'react';
import FirePrivateDwellingForm from './FirePrivateDwellingForm';

const CoverFormManager = ({ policyData, coverDetails, onSave, isEditing = false }) => {
  const getCoverForm = () => {
    const coverType = policyData?.cover?.name?.toUpperCase();
    
    switch (coverType) {
      case 'FIRE (PRIVATE DWELLING)':
        return (
          <FirePrivateDwellingForm
            policyData={policyData}
            coverDetails={coverDetails}
            onSave={onSave}
            isEditing={isEditing}
          />
        );
      // Add more cover types here as needed
      // case 'MOTOR INSURANCE':
      //   return <MotorInsuranceForm ... />;
      // case 'LIFE INSURANCE':
      //   return <LifeInsuranceForm ... />;
      default:
        return (
          <div className="text-center py-5">
            <i className="ri-file-text-line ri-4x text-muted mb-3"></i>
            <h5 className="text-muted">No Special Form Available</h5>
            <p className="text-muted">This cover type does not have a specialized form.</p>
          </div>
        );
    }
  };

  return (
    <div className="cover-form-manager">
      {getCoverForm()}
    </div>
  );
};

export default CoverFormManager;