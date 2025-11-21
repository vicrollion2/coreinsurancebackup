import React from 'react';
import DashboardAgent from '@components/layoutagents';
import GroupLifeKYCForm from '@components/insurance/GroupLifeKYCForm';

const GroupLifePage = () => {
  const handleSubmitSuccess = (result) => {
    console.log('✅ Group Life Application submitted:', result);
  };

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="row">
            <div className="col-12">
              <div className="card mb-4 bg-gradient-success text-white">
                <div className="card-body text-center py-5">
                  <h1 className="display-6 fw-bold mb-3">Group Life Insurance Application</h1>
                  <p className="lead mb-0">
                    Complete Know Your Customer information for Group Life insurance policy application
                  </p>
                </div>
              </div>
              <GroupLifeKYCForm onSubmit={handleSubmitSuccess} />
            </div>
          </div>
        </div>
      </div>
    </DashboardAgent>
  );
};

export default GroupLifePage;