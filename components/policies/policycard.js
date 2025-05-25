import React, { useEffect, useState } from 'react';
import Link from 'next/link'; // Import the Link component
import { useRouter } from 'next/router'; // Import the useRouter hook

export const PoliciesOverviewCard = ({ filteredTransactions, totalPolicies }) => {
  const [activeTab, setActiveTab] = useState('newPolicies');
  const [department, setDepartment] = useState(null);
  const router = useRouter();
  const pathParts = router.pathname.split('/').filter(part => part !== '');
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  useEffect(() => {
    const storedDepartment = localStorage.getItem('department');
    if (storedDepartment) {
      setDepartment(storedDepartment);
    }
  }, []);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const renderTimelineItem = (item) => (
    <li className="timeline-item ps-6 border-left-dashed">
      <span className={`timeline-indicator-advanced text-success border-0 shadow-none`}>
        <i className={`ri-checkbox-circle-line ri-20px`}></i>
      </span>
      <div className="timeline-event ps-1">
        <div className="timeline-header">
          <small className={`text-success text-uppercase`}>New Policy</small>
        </div>
        <h6 className="my-50">
          {item.userId ? (
          
             <Link href={`${modulePath}/customers/${item.userId}?customerId=${item.userId}`} passHref legacyBehavior>
              <a className="text-blue-500 hover:underline cursor-pointer">{item.fullName}</a>
            </Link>
          ) : (
            item.fullName
          )}
        </h6>
        <p className="mb-0 small">{item.senderAddress || 'N/A'}</p>
        <p className="mb-0 small">Policy Type: {item.policyType}</p>
        <p className="mb-0 small">Date: {new Date(item.date).toLocaleDateString()}</p>
      </div>
    </li>
  );

  const handleViewAllClick = () => {
    router.push(`${modulePath}/policies/managepolicy`);
  };

  return (
    <div className="col-md-6 col-xxl-4 order-0 order-xxl-4">
      <div className="card h-100">
        <div className="card-header d-flex justify-content-between">
          <div className="card-title mb-0">
            <h5 className="m-0 me-2">Policies Overview</h5>
            <span className="text-body mb-0">{totalPolicies} Policies Sold</span>
          </div>
          {/* ... dropdown ... */}
        </div>
        <div className="card-body p-0">
          <div className="nav-align-top">
            <ul className="nav nav-tabs nav-fill" role="tablist">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${activeTab === 'newPolicies' ? 'active' : ''}`}
                  role="tab"
                  data-bs-toggle="tab"
                  data-bs-target="#navs-justified-new"
                  aria-controls="navs-justified-new"
                  aria-selected={activeTab === 'newPolicies'}
                  onClick={() => handleTabClick('newPolicies')}
                >
                  New Policies
                </button>
              </li>
              {department !== 'Finance' && (
                <>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${activeTab === 'expiring' ? 'active' : ''}`}
                      role="tab"
                      data-bs-toggle="tab"
                      data-bs-target="#navs-justified-link-preparing"
                      aria-controls="navs-justified-link-preparing"
                      aria-selected={activeTab === 'expiring'}
                      onClick={() => handleTabClick('expiring')}
                    >
                      Expiring
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${activeTab === 'expired' ? 'active' : ''}`}
                      role="tab"
                      data-bs-toggle="tab"
                      data-bs-target="#navs-justified-link-shipping"
                      aria-controls="navs-justified-link-shipping"
                      aria-selected={activeTab === 'expired'}
                      onClick={() => handleTabClick('expired')}
                    >
                      Expired
                    </button>
                  </li>
                </>
              )}
            </ul>
            <div className="tab-content border-0 pb-0 px-6 mx-1">
              <div
                className={`tab-pane fade ${activeTab === 'newPolicies' ? 'show active' : ''}`}
                id="navs-justified-new"
                role="tabpanel"
              >
                <ul className="timeline mb-0">
                  {filteredTransactions?.newPolicies?.slice(0, 2).map((txn, index) => (
                    <React.Fragment key={index}>
                      {renderTimelineItem(txn)} {/* Render only once */}
                      {index < filteredTransactions.newPolicies.slice(0, 2).length - 1 && (
                        <div className="border-1 border-light border-top border-dashed mb-2"></div>
                      )}
                    </React.Fragment>
                  ))}
                  {filteredTransactions?.newPolicies?.length > 2 && (
                    <li className="timeline-item ps-6 border-transparent text-center">
                      <button className="btn btn-sm btn-outline-primary" onClick={handleViewAllClick}>View All New Policies</button>
                    </li>
                  )}
                </ul>
              </div>
              {department !== 'finance' && (
                <>
                  <div
                    className={`tab-pane fade ${activeTab === 'expiring' ? 'show active' : ''}`}
                    id="navs-justified-link-preparing"
                    role="tabpanel"
                  >
                    <ul className="timeline mb-0">
                      {filteredTransactions?.expiring?.slice(0, 2).map((txn, index) => (
                        <React.Fragment key={index}>
                          {renderTimelineItem(txn)} {/* Render only once */}
                          {index < filteredTransactions.expiring.slice(0, 2).length - 1 && (
                            <div className="border-1 border-light border-top border-dashed mb-2"></div>
                          )}
                        </React.Fragment>
                      ))}
                      {filteredTransactions?.expiring?.length > 2 && (
                        <li className="timeline-item ps-6 border-transparent text-center">
                          <button className="btn btn-sm btn-outline-warning" onClick={handleViewAllClick}>View All Expiring Policies</button>
                        </li>
                      )}
                    </ul>
                  </div>
                  <div
                    className={`tab-pane fade ${activeTab === 'expired' ? 'show active' : ''}`}
                    id="navs-justified-link-shipping"
                    role="tabpanel"
                  >
                    <ul className="timeline mb-0">
                      {filteredTransactions?.expired?.slice(0, 2).map((txn, index) => (
                        <React.Fragment key={index}>
                          {renderTimelineItem(txn)} {/* Render only once */}
                          {index < filteredTransactions.expired.slice(0, 2).length - 1 && (
                            <div className="border-1 border-light border-top border-dashed mb-2"></div>
                          )}
                        </React.Fragment>
                      ))}
                      {filteredTransactions?.expired?.length > 2 && (
                        <li className="timeline-item ps-6 border-transparent text-center">
                          <button className="btn btn-sm btn-outline-danger" onClick={handleViewAllClick}>View All Expired Policies</button>
                        </li>
                      )}
                    </ul>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};