

const HeadOfDeptDashboards = ({ ticketsOverview, awaitingResponse, awaitingFeedback }) => {
  return (
<div className="container-xxl flex-grow-1 container-p-y">
              <div className="row g-6 mb-6">
           
                <div className="col-lg-6">
                  <div className="card h-100">
                    <div className="card-header">
                      <div className="d-flex justify-content-between">
                        <h5 className="mb-1">Tickets Overview</h5>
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
                            <a className="dropdown-item" href="#">Refresh</a>
                            <a className="dropdown-item" href="#">Share</a>
                            <a className="dropdown-item" href="#">Update</a>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center card-subtitle">
                        <div className="me-2">{ticketsOverview.totalTickets}</div>
                        <div className="d-flex align-items-center text-success">
                          <p className="mb-0 fw-medium">+18%</p>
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
                          <h5 className="mb-0">{ticketsOverview.pending}</h5>
                          <p className="mb-0">Pending</p>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <div className="avatar">
                          <div className="avatar-initial bg-label-warning rounded">
                            <i className="ri-pie-chart-2-line ri-24px"></i>
                          </div>
                        </div>
                        <div className="card-info">
                          <h5 className="mb-0">{ticketsOverview.processing}</h5>
                          <p className="mb-0">Processing</p>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <div className="avatar">
                          <div className="avatar-initial bg-label-info rounded">
                            <i className="ri-arrow-left-right-line ri-24px"></i>
                          </div>
                        </div>
                        <div className="card-info">
                          <h5 className="mb-0">{ticketsOverview.completed}</h5>
                          <p className="mb-0">Completed</p>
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
                            <h6 className="mb-2 text-nowrap">Awaiting Staff Response</h6>
                            <div className="badge bg-label-primary rounded-pill lh-xs"></div>
                          </div>
                          <div className="d-flex align-items-center">
                            <h4 className="mb-0 me-2">{awaitingResponse.count}</h4>
                            <p className="mb-0 text-success">{awaitingResponse.percentageChange}</p>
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
                            <h6 className="mb-2 text-nowrap">Awaiting Customer Feedback</h6>
                            <div className="badge bg-label-success rounded-pill lh-xs"></div>
                          </div>
                          <div className="d-flex align-items-center">
                            <h4 className="mb-0 me-2">{awaitingFeedback.count}</h4>
                            <p className="mb-0 text-danger">{awaitingFeedback.percentageChange}</p>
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
     

        
             
              </div>
              <div className="row g-6">
             
                <div className="col-12 col-md-7 col-xl-6 order-md-2 order-xl-0">
                  <div className="card h-100">
                    <div className="card-header">
                      <div className="d-flex justify-content-between">
                        <h5 className="mb-0">Ticket Status</h5>
                      </div>
                    </div>
                    <div className="card-body pt-4">
                      <ul className="timeline card-timeline mb-0">
                        <li className="timeline-item timeline-item-transparent">
                          <span className="timeline-point timeline-point-primary"></span>
                          <div className="timeline-event">
                            <div className="timeline-header mb-3">
                              <h6 className="mb-0">Policy number not gotten after renewing policy</h6>
                              <small className="text-muted">12 min ago</small>
                            </div>
                            <p className="mb-2">I need my Policy Number please - Chika Odogwu</p>
                            <div className="d-flex align-items-center mb-1">
                              <div className="badge bg-lighter rounded-3">
                                <img src="/assets//img/icons/misc/pdf.png" alt="img" width="15" className="me-2" />
                                <span className="h6 mb-0 text-body">invoices.pdf</span>
                              </div>
                            </div>
                          </div>
                        </li>
                        <li className="timeline-item timeline-item-transparent">
                          <span className="timeline-point timeline-point-success"></span>
                          <div className="timeline-event">
                            <div className="timeline-header mb-3">
                              <h6 className="mb-0">Provide me with current status of my claim</h6>
                              <small className="text-muted">45 min ago</small>
                            </div>
                            <p className="mb-2"></p>
                            <div className="d-flex justify-content-between flex-wrap gap-2">
                              <div className="d-flex flex-wrap align-items-center">
                                <div className="avatar avatar-sm me-2">
                                  <img src="/assets/img/avatars/1.png" alt="Avatar" className="rounded-circle" />
                                </div>
                                <div>
                                  <p className="mb-0 small fw-medium">Lester McCarthy (Client)</p>
                                  <small></small>
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                        <li className="timeline-item timeline-item-transparent">
                          <span className="timeline-point timeline-point-info"></span>
                          <div className="timeline-event">
                            <div className="timeline-header mb-3">
                              <h6 className="mb-0">Help me generate an invoice to make payment</h6>
                              <small className="text-muted">2 Day Ago</small>
                            </div>
                            <p className="mb-2">Invoice generation on new policy</p>
                            <ul className="list-group list-group-flush">
                              <li
                                className="list-group-item d-flex justify-content-between align-items-center flex-wrap border-top-0 p-0">
                                <div className="d-flex flex-wrap align-items-center">
                                  <ul className="list-unstyled users-list d-flex align-items-center avatar-group m-0 me-2">
                                    <li
                                      data-bs-toggle="tooltip"
                                      data-popup="tooltip-custom"
                                      data-bs-placement="top"
                                      title="Vinnie Mostowy"
                                      className="avatar pull-up">
                                      <img className="rounded-circle" src="/assets/img/avatars/5.png" alt="Avatar" />
                                    </li>
                                    <li
                                      data-bs-toggle="tooltip"
                                      data-popup="tooltip-custom"
                                      data-bs-placement="top"
                                      title="Allen Rieske"
                                      className="avatar pull-up">
                                      <img className="rounded-circle" src="/assets/img/avatars/12.png" alt="Avatar" />
                                    </li>
                                    <li
                                      data-bs-toggle="tooltip"
                                      data-popup="tooltip-custom"
                                      data-bs-placement="top"
                                      title="Julee Rossignol"
                                      className="avatar pull-up">
                                      <img className="rounded-circle" src="/assets/img/avatars/6.png" alt="Avatar" />
                                    </li>
                                    <li className="avatar">
                                      <span
                                        className="avatar-initial rounded-circle pull-up text-heading"
                                        data-bs-toggle="tooltip"
                                        data-bs-placement="bottom"
                                        title="3 more"
                                        >+3</span>
                                    </li>
                                  </ul>
                                </div>
                              </li>
                            </ul>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
            

             
                <div className="col-xl-6">
                  <div className="card h-100">
                    <div className="card-header d-flex justify-content-between">
                      <div>
                        <h5 className="card-title mb-1">Latest Tickets on Policies</h5>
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
                          <a className="dropdown-item" href="javascript:void(0);">View More</a>
                          <a className="dropdown-item" href="javascript:void(0);">Delete</a>
                        </div>
                      </div>
                    </div>
                    <div className="card-body pb-0">
                     
                    </div>
                    <div className="tab-content p-0">
                      <div className="tab-pane fade show active" id="navs-orders-id-1" role="tabpanel">
                        <div className="table-responsive text-nowrap">
                          <table className="table border-top">
                            <thead>
                              <tr>
                                <th className="bg-transparent border-bottom">Client</th>
                                <th className="bg-transparent border-bottom">Issues</th>
                                <th className="text-end bg-transparent border-bottom">Status</th>
                             
                                <th className="text-end bg-transparent border-bottom">Type</th>
                              </tr>
                            </thead>
                            <tbody className="table-border-bottom-0">
                              <tr>
                                <td>
                                 Adeola Taiwo
                                </td>
                                <td>Motor</td>
                                <td className="text-end">
                                  <div className="badge bg-label-primary rounded-pill">Processed</div>
                                </td>
                                <td className="text-end fw-medium"></td>
                                <td className="text-success fw-medium text-end">Renewal</td>
                              </tr>
                              <tr>
                                <td>
                                  Olukoya Taiwo
                                </td>
                                <td>Problem processing payment</td>
                                <td className="text-end">
                                  <div className="badge bg-label-success rounded-pill">Processing</div>
                                </td>
                              
                                <td className="text-danger fw-medium text-end">New</td>
                              </tr>
                              <tr>
                                <td>
                                  Ndubueze Victor
                                </td>
                                <td>Health</td>
                                <td className="text-end">
                                  <div className="badge bg-label-warning rounded-pill">Expiring</div>
                                </td>
                                <td className="text-end fw-medium"></td>
                                <td className="text-success fw-medium text-end">Expiring</td>
                              </tr>
                              <tr>
                                <td>
                                  Anthony Joshua
                                </td>
                                <td>Invoice not generating on Mobile App</td>
                                <td className="text-end">
                                  <div className="badge bg-label-success rounded-pill">Expired</div>
                                </td>
                           
                                <td className="text-success fw-medium text-end">Expired</td>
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
                                <td>Invoice not generating on Mobile App</td>
                                <td className="text-end">
                                  <div className="badge bg-label-primary rounded-pill">Processed</div>
                                </td>
                               
                                <td className="text-danger fw-medium text-end">Renewal</td>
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
                                <td>Invoice not generating on Mobile App</td>
                                <td className="text-end">
                                  <div className="badge bg-label-info rounded-pill">Processing</div>
                                </td>
                             
                                <td className="text-success fw-medium text-end">New</td>
                              </tr>
                              <tr>
                                <td>
                                 
                                </td>
                                <td>Life</td>
                                <td className="text-end">
                                  <div className="badge bg-label-success rounded-pill">Processed</div>
                                </td>
                               
                                <td className="text-danger fw-medium text-end">New</td>
                              </tr>
                              <tr>
                                <td>
                               
                                </td>
                                <td>Invoice not generating on Mobile App</td>
                                <td className="text-end">
                                  <div className="badge bg-label-danger rounded-pill">Processing</div>
                                </td>
                                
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
                                <th className="bg-transparent border-bottom">Client</th>
                                <th className="bg-transparent border-bottom">Policy</th>
                                <th className="text-end bg-transparent border-bottom">Status</th>
                                <th className="text-end bg-transparent border-bottom">Amount</th>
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
                        <h5 className="mb-1">Tickets Overview Graph</h5>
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
);
  };
export default HeadOfDeptDashboards;