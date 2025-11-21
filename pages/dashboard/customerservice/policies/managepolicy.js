import DashboardAgent from '@components/layoutagents';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FaEye } from 'react-icons/fa';
import { fetchData, API_BASE_URL } from '@utils/api';
import ReactPaginate from 'react-paginate';

const formatAmount = (value) => {
  if (!value) return 'N/A';
  const num = parseFloat(value);
  if (isNaN(num)) return 'N/A';
  if (num >= 1_000_000) return `₦${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `₦${(num / 1_000).toFixed(1)}k`;
  return `₦${num.toLocaleString()}`;
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const ManagePolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;
  const [totalPolicies, setTotalPolicies] = useState(0);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    setToken(storedToken);
  }, []);

  useEffect(() => {
    const loadPolicies = async () => {
      if (!token) return;

      try {
        const response = await fetch(`${API_BASE_URL}/allagent/managecustomers`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          console.error(`HTTP error! status: ${response.status}`);
          setPolicies([]);
          setTotalPolicies(0);
          return;
        }

        const data = await response.json();
        console.log('API response:', data); // Debug response

        const allPolicies = [];

        // Handle agent_transactions (PolicyPurchase records)
        if (Array.isArray(data.agent_transactions)) {
          const purchasePolicies = data.agent_transactions
            .filter((transaction) => transaction.policy_purchase) // Ensure policy_purchase exists
            .map((transaction) => ({
              ...transaction.policy_purchase,
              policy_type: 'purchase',
            }));
          allPolicies.push(...purchasePolicies);
        }

        // Handle underwriting_policies
        if (Array.isArray(data.underwriting_policies)) {
          allPolicies.push(...data.underwriting_policies.map((p) => ({ ...p, policy_type: 'underwriting' })));
        }

        // Handle extended_policies
        if (Array.isArray(data.extended_policies)) {
          allPolicies.push(...data.extended_policies.map((p) => ({ ...p, policy_type: 'extended' })));
        }

        console.log('Combined policies:', allPolicies); // Debug combined policies
        setPolicies(allPolicies);
        setTotalPolicies(allPolicies.length);
      } catch (error) {
        console.error('Error fetching policies:', error);
        setPolicies([]);
        setTotalPolicies(0);
      }
    };

    loadPolicies();
  }, [token]);

  const filteredPolicies = policies.filter((policy) => {
    const searchString = searchQuery.toLowerCase();
    const customerName = policy.user
      ? `${policy.user.firstname || ''} ${policy.user.lastname || ''}`.trim() || policy.user.company_name || 'N/A'
      : 'N/A';

    const policyValues = [
      customerName,
      policy.policy_no || '',
      policy.naicom_no || '',
      policy.user ? policy.user.user_type : '',
      policy.product ? policy.product.name : '',
      policy.total_price ? policy.total_price.toString() : policy.extended_pricing || '',
      policy.status || '',
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch = searchString === '' || policyValues.includes(searchString);

    const policyStartDate = policy.start_date ? new Date(policy.start_date) : null;
    const policyEndDate = policy.end_date ? new Date(policy.end_date) : null;

    const startFilter = startDate && policyStartDate ? new Date(startDate) <= policyStartDate : true;
    const endFilter = endDate && policyEndDate ? new Date(endDate) >= policyEndDate : true;

    return matchesSearch && startFilter && endFilter;
  });

  const paginatedPolicies = filteredPolicies.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePageClick = ({ selected }) => {
    setCurrentPage(selected);
  };

  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter((part) => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '';

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2 className="mb-3 font-bold text-xl">Manage Policies</h2>
          <div className="mb-3">
            <strong>Total Policies: {totalPolicies}</strong> (Filtered: {filteredPolicies.length})
          </div>

          <div className="card shadow-lg rounded-lg p-4 mb-4">
            <div className="mb-3">
              <label className="block text-sm font-semibold">Search by</label>
              <input
                type="text"
                className="form-control w-full mt-1"
                placeholder="Search by Name, Policy No, NAICOM No, Product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <hr className="my-3 border-gray-300" />

            <div className="row col-md-12">
              <div className="col-md-6 mb-2">
                <label className="block text-sm font-medium">Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="col-md-6 mb-2">
                <label className="block text-sm font-medium">End Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="card shadow-lg rounded-lg mt-4">
            <div className="card-datatable table-responsive">
              <table className="datatables-policies table table-hover">
                <thead className="bg-gray-100">
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Policy No</th>
                    <th>NAICOM No</th>
                    <th>User Type</th>
                    <th>Coverage Type</th>
                    <th>Amount</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th>Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPolicies.length > 0 ? (
                    paginatedPolicies.map((policy, index) => {
                      const customerName = policy.user
                        ? `${policy.user.firstname || ''} ${policy.user.lastname || ''}`.trim() || policy.user.company_name || 'N/A'
                        : 'N/A';

                      return (
                        <tr key={`${policy.policy_type}-${policy.id}`}>
                          <td>{currentPage * itemsPerPage + index + 1}</td>
                          <td>
                            <Link href={`${modulePath}/customers/${policy.user?.id || ''}`} passHref legacyBehavior>
                              <a className="text-blue-500 hover:underline cursor-pointer">{customerName}</a>
                            </Link>
                          </td>
                          <td>{policy.policy_no || 'N/A'}</td>
                          <td>{policy.naicom_no || 'N/A'}</td>
                          <td>{policy.user ? policy.user.user_type : 'N/A'}</td>
                          <td>{policy.product ? policy.product.name : 'N/A'}</td>
                          <td>{formatAmount(policy.total_price || policy.extended_pricing)}</td>
                          <td>{formatDate(policy.start_date)}</td>
                          <td>{formatDate(policy.end_date)}</td>
                          <td>
                            <span
                              className={`badge ${
                                policy.status === 'active'
                                  ? 'bg-success'
                                  : policy.status === 'pending'
                                  ? 'bg-warning'
                                  : 'bg-danger'
                              }`}
                            >
                              {policy.status}
                            </span>
                          </td>
                          <td>
                            <span className="capitalize">{policy.policy_type}</span>
                          </td>
                          <td>
                            <Link
                              href={`/dashboard/agents/policies/mainpolicies/${policy.policy_type}/${policy.policy_no}`}
                              passHref
                              legacyBehavior
                            >
                              <a>
                                <FaEye className="text-blue-500 cursor-pointer" title="View Policy Details" />
                              </a>
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="12" className="text-center text-gray-500 py-4">
                        No policies found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {filteredPolicies.length > itemsPerPage && (
            <div className="mt-4 flex justify-center">
              <ReactPaginate
                previousLabel={'← Previous'}
                nextLabel={'Next →'}
                pageCount={Math.ceil(filteredPolicies.length / itemsPerPage)}
                onPageChange={handlePageClick}
                containerClassName={'pagination flex space-x-2'}
                pageClassName={'px-3 py-1 border rounded-md cursor-pointer'}
                activeClassName={'bg-blue-500 text-white'}
                previousClassName={'px-3 py-1 border rounded-md cursor-pointer'}
                nextClassName={'px-3 py-1 border rounded-md cursor-pointer'}
              />
            </div>
          )}
        </div>
      </div>
    </DashboardAgent>
  );
};

export default ManagePolicies;