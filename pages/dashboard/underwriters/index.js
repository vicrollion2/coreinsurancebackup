import DashboardAgent from '@components/layoutunderwriter'; // Reusing your layout component
import { PoliciesOverviewCard } from '@components/policies/policycard'; // This might need slight adaptation or a new component
import { HighestSoldPoliciesCard } from '@components/policies/highestsoldpolicies'; // This might need slight adaptation or a new component
import UnderwritingPoliciesTable from '@components/policies/UnderwritingPoliciesTable'; // NEW: Dedicated component for underwriter policies table
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'; // Removed BarChart if not used
import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { FaCircle } from 'react-icons/fa';

import { API_BASE_URL } from "@utils/api";
import { formatAmount } from '@components/formatAmount';

// --- NEW COMPONENT: UnderwritingPoliciesTable ---


const Index = () => {
  const [underwriterData, setUnderwriterData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter for API calls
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
          const token = localStorage.getItem('token'); // Retrieve token

          if (!token) {
              setError('Authentication token not found. Please log in.');
              setLoading(false);
              return;
          }

          // Construct the API URL with the filter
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
          setUnderwriterData(data); // Set the entire response to state

      } catch (err) {
          setError(`An unexpected error occurred: ${err.message}`);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      fetchUnderwriterDashboardData(timeFrameFilter);
  }, [timeFrameFilter]); // Re-fetch data when the filter changes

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
  const PIE_COLORS = ['#FFBB28', '#00C49F', '#FF8042']; // Yellow (Pending), Green (Approved), Orange (Rejected)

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
  }, [underwriterData]); // Dependency array is correct

  // Data for the new "Recent Approvals" card
  const recentApprovals = useMemo(() => {
      if (!underwriterData || !Array.isArray(underwriterData.policies_data)) return [];
      return underwriterData.policies_data
          .filter(policy => policy.status === 'approved')
          .sort((a, b) => new Date(b.date) - new Date(a.date)) // Sort by date descending
          .slice(0, 5); // Get the 5 most recent approvals
  }, [underwriterData]);

  // Data for the new "Latest Invoices" card
  const latestInvoices = useMemo(() => {
      if (!underwriterData || !Array.isArray(underwriterData.policies_data)) return [];
      // Filter for policies that have invoice data and are 'Paid' or 'Pending' (or relevant status)
      return underwriterData.policies_data
          .filter(policy => policy.invoice && (policy.invoice.status === 'Paid' || policy.invoice.status === 'Pending'))
          .sort((a, b) => new Date(b.date) - new Date(a.date)) // Assuming policy.date is close to invoice date for sorting
          .slice(0, 5) // Get the 5 latest relevant invoices
          .map(policy => ({
              invoice_no: policy.invoice.invoice_no || `N/A-${policy.id}`, // Fallback for invoice_no
              customer: policy.customer,
              amount: policy.invoice.amount || 0, // Ensure amount is a number
              status: policy.invoice.status,
              policy_id: policy.id
          }));
  }, [underwriterData]);

  // Simplified transactions for the "Policies Overview Card" (New Submissions)
  const simplifiedTransactionsForCard = useMemo(() => {
      if (!underwriterData || !Array.isArray(underwriterData.policies_data)) {
          return { expired: [], expiring: [], newPolicies: [] };
      }

      const newPoliciesSimplified = []; // All policies from this endpoint are considered "new" from an underwriting processing perspective

      underwriterData.policies_data.forEach((policy) => {
          newPoliciesSimplified.push({
              fullName: policy.customer,
              policyType: policy.type || 'N/A',
              coverName: policy.cover?.name || 'N/A',
              date: policy.date,
              amount: policy.amount,
              status: policy.status
          });
      });

      return {
          expired: [],
          expiring: [],
          newPolicies: newPoliciesSimplified,
      };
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

  // Destructure data with default values to prevent errors if properties are missing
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
                                              <a
                                                  className="dropdown-item"
                                                  href="#"
                                                  key={key}
                                                  onClick={() => setTimeFrameFilter(key)}
                                              >
                                                  {label}
                                              </a>
                                          ))}
                                      </div>
                                  </div>
                              </div>
                              <div className="d-flex align-items-center card-subtitle">
                                  <div className="me-2">Summary for **{timeFrames[timeFrameFilter]}**</div>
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
                                      <a className="dropdown-item" href="#">View Details</a>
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
            // Removed direct label rendering to keep the chart clean, rely on tooltip/legend
            // label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        >
            {policyStatusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
            ))}
        </Pie>
        <Tooltip formatter={(value) => value.toLocaleString()} />
        {/* === START OF FIX === */}
        <Legend
            layout="horizontal" // Arrange items horizontally
            verticalAlign="bottom" // Align legend to the bottom
            align="center" // Center the legend horizontally
            wrapperStyle={{ paddingTop: '20px' }} // Add some padding above the legend if needed
        />
        {/* === END OF FIX === */}
    </PieChart>
</ResponsiveContainer>
                              {/* Removed the manual legend below the chart to avoid duplication */}
                          </div>
                      </div>
                  </div>
              </div>

              <div className="row g-6 mb-6">
                  {/* Product Performance (Underwriter's View) */}
                  <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
                      <div className="card h-100">
                          <div className="card-header d-flex justify-content-between">
                              <div>
                                  <h5 className="card-title mb-1">Product Performance</h5>
                                  <p className="card-subtitle mb-0">
                                      Total Premium Generated (**{timeFrames[timeFrameFilter]}**)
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
                                              <Link href={`/underwriter/products/${product.product_id}`} className="d-flex align-items-center text-decoration-none w-100">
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

                  {/* NEW CARD: Recent Approvals */}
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
                                      <Link className="dropdown-item" href="/underwriter/policies?status=approved">View All Approvals</Link>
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

                  {/* NEW CARD: Latest Invoices */}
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
                                      <Link className="dropdown-item" href="/underwriter/invoices">View All Invoices</Link>
                                  </div>
                              </div>
                          </div>
                          <div className="card-body">
                              {latestInvoices.length > 0 ? (
                                  <ul className="p-0 m-0">
                                      {latestInvoices.map((invoice, index) => (
                                          <li className="d-flex mb-4 pb-1" key={invoice.policy_id || index}> {/* Using policy_id as key for uniqueness */}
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
                                                      <span className={`badge me-1 ${
                                                          invoice.status === 'Paid' ? 'bg-label-success' :
                                                          'bg-label-warning'
                                                      }`}>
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
                      <UnderwritingPoliciesTable policiesData={policies_data} formatAmount={formatAmount} />
                  </div>
              </div>
          </div>
      </DashboardAgent>
  );
};

export default Index;