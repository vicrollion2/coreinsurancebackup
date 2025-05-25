import DashboardLayout from "@components/layout";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { fetchData } from "@utils/api";
import ReactPaginate from "react-paginate";

const formatAmount = (value) => {
  if (!value) return "N/A";
  const num = parseFloat(value);
  if (isNaN(num)) return "N/A";
  if (num >= 1_000_000) return `₦${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `₦${(num / 1_000).toFixed(1)}k`;
  return `₦${num.toLocaleString()}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";
  const d = new Date(date);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ManagePolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    const loadPolicies = async () => {
      try {
        const response = await fetchData("policy-purchases");
        if (response && Array.isArray(response)) {
          setPolicies(response);
        } else {
          console.error("Invalid API response format:", response);
          setPolicies([]);
        }
      } catch (error) {
        console.error("Error fetching policies:", error);
        setPolicies([]);
      }
    };
    loadPolicies();
  }, []);

  const filteredPolicies = policies.filter((policy) => {
    const searchString = searchQuery.toLowerCase();
    const customerName = policy.user
      ? `${policy.user.firstname || ""} ${policy.user.lastname || ""}`.trim() || policy.user.company_name || "N/A"
      : "N/A";
    const agentFullName = policy.agent
      ? `${policy.agent.firstname || ""} ${policy.agent.lastname || ""}`.trim() || "N/A"
      : "N/A";

    const policyValues = [
      customerName,
      agentFullName, // Include agent's full name in search
      policy.policy_no,
      policy.naicom_no,
      policy.user ? policy.user.user_type : "",
      policy.cover ? policy.cover.cover_type : "",
      policy.total_price ? policy.total_price.toString() : "",
      policy.status,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchString === "" || policyValues.includes(searchString);
    const policyStartDate = new Date(policy.start_date);
    const policyEndDate = new Date(policy.end_date);
    const startFilter = startDate ? new Date(startDate) <= policyStartDate : true;
    const endFilter = endDate ? new Date(endDate) >= policyEndDate : true;

    return matchesSearch && startFilter && endFilter;
  });

  const paginatedPolicies = filteredPolicies.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  // Get the absolute path
  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2 className="mb-3 font-bold text-xl">Manage Policies</h2>
          <div className="mb-3">
            <strong>Total Policies: {filteredPolicies.length}</strong>
          </div>

          <div className="card shadow-lg rounded-lg p-4 mb-4">
            {/* Search by Section */}
            <div className="mb-3">
              <label className="block text-sm font-semibold">Search by</label>
              <input
                type="text"
                className="form-control w-full mt-1"
                placeholder="Search by Name, Policy No, NAICOM No..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Divider Line */}
            <hr className="my-3 border-gray-300" />

            {/* Search Filters */}

            <div className="row col-md-12">
              <div className="col-md-6">
                <label className="block text-sm font-medium">Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="col-md-6">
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

          {/* Policies Table */}
          <div className="card shadow-lg rounded-lg mt-4">
            <div className="card-datatable table-responsive">
              <table className="datatables-policies table table-hover">
                <thead className="bg-gray-100">
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Agent</th> {/* New Agent Column */}
                    <th>Policy No</th>
                    <th>NAICOM No</th>
                    <th>User Type</th>
                    <th>Coverage Type</th>
                    <th>Amount</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPolicies.length > 0 ? (
                    paginatedPolicies.map((policy, index) => {
                      const customerName = policy.user
                        ? `${policy.user.firstname || ""} ${policy.user.lastname || ""}`.trim() || policy.user.company_name || "N/A"
                        : "N/A";
                      const agentFullName = policy.agent
                        ? `${policy.agent.firstname || ""} ${policy.agent.lastname || ""}`.trim() || "N/A"
                        : "N/A";

                      return (
                        <tr key={policy.id}>
                          <td>{currentPage * itemsPerPage + index + 1}</td>
                          <td>
                            {policy.user ? (
                              <Link href={`${modulePath}/customers/${policy.user.id}?customerId=${policy.user.id}`} passHref legacyBehavior>
                            
                                <a className="text-blue-500 hover:underline cursor-pointer">
                                  {customerName}
                                </a>
                              </Link>
                            ) : (
                              customerName
                            )}
                          </td>
                          <td>
                            {policy.agent ? (
                              <Link href={`${modulePath}/agents/${policy.agent.id}`} passHref legacyBehavior>
                                <a className="text-blue-500 hover:underline cursor-pointer">
                                  {agentFullName}
                                </a>
                              </Link>
                            ) : (
                              "N/A"
                            )}
                          </td>
                          <td>{policy.policy_no || "N/A"}</td>
                          <td>{policy.naicom_no || "N/A"}</td>
                          <td>{policy.user ? policy.user.user_type : "N/A"}</td>
                          <td>{policy.cover ? policy.cover.cover_type : "N/A"}</td>
                          <td>{formatAmount(policy.total_price)}</td>
                          <td>{formatDate(policy.start_date)}</td>
                          <td>{formatDate(policy.end_date)}</td>
                          <td>
                            <span
                              className={`badge ${
                                policy.status === "active" ? "bg-success" : "bg-danger"
                              }`}
                            >
                              {policy.status}
                            </span>
                          </td>
                          <td>
                            <Link href={`policydetails?policyNo=${policy.policy_no}`}>
                              <FaEye className="text-blue-500 cursor-pointer" />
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

          {/* Pagination */}
          {filteredPolicies.length > itemsPerPage && (
            <div className="mt-4 flex justify-center">
              <ReactPaginate
                previousLabel={"← Previous"}
                nextLabel={"Next →"}
                pageCount={Math.ceil(filteredPolicies.length / itemsPerPage)}
                onPageChange={({ selected }) => setCurrentPage(selected)}
                containerClassName={"pagination flex space-x-2"}
                pageClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                activeClassName={"bg-blue-500 text-white"}
                previousClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                nextClassName={"px-3 py-1 border rounded-md cursor-pointer"}
              />
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManagePolicies;