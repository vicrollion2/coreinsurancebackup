import DashboardAgent from '@components/layoutunderwriter';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { API_BASE_URL } from "@utils/api";
import { getToken, getIsAdmin } from '@utils/auth';
import { formatAmount } from '@components/formatAmount';

// Underwriting Policies Table Component
const UnderwritingPoliciesTable = ({ policiesData, formatAmount, handleAction }) => {
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
      case 'under_review':
      case 'awaiting_approval':
        return 'bg-warning';
      case 'approved':
        return 'bg-success';
      case 'rejected':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0">Underwriting Queue</h5>
        <div className="dropdown">
          <button
            className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
            type="button"
            id="underwritingQueueDropdown"
            data-bs-toggle="dropdown"
            aria-haspopup="true"
            aria-expanded="false"
          >
            <i className="ri-more-2-line ri-20px"></i>
          </button>
          <div className="dropdown-menu dropdown-menu-end">
            <Link className="dropdown-item" href="/dashboard/underwriting/policies">View All Policies</Link>
          </div>
        </div>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Policy No.</th>
                <th>Customer</th>
                <th>Policy Type</th>
                <th>Assurance Types</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {policiesData && policiesData.length > 0 ? (
                policiesData.map((policy) => (
                  <tr key={policy.id}>
                    <td>
                      <span className="fw-semibold">{policy.policyNo}</span>
                    </td>
                    <td>{policy.customer}</td>
                    <td>{policy.type === 'life_assurance' ? 'Life Insurance' : policy.type}</td>
                    <td>
                      {policy.assurance_types && policy.assurance_types.length > 0 ? (
                        policy.assurance_types.map((type, index) => (
                          <span key={index} className="badge bg-primary me-1 mb-1">
                            {type}
                          </span>
                        ))
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td>{formatAmount(policy.amount)}</td>
                    <td>{policy.date}</td>
                    <td>{policy.agent_name || 'N/A'}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(policy.status)}`}>
                        {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div className="btn-group">
                        <Link
                          href={
                            policy.type_of_policy === 'policy_purchase'
                              ? `/dashboard/underwriters/underwriting/policies/${policy.policyNo}`
                              : `/dashboard/underwriters/underwriting/lifeproposal/${policy.policyNo}`
                          }
                          className="btn btn-sm btn-primary"
                        >
                          Review
                        </Link>
                        {policy.type_of_policy === 'life_assurance_proposal' && (
                          <>
                            <button
                              onClick={() => handleAction(policy.policyNo, 'approve')}
                              className="btn btn-sm btn-success"
                              disabled={policy.status !== 'under_review' && policy.status !== 'awaiting_approval'}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleAction(policy.policyNo, 'reject')}
                              className="btn btn-sm btn-danger"
                              disabled={policy.status !== 'under_review' && policy.status !== 'awaiting_approval'}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-4">
                    No policies found in the underwriting queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Index = () => {
  const [underwriterData, setUnderwriterData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [timeFrameFilter, setTimeFrameFilter] = useState("this_week");

  const timeFrames = {
    this_week: "This Week",
    this_month: "This Month",
    last_week: "Last Week",
    this_year: "This Year",
    all_time: "All Time",
  };

  // Fetch data for the underwriter dashboard
  const fetchUnderwriterDashboardData = async (filter) => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      if (!token) {
        setError('Authentication token not found. Please log in.');
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/underwriting-policies?filter=${filter}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to fetch underwriter data: ${errorData.message || response.statusText}`);
      }

      const data = await response.json();
      console.log("Underwriter Dashboard API Response:", data);
      setUnderwriterData(data);
    } catch (err) {
      setError(`An unexpected error occurred: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle Approve/Reject actions
  const handleAction = async (referenceNumber, action) => {
    if (!isAdmin) {
      alert('Only admins can perform this action.');
      return;
    }

    try {
      const token = getToken();
      const response = await fetch(`${API_BASE_URL}/lifeproposals/${referenceNumber}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setUnderwriterData((prev) => ({
        ...prev,
        policies_data: prev.policies_data.map((policy) =>
          policy.policyNo === referenceNumber ? { ...policy, status: data.proposal.status } : policy
        ),
        pending_policies_count:
          action === 'approve' || action === 'reject'
            ? prev.pending_policies_count - 1
            : prev.pending_policies_count,
        approved_policies_count:
          action === 'approve' ? prev.approved_policies_count + 1 : prev.approved_policies_count,
        rejected_policies_count:
          action === 'reject' ? prev.rejected_policies_count + 1 : prev.rejected_policies_count,
      }));
      alert(`Proposal ${action}d successfully.`);
    } catch (error) {
      console.error(`Error ${action}ing proposal:`, error);
      alert(`Failed to ${action} proposal.`);
    }
  };

  useEffect(() => {
    setIsAdmin(getIsAdmin());
    fetchUnderwriterDashboardData(timeFrameFilter);
  }, [timeFrameFilter]);

  // Memoize the data for the Policy Status Pie Chart
  const policyStatusData = useMemo(() => {
    if (!underwriterData) return [];
    return [
      { name: 'Pending', value: underwriterData.pending_policies_count || 0 },
      { name: 'Approved', value: underwriterData.approved_policies_count || 0 },
      { name: 'Rejected', value: underwriterData.rejected_policies_count || 0 },
    ];
  }, [underwriterData]);

  // Colors for the Pie Chart slices (Pending, Approved, Rejected)
  const PIE_COLORS = ['#FFBB28', '#00C49F', '#FF8042'];

  // Memoize the product performance list
  const productPerformanceList = useMemo(() => {
    if (!underwriterData || !Array.isArray(underwriterData.product_performance)) return [];

    const beautifulIcons = [
      "ri-car-line", "ri-home-line", "ri-money-dollar-circle-line", "ri-shield-keyhole-line",
      "ri-shopping-bag-3-line", "ri-heart-line", "ri-trophy-line", "ri-gift-line"
    ];
    const backgroundColors = [
      'bg-label-info', 'bg-label-success', 'bg-label-primary', 'bg-label-warning',
      'bg-label-secondary', 'bg-label-danger', 'bg-label-dark', 'bg-label-primary'
    ];

    return underwriterData.product_performance.map((product, index) => ({
      product_id: product.product_id,
      product_name: product.product_name,
      total_sales: product.total_sales,
      growth: product.growth,
      trend: product.trend,
      icon: beautifulIcons[index % beautifulIcons.length],
      bg: backgroundColors[index % backgroundColors.length],
    }));
  }, [underwriterData]);

  // Data for the Recent Approvals card
  const recentApprovals = useMemo(() => {
    if (!underwriterData || !Array.isArray(underwriterData.policies_data)) return [];
    return underwriterData.policies_data
      .filter(policy => policy.status === 'approved')
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
  }, [underwriterData]);

  // Data for the Latest Invoices card
  const latestInvoices = useMemo(() => {
    if (!underwriterData || !Array.isArray(underwriterData.policies_data)) return [];
    return underwriterData.policies_data
      .filter(policy => policy.invoice && ['Paid', 'Pending', 'N/A'].includes(policy.invoice.status))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
      .map(policy => ({
        invoice_no: policy.invoice.id ? `INV-${policy.invoice.id}` : `N/A-${policy.id}`,
        customer: policy.customer,
        amount: policy.invoice.amount || 0,
        status: policy.invoice.status,
        policy_id: policy.id
      }));
  }, [underwriterData]);

  if (loading) {
    return (
      <DashboardAgent>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="ms-3">Loading underwriter dashboard data...</p>
          </div>
        </div>
      </DashboardAgent>
    );
  }

  if (error) {
    return (
      <DashboardAgent>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="alert alert-danger" role="alert">
            Error: {error}
          </div>
        </div>
      </DashboardAgent>
    );
  }

  const {
    total_policies = 0,
    total_premium = 0,
    pending_policies_count = 0,
    approved_policies_count = 0,
    rejected_policies_count = 0,
    policies_data = [],
  } = underwriterData || {};

  return (
    <DashboardAgent>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row g-6 mb-6">
          {/* Underwriting Pipeline Overview Card */}
          <div className="col-lg-6">
            <div className="card h-100">
              <div className="card-header">
                <div className="d-flex justify-content-between">
                  <h5 className="mb-1">Underwriting Pipeline</h5>
                  <div className="dropdown">
                    <button
                      className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                      type="button"
                      id="pipelineOverviewDropdown"
                      data-bs-toggle="dropdown"
                      aria-haspopup="true"
                      aria-expanded="false"
                    >
                      <i className="ri-more-2-line ri-20px"></i>
                    </button>
                    <div className="dropdown-menu dropdown-menu-end">
                      {Object.entries(timeFrames).map(([key, label]) => (
                        <button
                          className="dropdown-item"
                          key={key}
                          onClick={() => setTimeFrameFilter(key)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center card-subtitle">
                  <div className="me-2">Summary for {timeFrames[timeFrameFilter]}</div>
                </div>
              </div>
              <div className="card-body d-flex justify-content-between flex-wrap gap-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar">
                    <div className="avatar-initial bg-label-primary rounded">
                      <i className="ri-folder-open-line ri-24px"></i>
                    </div>
                  </div>
                  <div className="card-info">
                    <h5 className="mb-0">{total_policies}</h5>
                    <p className="mb-0">Total Policies</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar">
                    <div className="avatar-initial bg-label-warning rounded">
                      <i className="ri-hourglass-line ri-24px"></i>
                    </div>
                  </div>
                  <div className="card-info">
                    <h5 className="mb-0">{pending_policies_count}</h5>
                    <p className="mb-0">Pending Review</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar">
                    <div className="avatar-initial bg-label-success rounded">
                      <i className="ri-check-line ri-24px"></i>
                    </div>
                  </div>
                  <div className="card-info">
                    <h5 className="mb-0">{approved_policies_count}</h5>
                    <p className="mb-0">Approved Policies</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar">
                    <div className="avatar-initial bg-label-danger rounded">
                      <i className="ri-close-line ri-24px"></i>
                    </div>
                  </div>
                  <div className="card-info">
                    <h5 className="mb-0">{rejected_policies_count}</h5>
                    <p className="mb-0">Rejected Policies</p>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar">
                    <div className="avatar-initial bg-label-info rounded">
                      <i className="ri-wallet-line ri-24px"></i>
                    </div>
                  </div>
                  <div className="card-info">
                    <h5 className="mb-0">{formatAmount(total_premium)}</h5>
                    <p className="mb-0">Total Premium</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Policy Status Breakdown Pie Chart */}
          <div className="col-lg-6">
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Policy Status Breakdown</h5>
                <div className="dropdown">
                  <button
                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                    type="button"
                    id="policyStatusChartDropdown"
                    data-bs-toggle="dropdown"
                    aria-haspopup="true"
                    aria-expanded="false"
                  >
                    <i className="ri-more-2-line ri-20px"></i>
                  </button>
                  <div className="dropdown-menu dropdown-menu-end">
                    <Link className="dropdown-item" href="/dashboard/underwriting/policies">View Details</Link>
                  </div>
                </div>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={policyStatusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      labelLine={false}
                    >
                      {policyStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => value.toLocaleString()} />
                    <Legend
                      layout="horizontal"
                      verticalAlign="bottom"
                      align="center"
                      wrapperStyle={{ paddingTop: '20px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-6 mb-6">
          {/* Product Performance */}
          <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between">
                <div>
                  <h5 className="card-title mb-1">Product Performance</h5>
                  <p className="card-subtitle mb-0">
                    Total Premium Generated ({timeFrames[timeFrameFilter]})
                  </p>
                </div>
                <div className="dropdown">
                  <button
                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                    type="button"
                    id="productPerformanceDropdown"
                    data-bs-toggle="dropdown"
                    aria-haspopup="true"
                    aria-expanded="false"
                  >
                    {timeFrames[timeFrameFilter]} <i className="ri-arrow-down-s-line ri-20px"></i>
                  </button>
                  <div className="dropdown-menu dropdown-menu-end">
                    {Object.entries(timeFrames).map(([key, label]) => (
                      <button
                        key={key}
                        className="dropdown-item"
                        onClick={() => setTimeFrameFilter(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="card-body">
                {productPerformanceList.length > 0 ? (
                  <ul className="p-0 m-0">
                    {productPerformanceList.map((product, index) => (
                      <li className="d-flex mb-6 pb-1" key={index}>
                        <Link href={`/dashboard/underwriting/products/${product.product_id}`} className="d-flex align-items-center text-decoration-none w-100">
                          <div className="avatar flex-shrink-0 me-3">
                            <span className={`avatar-initial rounded-3 ${product.bg}`}>
                              <i className={`${product.icon} ri-24px`}></i>
                            </span>
                          </div>
                          <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                            <div className="me-2">
                              <h6 className="mb-0 fw-normal">{product.product_name}</h6>
                              <small className={`fw-normal d-block ${product.trend === "up" ? "text-success" : "text-danger"}`}>
                                <i className={`ri-arrow-${product.trend}-s-line ri-24px`}></i>
                                {product.growth}
                              </small>
                            </div>
                            <div className="user-progress">
                              <h6 className="mb-0">{formatAmount(product.total_sales)}</h6>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No product performance data available for this period.</p>
                )}
              </div>
            </div>
          </div>

          {/* Recent Approvals Card */}
          <div className="col-lg-6 col-xxl-4">
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between">
                <h5 className="card-title mb-1">Recent Approvals</h5>
                <div className="dropdown">
                  <button
                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                    type="button"
                    id="recentApprovalsDropdown"
                    data-bs-toggle="dropdown"
                    aria-haspopup="true"
                    aria-expanded="false"
                  >
                    <i className="ri-more-2-line ri-20px"></i>
                  </button>
                  <div className="dropdown-menu dropdown-menu-end">
                    <Link className="dropdown-item" href="/dashboard/underwriting/policies?status=approved">View All Approvals</Link>
                  </div>
                </div>
              </div>
              <div className="card-body">
                {recentApprovals.length > 0 ? (
                  <ul className="p-0 m-0">
                    {recentApprovals.map((policy) => (
                      <li className="d-flex mb-4 pb-1" key={policy.id}>
                        <div className="avatar flex-shrink-0 me-3">
                          <span className="avatar-initial rounded-3 bg-label-success">
                            <i className="ri-check-line ri-24px"></i>
                          </span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">{policy.customer}</h6>
                            <small className="text-muted">{policy.type} - {policy.product}</small>
                          </div>
                          <div className="user-progress">
                            <small className="d-block text-muted">{policy.date}</small>
                            <h6 className="mb-0">{formatAmount(policy.amount)}</h6>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No recent approvals found.</p>
                )}
              </div>
            </div>
          </div>

          {/* Latest Invoices Card */}
          <div className="col-lg-6 col-xxl-4">
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between">
                <h5 className="card-title mb-1">Latest Invoices</h5>
                <div className="dropdown">
                  <button
                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                    type="button"
                    id="latestInvoicesDropdown"
                    data-bs-toggle="dropdown"
                    aria-haspopup="true"
                    aria-expanded="false"
                  >
                    <i className="ri-more-2-line ri-20px"></i>
                  </button>
                  <div className="dropdown-menu dropdown-menu-end">
                    <Link className="dropdown-item" href="/dashboard/underwriting/invoices">View All Invoices</Link>
                  </div>
                </div>
              </div>
              <div className="card-body">
                {latestInvoices.length > 0 ? (
                  <ul className="p-0 m-0">
                    {latestInvoices.map((invoice, index) => (
                      <li className="d-flex mb-4 pb-1" key={invoice.policy_id || index}>
                        <div className="avatar flex-shrink-0 me-3">
                          <span className={`avatar-initial rounded-3 ${invoice.status === 'Paid' ? 'bg-label-success' : 'bg-label-warning'}`}>
                            <i className={`ri-${invoice.status === 'Paid' ? 'check-double-line' : 'time-line'} ri-24px`}></i>
                          </span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0 fw-normal">Invoice #{invoice.invoice_no}</h6>
                            <small className="text-muted">For {invoice.customer}</small>
                          </div>
                          <div className="user-progress">
                            <span className={`badge me-1 ${invoice.status === 'Paid' ? 'bg-label-success' : 'bg-label-warning'}`}>
                              {invoice.status}
                            </span>
                            <h6 className="mb-0">{formatAmount(invoice.amount)}</h6>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No recent invoice data found.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-6">
          {/* Underwriting Queue - Detailed Table */}
          <div className="col-12">
            <UnderwritingPoliciesTable
              policiesData={policies_data}
              formatAmount={formatAmount}
              handleAction={handleAction}
            />
          </div>
        </div>
      </div>
    </DashboardAgent>
  );
};

export default Index;