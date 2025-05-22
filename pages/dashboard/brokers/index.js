import DashboardBrokers from '@components/layoutbrokers'; // Adjust the path if necessary
import TopPerformingAgents from '@components/agents/agentData';
import Link from 'next/link';
import { useState } from 'react';

const Brokers = () => {

const [timeFrame, setTimeFrame] = useState('This Month');
const [salesData, setSalesData] = useState({
  'This Month': { sales: '42.5k', customers: '8,458', profit: '$28.5k', transactions: '2,450k', change: '+18%' },
  Today: { sales: '5k', customers: '850', profit: '$3k', transactions: '300k', change: '+5%' },
  'Last Week': { sales: '30k', customers: '6,000', profit: '$20k', transactions: '1,800k', change: '+12%' },
  Year: { sales: '500k', customers: '80,000', profit: '$350k', transactions: '40,000k', change: '+25%' },
});

const handleDropdownChange = (timeFrame) => {
  setTimeFrame(timeFrame);
};

const [policyType, setPolicyType] = useState('individual'); // Default to Individual

const handlePolicyTypeChange = (type) => {
  setPolicyType(type);
};

const policies = {
  individual: [
    {
      sender: "Third Party Motor",
      receiver: "Victor Chidi",
      address: "101 Main Street, California, 95959",
      date: "2025-01-20",
    },
    {
      sender: "Third Party Motor",
      receiver: "Nneka Ada",
      address: "200 Oak Drive, California, 92118",
      date: "2025-01-18",
    },
  ],
  corporate: [
    {
      sender: "Fire and Theft",
      receiver: "Geoglobe Services",
      address: "123 Corporate Blvd, New York, 10001",
      date: "2025-01-15",
    },
    {
      sender: "Buglary",
      receiver: "Eko Hotels",
      address: "456 Tech Park, Silicon Valley, 94043",
      date: "2025-01-14",
    },
    {
      sender: "Buglary",
      receiver: "Jamacous Hotels",
      address: "456 Tech Park, Silicon Valley, 94043",
      date: "2025-01-13",
    },
    {
      sender: "Buglary",
      receiver: "Tedella Technologies",
      address: "456 Tech Park, Silicon Valley, 94043",
      date: "2025-01-12",
    },
  ],
};


const agentsData = [
    {
      fullName: 'John Doe',
      email: 'john.doe@example.com',
      product: 'Private Motor',
      amount: '7m',
      iconColor: 'primary', // Customizable color
    },
    {
      fullName: 'Jane Smith',
      email: 'jane.smith@example.com',
      product: 'Property',
      amount: '5m',
      iconColor: 'success',
    },
    {
      fullName: 'Emily Johnson',
      email: 'emily.johnson@example.com',
      product: 'Health',
      amount: '1m',
      iconColor: 'danger',
    },
];

const getPoliciesSoldCount = () => {
  return policies[policyType].length; // Return the number of policies for the selected type
};


const icons = {
  OilAndGas: 'ri-gas-station-line',
  Education: 'ri-book-line',
  Banking: 'ri-bank-line',
  Marketing: 'ri-bill-line',
  IT: 'ri-computer-line',
  HR: 'ri-user-line',
};

const getDataForTimeframe = (timeframe) => {
  // Mock data for demonstration; replace with actual data fetching logic
  const data = {
    Today: {
      oilAndGas: { budget: '10M', targetMet: '2M', progress: '20%' },
      education: { budget: '8M', targetMet: '2.4M', progress: '30%' },
      banking: { budget: '12M', targetMet: '0.6M', progress: '5%' },
      marketing: { budget: '5M', targetMet: '3M', progress: '60%' },
      Retail: { budget: '3M', targetMet: '1.2M', progress: '40%' },
      health: { budget: '6M', targetMet: '1.8M', progress: '30%' },
    },
    Yesterday: {
      oilAndGas: { budget: '10M', targetMet: '500k', progress: '10%' },
      education: { budget: '8M', targetMet: '200k', progress: '20%' },
      banking: { budget: '12M', targetMet: '50k', progress: '5%' },
      marketing: { budget: '5M', targetMet: '40k', progress: '15%' },
      Retail: { budget: '3M', targetMet: '20k', progress: '14%' },
      health: { budget: '6M', targetMet: '10k', progress: '24%' },
    },
    // Add data for other timeframes
  };
  return data[timeframe] || data['Today'];
};

const [timeframe, setTimeframe] = useState('Today');
const [departmentData, setDepartmentData] = useState(getDataForTimeframe('Today'));

const handleTimeframeChange = (newTimeframe) => {
  setTimeframe(newTimeframe);
  setDepartmentData(getDataForTimeframe(newTimeframe));
};



  return (
      <DashboardBrokers>
<div className="container-xxl flex-grow-1 container-p-y">
            <div className="row g-6 mb-6">
         
              <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header">
              <div className="d-flex justify-content-between">
                <h5 className="mb-1">Brokers Overview</h5>
                <div className="dropdown">
                  <button
                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                    type="button"
                    id="salesOverview"
                    data-bs-toggle="dropdown"
                    aria-haspopup="true"
                    aria-expanded="false">
                    <i className="ri-more-2-line ri-20px"></i>
                  </button>
                  <div className="dropdown-menu dropdown-menu-end" aria-labelledby="salesOverview">
                    {Object.keys(salesData).map((frame) => (
                      <a
                        className="dropdown-item"
                        href="#"
                        key={frame}
                        onClick={() => handleDropdownChange(frame)}>
                        {frame}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center card-subtitle">
                <div className="me-2">Total {salesData[timeFrame].sales} Sales</div>
                <div className="d-flex align-items-center text-success">
                  <p className="mb-0 fw-medium">{salesData[timeFrame].change}</p>
                  <i className="ri-arrow-up-s-line ri-20px"></i>
                </div>
              </div>
            </div>
            <div className="card-body d-flex justify-content-between flex-wrap gap-4">
              <div className="d-flex align-items-center gap-3">
                <div className="avatar">
                  <div className="avatar-initial bg-label-primary rounded">
                    <i className="ri-user-star-line ri-24px"></i>
                  </div>
                </div>
                <div className="card-info">
                  <h5 className="mb-0">{salesData[timeFrame].customers}</h5>
                  <p className="mb-0">New Customers</p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div className="avatar">
                  <div className="avatar-initial bg-label-warning rounded">
                    <i className="ri-pie-chart-2-line ri-24px"></i>
                  </div>
                </div>
                <div className="card-info">
                  <h5 className="mb-0">{salesData[timeFrame].profit}</h5>
                  <p className="mb-0">Total Profit</p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div className="avatar">
                  <div className="avatar-initial bg-label-info rounded">
                    <i className="ri-arrow-left-right-line ri-24px"></i>
                  </div>
                </div>
                <div className="card-info">
                  <h5 className="mb-0">{salesData[timeFrame].transactions}</h5>
                  <p className="mb-0">New Transactions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
   

        
              <div className="col-lg-3 col-sm-6">
                <div className="card h-100">
                  <div className="row">
                    <div className="col-6">
                      <div className="card-body">
                        <div className="card-info mb-5">
                          <h6 className="mb-2 text-nowrap">Policies</h6>
                          <div className="badge bg-label-primary rounded-pill lh-xs">Year of 2025</div>
                        </div>
                        <div className="d-flex align-items-center">
                          <h4 className="mb-0 me-2">8.14k</h4>
                          <p className="mb-0 text-success">+15.6%</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-6 text-end d-flex align-items-end">
                      <div className="card-body pb-0 pt-7">
                        <img
                          src="/assets/img/illustrations/card-ratings-illustration.png"
                          alt="Ratings"
                          className="img-fluid"
                          width="95" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
      

     
              <div className="col-lg-3 col-sm-6">
                <div className="card h-100">
                  <div className="row">
                    <div className="col-6">
                      <div className="card-body">
                        <div className="card-info mb-5">
                          <h6 className="mb-2 text-nowrap">Premium</h6>
                          <div className="badge bg-label-primary rounded-pill lh-xs">Year of 2025</div>
                        </div>
                        <div className="d-flex align-items-center">
                          <h4 className="mb-0 me-2">5M</h4>
                          
                    
                        </div>
                      </div>
                    </div>
                    <div className="col-6 text-end d-flex align-items-end">
                      <div className="card-body pb-0 pt-7">
                        <img
                          src="/assets/img/illustrations/card-session-illustration.png"
                          alt="Ratings"
                          className="img-fluid"
                          width="81" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
   

              <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
                <div className="card h-100">
                  <div className="card-header d-flex justify-content-between">
                    <div>
                      <h5 className="card-title mb-1">Product Performance</h5>
                      <p className="card-subtitle mb-0">12% increase in this month</p>
                    </div>
                    <div className="dropdown">
                      <button
                        className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                        type="button"
                        id="deliveryPerformance"
                        data-bs-toggle="dropdown"
                        aria-haspopup="true"
                        aria-expanded="false">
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
                      <li className="d-flex mb-6 pb-1">
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-primary"
                            ><i className="ri-gift-line ri-24px"></i></span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Private Motor </h6>
                            <small className="text-success fw-normal d-block">
                              <i className="ri-arrow-up-s-line ri-24px"></i>
                              25.8%
                            </small>
                          </div>
                          <div className="user-progress">
                            <h6 className="mb-0">10k</h6>
                          </div>
                        </div>
                      </li>
                      <li className="d-flex mb-6 pb-1">
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-info"
                            ><i className="ri-car-line ri-24px"></i></span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Property</h6>
                            <small className="text-success fw-normal d-block">
                              <i className="ri-arrow-up-s-line ri-24px"></i>
                              4.3%
                            </small>
                          </div>
                          <div className="user-progress">
                            <h6 className="mb-0">5k</h6>
                          </div>
                        </div>
                      </li>
                      <li className="d-flex mb-6 pb-1">
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-success"
                            ><i className="ri-check-line text-success ri-24px"></i></span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Health</h6>
                            <small className="text-danger fw-normal d-block">
                              <i className="ri-arrow-down-s-line ri-24px"></i>
                              12.5
                            </small>
                          </div>
                          <div className="user-progress">
                            <h6 className="mb-0">15k</h6>
                          </div>
                        </div>
                      </li>
                      <li className="d-flex mb-6 pb-1">
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-warning"
                            ><i className="ri-home-line ri-24px"></i></span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Buglary</h6>
                            <small className="text-success fw-normal d-block">
                              <i className="ri-arrow-up-s-line ri-24px"></i>
                              35.6%
                            </small>
                          </div>
                          <div className="user-progress">
                            <h6 className="mb-0">95%</h6>
                          </div>
                        </div>
                      </li>
                      <li className="d-flex mb-6 pb-1">
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-secondary"
                            ><i className="ri-timer-line ri-24px"></i></span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Health</h6>
                            <small className="text-danger fw-normal d-block">
                              <i className="ri-arrow-down-s-line ri-24px"></i>
                              2.15
                            </small>
                          </div>
                          <div className="user-progress">
                            <h6 className="mb-0">2.5 Days</h6>
                          </div>
                        </div>
                      </li>
                      <li className="d-flex">
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-danger"
                            ><i className="ri-user-line ri-24px"></i></span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Non-Life</h6>
                            <small className="text-success fw-normal d-block">
                              <i className="ri-arrow-up-s-line ri-24px"></i>
                              5.7%
                            </small>
                          </div>
                          <div className="user-progress">
                            <h6 className="mb-0">4.5/5</h6>
                          </div>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
           
              <TopPerformingAgents agentsData={agentsData} infoType="Brokers"/>

              <div className="col-md-6 col-xxl-4 order-0 order-xxl-4">
    <div className="card h-100">
      <div className="card-header d-flex justify-content-between">
        <div className="card-title mb-0">
          <h5 className="m-0 me-2">Policies Overview</h5>
          <span className="text-body mb-0">{getPoliciesSoldCount()} Policies Sold</span>
        </div>
        <div className="dropdown">
          <button
            className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
            type="button"
            id="policyTypeDropdown"
            data-bs-toggle="dropdown"
            aria-haspopup="true"
            aria-expanded="false">
            {policyType === 'individual' ? 'Individual' : 'Corporate'}
          </button>
          <div className="dropdown-menu dropdown-menu-end" aria-labelledby="policyTypeDropdown">
            <a 
              className="dropdown-item" 
              
              onClick={() => handlePolicyTypeChange('individual')}>
              Individual
            </a>
            <a 
              className="dropdown-item" 
              
              onClick={() => handlePolicyTypeChange('corporate')}>
              Corporate
            </a>
          </div>
        </div>
      </div>
      <div className="card-body p-0">
        <div className="nav-align-top">
          <ul className="nav nav-tabs nav-fill" role="tablist">
            <li className="nav-item">
              <button
                type="button"
                className="nav-link active"
                role="tab"
                data-bs-toggle="tab"
                data-bs-target="#navs-justified-new"
                aria-controls="navs-justified-new"
                aria-selected="true">
                New Policies
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link"
                role="tab"
                data-bs-toggle="tab"
                data-bs-target="#navs-justified-link-preparing"
                aria-controls="navs-justified-link-preparing"
                aria-selected="false">
                Expiring
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link"
                role="tab"
                data-bs-toggle="tab"
                data-bs-target="#navs-justified-link-shipping"
                aria-controls="navs-justified-link-shipping"
                aria-selected="false">
                Expired
              </button>
            </li>
          </ul>
          <div className="tab-content border-0 pb-0 px-6 mx-1">
            <div className="tab-pane fade show active" id="navs-justified-new" role="tabpanel">
              <ul className="timeline mb-0">
                {policies[policyType].map((policy, index) => (
                  <li key={index} className="timeline-item ps-6 border-left-dashed">
                    <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                      <i className="ri-checkbox-circle-line ri-20px"></i>
                    </span>
                    <div className="timeline-event ps-1">
                      <div className="timeline-header">
                        <small className="text-success text-uppercase">{policy.receiver}</small>
                      </div>
                      <h6 className="my-50">{policy.sender}</h6>
                      <p className="mb-0 small">{policy.address}</p>
                      <p className="mb-0 small"><i>{policy.date}</i></p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-1 border-light border-top border-dashed mb-2"></div>
            </div>
            <div className="tab-pane fade" id="navs-justified-link-preparing" role="tabpanel">
              {/* You can populate expiring policies here */}
            </div>
            <div className="tab-pane fade" id="navs-justified-link-shipping" role="tabpanel">
              {/* You can populate expired policies here */}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
      
           
            </div>

            
            <div className="row g-6">
           
            <div className="col-xl-6">
                <div className="card h-100">
                  <div className="card-header d-flex justify-content-between">
                    <div>
                      <h5 className="card-title mb-1">Unbalanced Premiums</h5>
                      <p className="card-subtitle mb-0"></p>
                    </div>
                    <div className="dropdown">
                      <button
                        className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                        type="button"
                        id="earningReportsTabsId"
                        data-bs-toggle="dropdown"
                        aria-haspopup="true"
                        aria-expanded="false">
                        <i className="ri-more-2-line ri-20px"></i>
                      </button>
                      <div className="dropdown-menu dropdown-menu-end" aria-labelledby="earningReportsTabsId">
                        <a className="dropdown-item" >View More</a>
                     
                      </div>
                    </div>
                  </div>
             
                  <div className="tab-content p-0">
                    <div className="tab-pane fade show active" id="navs-orders-id-1" role="tabpanel">
                      <div className="table-responsive text-nowrap">
                        <table className="table border-top">
                          <thead>
                            <tr>
                              <th className="bg-transparent border-bottom">Full Name</th>
                              <th className="text-start bg-transparent border-bottom">Policy No</th>
                              <th className="text-start bg-transparent border-bottom">Premium</th>
                              <th className="bg-transparent border-bottom">Paid</th>
                              <th className="text-start bg-transparent border-bottom">balance</th>
                           
                              <th className="text-start bg-transparent border-bottom">Type</th>
                            </tr>
                          </thead>
                          <tbody className="table-border-bottom-0">
                            <tr>
                              <td>
                               Tedella Technologies
                            
                              </td>
                              <td>
                          
                               POL-AB123-7890
                              </td>
                              <td className="text-start">
                               5m
                              </td>
                              <td className="text-start">
                               1m
                              </td>
                              <td className="text-start fw-medium">4m</td>
                              <td className="text-success fw-medium text-start">Corporate</td>
                            </tr>
                            <tr>
                              <td>
                               Dailypurse Limited
                              </td>
                              <td>
                          
                              POL-XY456-2345
                         </td>
                              <td className="text-start">
                              15m
                              </td>
                              <td className="text-start">
                               5m
                              </td>
                              <td className="text-start fw-medium">10m</td>
                              <td className="text-success fw-medium text-start">Corporate</td>
                            </tr>
                            <tr>
                              <td>
                                Ndubueze Victor
                              </td>
                              <td>
                          
                              POL-CD789-5678
                     </td>
                          <td className="text-start">
                          150k
                          </td>
                              <td className="text-start">
                                100k
                              </td>
                              <td className="text-start fw-medium">50k</td>
                              <td className="text-warning fw-medium text-start">Individual</td>
                            </tr>
                            <tr>
                              <td>
                                Anthony Joshua
                              </td>
                              <td>
                          
                              POL-EF012-1234
                 </td>
                      <td className="text-start">
                      500k
                      </td>
                              <td className="text-start">
                               200k
                              </td>
                              <td className="text-start fw-medium">300k</td>
                              <td className="text-warning fw-medium text-start">Individual</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="tab-pane fade" id="navs-orders-id-2" role="tabpanel">
                      <div className="table-responsive text-nowrap">
                        <table className="table border-top">
                          <thead>
                            <tr>
                              <th className="bg-transparent border-bottom">Image</th>
                              <th className="bg-transparent border-bottom">Name</th>
                              <th className="text-center bg-transparent border-bottom">Status</th>
                              <th className="text-center bg-transparent border-bottom">Revenue</th>
                              <th className="text-center bg-transparent border-bottom">Profit</th>
                            </tr>
                          </thead>
                          <tbody className="table-border-bottom-0">
                            <tr>
                              <td>
                                <img
                                  src="/assets/img/products/apple-mac-mini.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>Oil and Gas</td>
                              <td className="text-start">
                                <div className="badge bg-label-primary rounded-pill">80k</div>
                              </td>
                              <td className="text-start fw-medium">500k</td>
                              <td className="text-danger fw-medium text-start">Corporate</td>
                            </tr>
                            <tr>
                              <td>
                                <img
                                  src="/assets/img/products/hp-envy-x360.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>Motor</td>
                              <td className="text-start">
                                <div className="badge bg-label-info rounded-pill">Processing</div>
                              </td>
                              <td className="text-start fw-medium">5000</td>
                              <td className="text-success fw-medium text-start">New</td>
                            </tr>
                            <tr>
                              <td>
                               
                              </td>
                              <td>Life</td>
                              <td className="text-start">
                                <div className="badge bg-label-success rounded-pill">Processed</div>
                              </td>
                              <td className="text-start fw-medium">5000</td>
                              <td className="text-danger fw-medium text-start">New</td>
                            </tr>
                            <tr>
                              <td>
                             
                              </td>
                              <td>Fire</td>
                              <td className="text-start">
                                <div className="badge bg-label-danger rounded-pill">Processing</div>
                              </td>
                              <td className="text-center fw-medium">5000</td>
                              <td className="text-danger fw-medium text-start">Renewal</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                   
                  </div>
                </div>
              </div>
           
          

           
              <div className="col-xl-6">
                <div className="card h-100">
                  <div className="card-header d-flex justify-content-between">
                    <div>
                      <h5 className="card-title mb-1">Brokers</h5>
                      <p className="card-subtitle mb-0"></p>
                    </div>
                    <div className="dropdown">
                      <button
                        className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                        type="button"
                        id="earningReportsTabsId"
                        data-bs-toggle="dropdown"
                        aria-haspopup="true"
                        aria-expanded="false">
                        <i className="ri-more-2-line ri-20px"></i>
                      </button>
                      <div className="dropdown-menu dropdown-menu-end" aria-labelledby="earningReportsTabsId">
                        <a className="dropdown-item" >View More</a>
                     
                      </div>
                    </div>
                  </div>
             
                  <div className="tab-content p-0">
                    <div className="tab-pane fade show active" id="navs-orders-id-1" role="tabpanel">
                      <div className="table-responsive text-nowrap">
                        <table className="table border-top">
                          <thead>
                            <tr>
                              <th className="bg-transparent border-bottom">Full Name</th>
                              <th className="bg-transparent border-bottom">Policies</th>
                              <th className="text-end bg-transparent border-bottom">Premium</th>
                           
                              <th className="text-end bg-transparent border-bottom">Type</th>
                            </tr>
                          </thead>
                          <tbody className="table-border-bottom-0">
                            <tr>
                              <td>
                               Adeola Taiwo
                              </td>
                            
                              <td className="text-end">
                               1m
                              </td>
                              <td className="text-end fw-medium">100k</td>
                              <td className="text-success fw-medium text-end">Corporate</td>
                            </tr>
                            <tr>
                              <td>
                                Olukoya Taiwo
                              </td>
                       
                              <td className="text-end">
                              5m
                              </td>
                              <td className="text-end fw-medium">500k</td>
                              <td className="text-success fw-medium text-end">Corporate</td>
                            </tr>
                            <tr>
                              <td>
                                Ndubueze Victor
                              </td>
                         
                              <td className="text-end">
                                100k
                              </td>
                              <td className="text-end fw-medium">5k</td>
                              <td className="text-warning fw-medium text-end">Individual</td>
                            </tr>
                            <tr>
                              <td>
                                Anthony Joshua
                              </td>
                        
                              <td className="text-end">
                               200k
                              </td>
                              <td className="text-end fw-medium">20k</td>
                              <td className="text-warning fw-medium text-end">Individual</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="tab-pane fade" id="navs-orders-id-2" role="tabpanel">
                      <div className="table-responsive text-nowrap">
                        <table className="table border-top">
                          <thead>
                            <tr>
                              <th className="bg-transparent border-bottom">Image</th>
                              <th className="bg-transparent border-bottom">Name</th>
                              <th className="text-end bg-transparent border-bottom">Status</th>
                              <th className="text-end bg-transparent border-bottom">Revenue</th>
                              <th className="text-end bg-transparent border-bottom">Profit</th>
                            </tr>
                          </thead>
                          <tbody className="table-border-bottom-0">
                            <tr>
                              <td>
                                <img
                                  src="/assets/img/products/apple-mac-mini.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>Oil and Gas</td>
                              <td className="text-end">
                                <div className="badge bg-label-primary rounded-pill">80k</div>
                              </td>
                              <td className="text-end fw-medium">500k</td>
                              <td className="text-danger fw-medium text-end">Corporate</td>
                            </tr>
                            <tr>
                              <td>
                                <img
                                  src="/assets/img/products/hp-envy-x360.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>Motor</td>
                              <td className="text-end">
                                <div className="badge bg-label-info rounded-pill">Processing</div>
                              </td>
                              <td className="text-end fw-medium">5000</td>
                              <td className="text-success fw-medium text-end">New</td>
                            </tr>
                            <tr>
                              <td>
                               
                              </td>
                              <td>Life</td>
                              <td className="text-end">
                                <div className="badge bg-label-success rounded-pill">Processed</div>
                              </td>
                              <td className="text-end fw-medium">5000</td>
                              <td className="text-danger fw-medium text-end">New</td>
                            </tr>
                            <tr>
                              <td>
                             
                              </td>
                              <td>Fire</td>
                              <td className="text-end">
                                <div className="badge bg-label-danger rounded-pill">Processing</div>
                              </td>
                              <td className="text-end fw-medium">5000</td>
                              <td className="text-danger fw-medium text-end">Renewal</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="tab-pane fade" id="navs-orders-id-3" role="tabpanel">
                      <div className="table-responsive text-nowrap">
                        <table className="table border-top">
                          <thead>
                            <tr>
                              <th className="bg-transparent border-bottom">Full Name</th>
                              <th className="bg-transparent border-bottom">Department</th>
                              <th className="text-end bg-transparent border-bottom">Year to Date</th>
                              <th className="text-end bg-transparent border-bottom">Month to Date</th>
                              <th className="text-end bg-transparent border-bottom">Type</th>
                            </tr>
                          </thead>
                          <tbody className="table-border-bottom-0">
                            <tr>
                              <td>
                               
                              </td>
                              <td>Sony Play Station 5</td>
                              <td className="text-end">
                                <div className="badge bg-label-info rounded-pill">In Draft</div>
                              </td>
                              <td className="text-end fw-medium">$5</td>
                              <td className="text-success fw-medium text-end">+5%</td>
                            </tr>
                            <tr>
                              <td>
                                <img
                                  src="../../assets/img/products/xbox-series-x.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>XBOX Series X</td>
                              <td className="text-end">
                                <div className="badge bg-label-primary rounded-pill">Out of Stock</div>
                              </td>
                              <td className="text-end fw-medium">$5,576</td>
                              <td className="text-danger fw-medium text-end">-24%</td>
                            </tr>
                            <tr>
                              <td>
                                <img
                                  src="../../assets/img/products/nintendo-switch.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>Nintendo Switch</td>
                              <td className="text-end">
                                <div className="badge bg-label-warning rounded-pill">Upcoming</div>
                              </td>
                              <td className="text-end fw-medium">$2,857</td>
                              <td className="text-success fw-medium text-end">+5%</td>
                            </tr>
                            <tr>
                              <td>
                                <img
                                  src="../../assets/img/products/sup-game-box-400.png"
                                  alt="Mobile"
                                  width="34"
                                  height="34"
                                  className="rounded" />
                              </td>
                              <td>SUP Game Box 400</td>
                              <td className="text-end">
                                <div className="badge bg-label-success rounded-pill">In Stock</div>
                              </td>
                              <td className="text-end fw-medium">$850</td>
                              <td className="text-danger fw-medium text-end">-12%</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
           
            {/*Initiated Policies*/}
            
              
          
            <div className="row g-6">
           
           <div className="col-xl-6">
               <div className="card h-100">
                 <div className="card-header d-flex justify-content-between">
                   <div>
                     <h5 className="card-title mb-1">Initiated Policies</h5>
                     <p className="card-subtitle mb-0"></p>
                   </div>
                   <div className="dropdown">
                     <button
                       className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                       type="button"
                       id="earningReportsTabsId"
                       data-bs-toggle="dropdown"
                       aria-haspopup="true"
                       aria-expanded="false">
                       <i className="ri-more-2-line ri-20px"></i>
                     </button>
                     <div className="dropdown-menu dropdown-menu-end" aria-labelledby="earningReportsTabsId">
                       <a className="dropdown-item" >View More</a>
                    
                     </div>
                   </div>
                 </div>
            
                 <div className="tab-content p-0">
                   <div className="tab-pane fade show active" id="navs-orders-id-1" role="tabpanel">
                     <div className="table-responsive text-nowrap">
                       <table className="table border-top">
                         <thead>
                           <tr>
                             <th className="bg-transparent border-bottom">Full Name</th>
                             <th className="text-start bg-transparent border-bottom">Policy</th>
                             <th className="text-start bg-transparent border-bottom">Amount</th>
                             <th className="bg-transparent border-bottom">Status</th>
                             <th className="text-start bg-transparent border-bottom">Approved Amount</th>
                          
                             <th className="text-start bg-transparent border-bottom">Type</th>
                           </tr>
                         </thead>
                         <tbody className="table-border-bottom-0">
                           <tr>
                             <td>
                              Geoglobe Services
                           
                             </td>
                             <td>
                         Comprehensive Motor
                              
                             </td>
                             <td className="text-start">
                              5m
                             </td>
                             <td className="text-start">
                             Pending
                             </td>
                             <td className="text-start fw-medium"></td>
                             <td className="text-success fw-medium text-start">Corporate</td>
                           </tr>
                           <tr>
                             <td>
                              Laboyo Foods
                             </td>
                             <td>
                         
                          Third Party Motor
                        </td>
                             <td className="text-start">
                             200k
                             </td>
                             <td className="text-start">
                              Processing
                             </td>
                             <td className="text-start fw-medium"></td>
                             <td className="text-success fw-medium text-start">Corporate</td>
                           </tr>
                           <tr>
                             <td>
                               Radisson Blu
                             </td>
                             <td>
                         Buglary
                             
                    </td>
                         <td className="text-start">
                         150k
                         </td>
                             <td className="text-start">
                               Pending
                             </td>
                             <td className="text-start fw-medium"></td>
                             <td className="text-warning fw-medium text-start">Corporate</td>
                           </tr>
                           <tr>
                             <td>
                               Anthony Joshua
                             </td>
                             <td>
                         
                             Buglary
                </td>
                     <td className="text-start">
                     500k
                     </td>
                             <td className="text-start">
                             Pending
                             </td>
                             <td className="text-start fw-medium"></td>
                             <td className="text-warning fw-medium text-start">Individual</td>
                           </tr>
                         </tbody>
                       </table>
                     </div>
                   </div>
                   <div className="tab-pane fade" id="navs-orders-id-2" role="tabpanel">
                     <div className="table-responsive text-nowrap">
                       <table className="table border-top">
                         <thead>
                           <tr>
                             <th className="bg-transparent border-bottom">Image</th>
                             <th className="bg-transparent border-bottom">Name</th>
                             <th className="text-center bg-transparent border-bottom">Status</th>
                             <th className="text-center bg-transparent border-bottom">Revenue</th>
                             <th className="text-center bg-transparent border-bottom">Profit</th>
                           </tr>
                         </thead>
                         <tbody className="table-border-bottom-0">
                           <tr>
                             <td>
                               <img
                                 src="/assets/img/products/apple-mac-mini.png"
                                 alt="Mobile"
                                 width="34"
                                 height="34"
                                 className="rounded" />
                             </td>
                             <td>Oil and Gas</td>
                             <td className="text-start">
                               <div className="badge bg-label-primary rounded-pill">80k</div>
                             </td>
                             <td className="text-start fw-medium">500k</td>
                             <td className="text-danger fw-medium text-start">Corporate</td>
                           </tr>
                           <tr>
                             <td>
                               <img
                                 src="/assets/img/products/hp-envy-x360.png"
                                 alt="Mobile"
                                 width="34"
                                 height="34"
                                 className="rounded" />
                             </td>
                             <td>Motor</td>
                             <td className="text-start">
                               <div className="badge bg-label-info rounded-pill">Processing</div>
                             </td>
                             <td className="text-start fw-medium">5000</td>
                             <td className="text-success fw-medium text-start">New</td>
                           </tr>
                           <tr>
                             <td>
                              
                             </td>
                             <td>Life</td>
                             <td className="text-start">
                               <div className="badge bg-label-success rounded-pill">Processed</div>
                             </td>
                             <td className="text-start fw-medium">5000</td>
                             <td className="text-danger fw-medium text-start">New</td>
                           </tr>
                           <tr>
                             <td>
                            
                             </td>
                             <td>Fire</td>
                             <td className="text-start">
                               <div className="badge bg-label-danger rounded-pill">Processing</div>
                             </td>
                             <td className="text-center fw-medium">5000</td>
                             <td className="text-danger fw-medium text-start">Renewal</td>
                           </tr>
                         </tbody>
                       </table>
                     </div>
                   </div>
                  
                 </div>
               </div>
             </div>
          
         

          
             <div className="col-xl-6">
               <div className="card h-100">
                 <div className="card-header d-flex justify-content-between">
                   <div>
                     <h5 className="card-title mb-1">Support/Tickets</h5>
                     <p className="card-subtitle mb-0"></p>
                   </div>
                   <div className="dropdown">
                     <button
                       className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                       type="button"
                       id="earningReportsTabsId"
                       data-bs-toggle="dropdown"
                       aria-haspopup="true"
                       aria-expanded="false">
                       <i className="ri-more-2-line ri-20px"></i>
                     </button>
                     <div className="dropdown-menu dropdown-menu-end" aria-labelledby="earningReportsTabsId">
                       <a className="dropdown-item" >View More</a>
                    
                     </div>
                   </div>
                 </div>
            
                 <div className="tab-content p-0">
                   <div className="tab-pane fade show active" id="navs-orders-id-1" role="tabpanel">
                     <div className="table-responsive text-nowrap">
                       <table className="table border-top">
                         <thead>
                           <tr>
                             <th className="bg-transparent border-bottom">Full Name</th>
                             <th className="bg-transparent border-bottom">Policies</th>
                             <th className="text-end bg-transparent border-bottom">Issue</th>
                          
                             <th className="text-end bg-transparent border-bottom">Status</th>
                           </tr>
                         </thead>
                         <tbody className="table-border-bottom-0">
                           <tr>
                             <td>
                             
                             </td>
                           
                             <td className="text-end">
                            
                             </td>
                             <td className="text-end fw-medium"></td>
                             <td className="text-success fw-medium text-end"></td>
                           </tr>
                           <tr>
                             <td>
                             
                             </td>
                      
                             <td className="text-end">
                            
                             </td>
                             <td className="text-end fw-medium"></td>
                             <td className="text-success fw-medium text-end"></td>
                           </tr>
                           <tr>
                             <td>
                               
                             </td>
                        
                             <td className="text-end">
                               
                             </td>
                             <td className="text-end fw-medium"></td>
                             <td className="text-warning fw-medium text-end"></td>
                           </tr>
                           <tr>
                             <td>
                             
                             </td>
                       
                             <td className="text-end">
                         
                             </td>
                             <td className="text-end fw-medium"></td>
                             <td className="text-warning fw-medium text-end"></td>
                           </tr>
                         </tbody>
                       </table>
                     </div>
                   </div>
                   
                   <div className="tab-pane fade" id="navs-orders-id-3" role="tabpanel">
                     <div className="table-responsive text-nowrap">
                       <table className="table border-top">
                         <thead>
                           <tr>
                             <th className="bg-transparent border-bottom">Full Name</th>
                             <th className="bg-transparent border-bottom">Department</th>
                             <th className="text-end bg-transparent border-bottom">Year to Date</th>
                             <th className="text-end bg-transparent border-bottom">Month to Date</th>
                             <th className="text-end bg-transparent border-bottom">Type</th>
                           </tr>
                         </thead>
                         <tbody className="table-border-bottom-0">
                           <tr>
                             <td>
                              
                             </td>
                             <td>Sony Play Station 5</td>
                             <td className="text-end">
                               <div className="badge bg-label-info rounded-pill">In Draft</div>
                             </td>
                             <td className="text-end fw-medium">$5</td>
                             <td className="text-success fw-medium text-end">+5%</td>
                           </tr>
                           <tr>
                             <td>
                               <img
                                 src="../../assets/img/products/xbox-series-x.png"
                                 alt="Mobile"
                                 width="34"
                                 height="34"
                                 className="rounded" />
                             </td>
                             <td>XBOX Series X</td>
                             <td className="text-end">
                               <div className="badge bg-label-primary rounded-pill">Out of Stock</div>
                             </td>
                             <td className="text-end fw-medium">$5,576</td>
                             <td className="text-danger fw-medium text-end">-24%</td>
                           </tr>
                           <tr>
                             <td>
                               <img
                                 src="../../assets/img/products/nintendo-switch.png"
                                 alt="Mobile"
                                 width="34"
                                 height="34"
                                 className="rounded" />
                             </td>
                             <td>Nintendo Switch</td>
                             <td className="text-end">
                               <div className="badge bg-label-warning rounded-pill">Upcoming</div>
                             </td>
                             <td className="text-end fw-medium">$2,857</td>
                             <td className="text-success fw-medium text-end">+5%</td>
                           </tr>
                           <tr>
                             <td>
                               <img
                                 src="../../assets/img/products/sup-game-box-400.png"
                                 alt="Mobile"
                                 width="34"
                                 height="34"
                                 className="rounded" />
                             </td>
                             <td>SUP Game Box 400</td>
                             <td className="text-end">
                               <div className="badge bg-label-success rounded-pill">In Stock</div>
                             </td>
                             <td className="text-end fw-medium">$850</td>
                             <td className="text-danger fw-medium text-end">-12%</td>
                           </tr>
                         </tbody>
                       </table>
                     </div>
                   </div>
                 </div>
               </div>
             </div>
          </div>








              <div className="col-xl-8 col-12">
                <div className="card h-100">
                  <div className="table-responsive rounded-3">
                    <table className="datatables-ecommerce table table-sm table-border-bottom-0">
                      <thead>
                        <tr>
                          <th>Full Name</th>
                          <th>Email</th>
                          <th>Claim Type</th>
                          <th>Claim Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                    </table>
                  </div>
                </div>
              </div>
           

            
              <div className="col-xl-4 col-md-5 order-md-1 order-xl-0">
                <div className="card h-100">
                  <div className="card-header">
                    <div className="d-flex justify-content-between">
                      <h5 className="mb-1">Total Policies Today</h5>
                      <div className="dropdown">
                        <button
                          className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                          type="button"
                          id="visitsByDayDropdown"
                          data-bs-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false">
                          <i className="ri-more-2-line ri-20px"></i>
                        </button>
                        <div className="dropdown-menu dropdown-menu-end" aria-labelledby="visitsByDayDropdown">
                          <a className="dropdown-item" href="javascript:void(0);">Refresh</a>
                          <a className="dropdown-item" href="javascript:void(0);">Update</a>
                          <a className="dropdown-item" href="javascript:void(0);">Share</a>
                        </div>
                      </div>
                    </div>
                    <p className="mb-0 card-subtitle">Total 248.5k </p>
                  </div>
                  <div className="card-body">
                    <div id="visitsByDayChart"></div>
                    <div className="d-flex justify-content-between mt-4">
                      <div>
                        <h6 className="mb-0">Total Claims Today</h6>
                        <p className="mb-0 small">Total 62.4k</p>
                      </div>
                      <div className="avatar">
                        <div className="avatar-initial bg-label-primary rounded">
                          <i className="ri-arrow-right-s-line ri-24px scaleX-n1-rtl"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
       
            </div>
         </div>
</DashboardBrokers>

);
};

export default Brokers;