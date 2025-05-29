import { useState, useEffect } from 'react';
import { useRouter } from 'next/router'; // Import useRouter
import EditUserModal from '@components/customers/editusermodal';
import UpgradePlanModal from '@components/customers/upgradeplan';
import DashboardLayout from '@components/layout'; 

// This function will handle the customer data update from the URL query params
const CustomerDetailsPage = () => {
  const [customer, setCustomer] = useState(null);
  const [isEditUserModalOpen, setEditUserModalOpen] = useState(false);
  const [isUpgradePlanModalOpen, setUpgradePlanModalOpen] = useState(false);


  const router = useRouter();
  const { query } = router; // Get the query params from the URL

  // Update customer data once the router is ready
  useEffect(() => {
    if (query.id) {
      const fetchedCustomerData = {
        id: query.id,
        name: query.name,
        username: query.customerId,
        email: `${query.customerId}@example.com`, // Example email
        avatar: "/assets/img/avatars/1.png", // Placeholder avatar
        orders: 3,
        spent: query.totalAmount,
        status: "Active",
        contact: "+1 234 567 890",
        state: query.state || "Unknown",
        createdAt: new Date().toISOString(),
      };
      setCustomer(fetchedCustomerData);
    }
  }, [query]);

  const customerData = {
    accountBalance: 2345,
    loyaltyStatus: "Platinum member",
    pointsToNextTier: 3000,
    wishlistItems: 15,
    couponsAvailable: 21,
    orders: [
      {
        orderId: "PN004",
        date: "2025-05-05",
        status: "Active",
        policyType:"Motor",
        spent: "Third Party",
      },
      {
        orderId: "PN002",
        date: "2025-01-01",
        status: "Expiring",
        policyType:"Motor",
        spent: "Comprehensive",
      },
      {
        orderId: "PN005",
        date: "2024-12-20",
        status: "Expired",
        policyType:"Motor",
        spent: "Comprehensive",
      },
    ],
  };




  const toggleUpgradePlanModal = () => {
    setUpgradePlanModalOpen(!isUpgradePlanModalOpen);
  };

  const toggleEditUserModal = () => {
    setIsEditUserModalOpen((prevState) => !prevState);
  };

  if (!customer) {
    return <p>Loading customer data...</p>;
  }

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="d-flex flex-column flex-sm-row align-items-center justify-content-sm-between mb-6 text-center text-sm-start gap-2">
            <div className="mb-2 mb-sm-0">
              <h4 className="mb-1">Customer ID #{customer.id}</h4>
              <p className="mb-0">{new Date(customer.createdAt).toLocaleString()}</p>
            </div>
            <button type="button" className="btn btn-outline-danger delete-customer">
              Delete Customer
            </button>
          </div>

          <div className="row">
            {/* Customer-detail Sidebar */}
            <div className="col-xl-4 col-lg-5 col-md-5 order-1 order-md-0">
              <div className="card mb-6">
                <div className="card-body pt-12">
                  <div className="customer-avatar-section">
                    <div className="d-flex align-items-center flex-column">
                      <img
                        className="img-fluid rounded-3 mb-4"
                        src={customer.avatar || "/assets/img/avatars/1.png"}
                        height="120"
                        width="120"
                        alt="User avatar"
                      />
                      <div className="customer-info text-center mb-6">
                        <h5 className="mb-0">{customer.name}</h5>
                        <span>Customer ID #{customer.id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex justify-content-around flex-wrap mb-6 gap-4 gap-md-3 gap-lg-4">
                    <div className="d-flex align-items-center gap-4 me-5">
                      <div className="avatar">
                        <div className="avatar-initial rounded-3 bg-label-primary">
                          <i className="ri-shopping-cart-line ri-24px"></i>
                        </div>
                      </div>
                      <div>
                        <h5 className="mb-0">{customer.orders}</h5>
                        <span>Policies</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-4">
                      <div className="avatar">
                        <div className="avatar-initial rounded-3 bg-label-primary">
                          <i className="ri-money-dollar-circle-line ri-24px"></i>
                        </div>
                      </div>
                      <div>
                        <h5 className="mb-0">{customer.spent}</h5>
                        <span>Total Policy</span>
                      </div>
                    </div>
                  </div>

                  <div className="info-container">
                    <h5 className="border-bottom text-capitalize pb-4 mt-6 mb-4">Details</h5>
                    <ul className="list-unstyled mb-6">
                      <li className="mb-2">
                        <span className="h6 me-1">Username:</span>
                        <span>{customer.username}</span>
                      </li>
                      <li className="mb-2">
                        <span className="h6 me-1">Email:</span>
                        <span>{customer.email}</span>
                      </li>
                      <li className="mb-2">
                        <span className="h6 me-1">Status:</span>
                        <span className={`badge ${customer.status === 'Active' ? 'bg-label-success' : 'bg-label-danger'} rounded-pill`}>
                          {customer.status}
                        </span>
                      </li>
                      <li className="mb-2">
                        <span className="h6 me-1">Contact:</span>
                        <span>{customer.contact}</span>
                      </li>
                      <li className="mb-2">
                        <span className="h6 me-1">State:</span>
                        <span>{customer.state}</span>
                      </li>
                    </ul>
                    <div className="d-flex justify-content-center">
                      <button
                        className="btn btn-primary w-100"
                        onClick={toggleEditUserModal}
                      >
                        Edit Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {/* Plan Card */}
              <div className="card bg-primary">
                <div className="card-body">
                  <div className="row justify-content-between mb-4">
                    <div className="col-md-12 col-lg-7 col-xl-12 col-xxl-7 text-center text-lg-start text-xl-center text-xxl-start order-1 order-lg-0 order-xl-1 order-xxl-0">
                      <h5 className="card-title text-white text-nowrap mb-4">Initiate Claim</h5>
                      <p className="card-text text-white">
                        Initiate a claim for any of your policies.
                      </p>
                    </div>
                    <span className="col-md-12 col-lg-5 col-xl-12 col-xxl-5 text-center text-lg-end text-xl-center text-xxl-end mx-auto mx-md-0 mb-2">
                      <img src="/assets/img/illustrations/rocket.png" className="w-px-75 m-2" alt="3dRocket" />
                    </span>
                  </div>
                  <button
                    className="btn btn-white text-primary w-100 fw-medium shadow-sm"
                    onClick={toggleUpgradePlanModal}
                  >
                    Initiate
                  </button>
                </div>
              </div>
            </div>

            {/* Customer Content */}
            <div className="col-xl-8 col-lg-7 col-md-7 order-0 order-md-1">
              {/* Customer Pills */}
              <div className="nav-align-top">
                <ul className="nav nav-pills flex-column flex-md-row mb-6 row-gap-2">
                  <li className="nav-item">
                    <a className="nav-link active" href="javascript:void(0);">
                      <i className="ri-group-line me-2"></i>Overview
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" href="app-ecommerce-customer-details-security.html">
                      <i className="ri-lock-2-line me-2"></i>Policies
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" href="app-ecommerce-customer-details-billing.html">
                      <i className="ri-map-pin-line me-2"></i>Claims
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" href="app-ecommerce-customer-details-notifications.html">
                      <i className="ri-notification-4-line me-2"></i>Tickets
                    </a>
                  </li>
                </ul>
              </div>
               {/* Customer Cards (same as before) */}
               <div className="container-xxl flex-grow-1 container-p-y">
      {/* Customer Cards */}
      <div className="row text-nowrap">
        {/* Account Balance Card */}
        <div className="col-md-6 mb-6">
          <div className="card h-100">
            <div className="card-body">
              <div className="card-icon mb-2">
                <div className="avatar">
                  <div className="avatar-initial rounded-3 bg-label-primary">
                    <i className="ri-money-dollar-circle-line ri-24px"></i>
                  </div>
                </div>
              </div>
              <div className="card-info">
                <h5 className="card-title mb-2">Account Balance</h5>
                <div className="d-flex align-items-baseline gap-1">
                  <h5 className="text-primary mb-0">₦{customerData.accountBalance}</h5>
                  <p className="mb-0">Credit Left</p>
                </div>
                <p className="mb-0 text-truncate">Account balance for next purchase</p>
              </div>
            </div>
          </div>
        </div>

        {/* Loyalty Program Card */}
        <div className="col-md-6 mb-6">
          <div className="card">
            <div className="card-body">
              <div className="card-icon mb-2">
                <div className="avatar">
                  <div className="avatar-initial rounded-3 bg-label-success">
                    <i className="ri-gift-line ri-24px"></i>
                  </div>
                </div>
              </div>
              <div className="card-info">
                <h5 className="card-title mb-2">Claims</h5>
                {/*<span className="badge bg-label-success mb-2 rounded-pill">{customerData.loyaltyStatus}</span>*/}
                <h5 className="text-primary mb-0">₦0</h5>
                <p className="mb-0 text-truncate">Total claims for your policies</p>
                {/*<p className="mb-0">{customerData.pointsToNextTier} points to next tier</p>*/}
              </div>
            </div>
          </div>
        </div>

        {/* Wishlist Card */}
        <div className="col-md-6 mb-6">
          <div className="card">
            <div className="card-body">
              <div className="card-icon mb-2">
                <div className="avatar">
                  <div className="avatar-initial rounded-3 bg-label-warning">
                    <i className="ri-star-smile-line ri-24px"></i>
                  </div>
                </div>
              </div>
              <div className="card-info">
                <h5 className="card-title mb-2">Policies</h5>
                <div className="d-flex align-items-baseline gap-1">
                  <h5 className="text-warning mb-0">3</h5>
                  <p className="mb-0">Policies</p>
                </div>
                <p className="mb-0 text-truncate">Total number of policies bought by you.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Coupons Card */}
        <div className="col-md-6 mb-6">
          <div className="card">
            <div className="card-body">
              <div className="card-icon mb-2">
                <div className="avatar">
                  <div className="avatar-initial rounded-3 bg-label-info">
                    <i className="ri-vip-crown-line ri-24px"></i>
                  </div>
                </div>
              </div>
              <div className="card-info">
                <h5 className="card-title mb-2">Tickets</h5>
                <div className="d-flex align-items-baseline gap-1">
                  <h5 className="text-info mb-0">0</h5>
                  <p className="mb-0">Tickets</p>
                </div>
                <p className="mb-0 text-truncate">Total tickets created by you.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/*/ Customer Cards */}

      {/* Invoice Table */}
      <div className="card mb-6">
        <div className="table-responsive mb-4">
          <table className="table datatables-customer-order">
            <thead>
              <tr>
                <th></th>
                
                <th>Policy No</th>
                <th>Date</th>
                <th>Status</th>
                <th>Policy</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customerData.orders.map((order, index) => (
                <tr key={order.orderId}>
                  <td>{index + 1}</td>
                  <td>{order.orderId}</td>
                  <td>{order.date}</td>
                  <td>
  <span
    className={`badge ${
      order.status === "Active"
        ? "bg-label-success"
        : order.status === "Expiring"
        ? "bg-label-warning"
        : order.status === "Expired"
        ? "bg-label-danger"
        : ""
    } rounded-pill`}
  >
    {order.status}
  </span>
</td>

                  <td>{order.policyType}</td>
                  <td>{order.spent}</td>
                  <td>
                    <button className="btn btn-info">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/*/ Invoice Table */}
    </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        <EditUserModal
          isOpen={isEditUserModalOpen}
          toggle={toggleEditUserModal}
          customer={customer}
        />
        
      </div>
    </DashboardLayout>
  );
};

export default CustomerDetailsPage;
