import React from 'react';

const TopPerformingAgents = ({ agentsData, infoType }) => {
  return (
    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
      <div className="card h-100">
        <div className="card-header d-flex justify-content-between">
          <div>
            <h5 className="card-title mb-1">Top Performing {infoType}</h5>
            {/*<p className="card-subtitle mb-0">12% increase this month</p>*/}
          </div>
          <div className="dropdown">
            <button
              className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
              type="button"
              id="deliveryPerformance"
              data-bs-toggle="dropdown"
              aria-haspopup="true"
              aria-expanded="false"
            >
              <i className="ri-more-2-line ri-20px"></i>
            </button>
            <div className="dropdown-menu dropdown-menu-end" aria-labelledby="deliveryPerformance">
              <a className="dropdown-item" href="javascript:void(0);">Select All</a>
              <a className="dropdown-item" href="javascript:void(0);">Refresh</a>
              <a className="dropdown-item" href="javascript:void(0);">Share</a>
            </div>
          </div>
        </div>
        <div className="card-body">
          <ul className="p-0 m-0">
            {agentsData.map((agent, index) => (
              <li className="d-flex mb-6 pb-1" key={index}>
                <div className="avatar flex-shrink-0 me-3">
                  <span className={`avatar-initial rounded-3 bg-label-${agent.iconColor}`}>
                    <i className="ri-user-line ri-24px"></i> {/* Default user icon */}
                  </span>
                </div>
                <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                  <div className="me-2">
                    <h6 className="mb-0 fw-normal">{agent.fullName}</h6>
                    <small className="text-muted fw-normal d-block">{agent.email}</small>
                    {/*<small className="text-primary fw-normal d-block">{agent.product}</small>*/}
                  </div>
                  <div className="user-progress">
                    <h6 className="mb-0">Total Sold: {agent.amount}</h6>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TopPerformingAgents;
