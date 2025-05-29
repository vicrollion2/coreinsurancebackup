import React from 'react';
import Link from 'next/link'; // Import the Link component

export const HighestSoldPoliciesCard = ({ timeFramed, timeframe, timeFrames, formatAmount, setTimeFramed, highestSoldPolicies }) => {

  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');


  return (
    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
      <div className="card h-100">
        <div className="card-header d-flex justify-content-between">
          <div>
            <h5 className="card-title mb-1">Highest Sold Policies</h5>
            <p className="card-subtitle mb-0">Top Sales - {timeframe}</p>
          </div>
          <div className="dropdown">
            <button
              className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
              type="button"
              id="performanceFilter"
              data-bs-toggle="dropdown"
              aria-haspopup="true"
              aria-expanded="false"
            >
              {timeFrames[timeFramed]} <i className="ri-arrow-down-s-line ri-20px"></i>
            </button>
            <div className="dropdown-menu dropdown-menu-end">
              {Object.entries(timeFrames).map(([key, label]) => (
                <button
                  key={key}
                  className="dropdown-item"
                  onClick={() => setTimeFramed(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="card-body">
          <ul className="p-0 m-0">
            {highestSoldPolicies === null || highestSoldPolicies.length === 0 ? (
              <li className="d-flex justify-content-center py-3">
                <small className="text-muted">No highest sold policies data available for this period.</small>
              </li>
            ) : (
              highestSoldPolicies.map((policy, index) => (
                <li className="d-flex mb-6 pb-1" key={index}>
                  <div className="avatar flex-shrink-0 me-3">
                  <Link href={`${modulePath}/customers/${policy.user?.id}?customerId=${policy.user?.id}`} passHref legacyBehavior>
                
                    <span className="avatar-initial bg-label-primary rounded">
                      {policy.user?.firstname.charAt(0).toUpperCase()}
                      {policy.user?.lastname.charAt(0).toUpperCase()}
                    </span>
                    </Link>
                  </div>
                  <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                    <div className="me-2">

                    <Link href={`${modulePath}/customers/${policy.user?.id}?customerId=${policy.user?.id}`} passHref legacyBehavior>
  <a style={{ color: 'inherit', textDecoration: 'none', cursor: 'pointer' }}>
  <h6 className="mb-0 fw-normal">{policy.user?.firstname} {policy.user?.lastname}</h6>
  </a>
</Link>
            
                   
                    
                      <small className="text-muted">{policy.product?.name || 'N/A'}</small>
                    </div>
                    <div className="user-progress">
                      <h6 className="mb-0">{formatAmount(policy.premium)}</h6>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};