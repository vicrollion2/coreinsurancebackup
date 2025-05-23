import { useState } from 'react';

const UpgradePlanModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');

  const handleClose = () => setIsModalOpen(false);
  const handleOpen = () => setIsModalOpen(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Selected Plan:', selectedPlan);
  };

  return (
    <>
      {/* Button to Open Modal */}
      <button className="btn btn-primary" onClick={handleOpen}>
        Open Upgrade Plan Modal
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal fade show" style={{ display: 'block' }} aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered modal-simple modal-upgrade-plan">
            <div className="modal-content p-8 p-md-12">
              <button type="button" className="btn-close" onClick={handleClose} aria-label="Close"></button>
              <div className="modal-body pt-md-0 px-0">
                <div className="text-center mb-6">
                  <h4 className="mb-2">Upgrade Plan</h4>
                  <p className="mb-10">Choose the best plan for user.</p>
                </div>
                <form id="upgradePlanForm" className="row g-4 d-flex align-items-center" onSubmit={handleSubmit}>
                  <div className="col-sm-9">
                    <select
                      id="choosePlan"
                      name="choosePlan"
                      className="form-select form-select-sm"
                      aria-label="Choose Plan"
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                    >
                      <option value="">Choose Plan</option>
                      <option value="standard">Standard - $99/month</option>
                      <option value="exclusive">Exclusive - $249/month</option>
                      <option value="enterprise">Enterprise - $499/month</option>
                    </select>
                  </div>
                  <div className="col-sm-3 d-flex align-items-end">
                    <button type="submit" className="btn btn-primary">
                      Upgrade
                    </button>
                  </div>
                </form>
              </div>
              <hr className="my-1" />
              <div className="modal-body pb-md-0 px-0">
                <p className="mb-1">User&apos;s current plan is standard plan</p>
                <div className="d-flex justify-content-between align-items-center flex-wrap">
                  <div className="d-flex justify-content-center me-2 mt-4">
                    <sup className="h5 pricing-currency mt-5 mb-0 me-1 text-primary">$</sup>
                    <h1 className="mb-0 text-primary">99</h1>
                    <sub className="h5 pricing-duration mt-auto mb-3 small fw-normal">/month</sub>
                  </div>
                  <button className="btn btn-outline-danger cancel-subscription mt-4">
                    Cancel Subscription
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UpgradePlanModal;
