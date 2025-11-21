import React from 'react';
import DashboardAgent from '@components/layoutagents';
import IndividualLifeKYCForm from '@components/insurance/IndividualLifeKYCForm';

const IndividualLifePage = () => {
  const handleSubmitSuccess = (result) => {
    // Handle successful submission
    console.log('Application submitted:', result);
    // You can redirect or show a success message here
  };

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="row">
            <div className="col-12">
              <IndividualLifeKYCForm onSubmit={handleSubmitSuccess} />
            </div>
          </div>
        </div>
      </div>
    </DashboardAgent>
  );
};

export default IndividualLifePage;