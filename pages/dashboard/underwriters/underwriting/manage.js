import DashboardLayout from "@components/layoutunderwriter";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react"; // Added useCallback
import { FaEye } from "react-icons/fa";
import { fetchData } from "@utils/api";
import ReactPaginate from "react-paginate";
import { API_BASE_URL } from "@utils/api"; // Ensure API_BASE_URL is imported

// Utility functions (can be imported if already defined elsewhere)
const formatAmount = (value) => {
  if (value === null || value === undefined || isNaN(parseFloat(value))) return "N/A";
  const num = parseFloat(value);
  if (num >= 1_000_000) return `₦${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `₦${(num / 1_000).toFixed(1)}k`;
  return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ManagePolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // State for status filter

  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // --- Backend Fetching Function (Memoized) ---
  const loadPolicies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        setError('Authentication token not found. Please log in.');
        setLoading(false);
        return;
      }

      // Construct query parameters for backend filters
      const params = new URLSearchParams();
      if (statusFilter) {
        params.append('status', statusFilter);
      }
      if (startDate) {
        params.append('start_date', startDate);
      }
      if (endDate) {
        params.append('end_date', endDate);
      }

      const queryString = params.toString();
      const url = `${API_BASE_URL}/underwriting-policies${queryString ? `?${queryString}` : ''}`;

      // Use native fetch to explicitly control headers, or ensure fetchData supports it
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to fetch policies: ${errorData.message || response.statusText}`);
      }

      const data = await response.json();
      console.log("API Response for Manage Policies:", data);

      if (data && Array.isArray(data.policies_data)) {
        setPolicies(data.policies_data);
      } else if (data && Array.isArray(data)) {
        // Fallback for direct array response, if policies_data isn't always present
        setPolicies(data);
      } else {
        console.warn("Unexpected response format or no policies_data array:", data);
        setPolicies([]);
      }
    } catch (err) {
      console.error("Error fetching policies:", err);
      setError(`Failed to load policies: ${err.message}. Please try again.`);
      setPolicies([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, startDate, endDate]); // Dependencies for re-fetching

  // --- Trigger Fetch on Filter Change ---
  useEffect(() => {
    loadPolicies();
    setCurrentPage(0); // Reset pagination whenever backend filters change
  }, [loadPolicies]); // Depends on the memoized loadPolicies function

  // --- Client-Side Search Filtering ---
  // This now only filters by searchQuery as other filters are handled by the backend
  const filteredPolicies = policies.filter((policy) => {
    const searchLower = searchQuery.toLowerCase();

    const customerName = policy.customer
      ? policy.customer.toLowerCase()
      : (policy.user
          ? `${policy.user.firstname || ""} ${policy.user.lastname || ""}`.trim() || policy.user.company_name || ""
          : ""
        ).toLowerCase();

    const policyValues = [
      customerName,
      policy.policyNo || "",
      policy.product || "",
      policy.type || "",
      policy.id?.toString() || "",
    ].join(" ").toLowerCase();

    return searchLower === "" || policyValues.includes(searchLower);
  });

  // --- Pagination Logic ---
  const pageCount = Math.ceil(filteredPolicies.length / itemsPerPage);
  const offset = currentPage * itemsPerPage;
  const paginatedPolicies = filteredPolicies.slice(offset, offset + itemsPerPage);

  const handlePageClick = (event) => {
    setCurrentPage(event.selected);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading policies...</span>
          </div>
          <p className="mt-3">Loading policies...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2 className="mb-3 font-bold text-xl">Manage Underwriting Policies</h2>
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
                placeholder="Search by Customer, Policy No, Product, Type, ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(0); // Reset to first page on new client-side search
                }}
              />
            </div>

            {/* Divider Line */}
            <hr className="my-3 border-gray-300" />

            {/* Backend-Driven Filters */}
            <div className="row g-3">
              <div className="col-md-4">
                <label className="block text-sm font-medium">Status</label>
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    // loadPolicies() will be triggered by useEffect dependency
                  }}
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  {/* Add other relevant statuses here if your API supports them */}
                </select>
              </div>
              <div className="col-md-4">
                <label className="block text-sm font-medium">Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    // loadPolicies() will be triggered by useEffect dependency
                  }}
                />
              </div>
              <div className="col-md-4">
                <label className="block text-sm font-medium">End Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    // loadPolicies() will be triggered by useEffect dependency
                  }}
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
                    <th>Policy No</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Premium</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPolicies.length > 0 ? (
                    paginatedPolicies.map((policy, index) => {
                      const customerName = policy.customer || (policy.user ? `${policy.user.firstname || ""} ${policy.user.lastname || ""}`.trim() || policy.user.company_name || "N/A" : "N/A");

                      return (
                        <tr key={policy.id}>
                          <td>{offset + index + 1}</td>
                          <td>{customerName}</td>
                          <td>{policy.policyNo || "N/A"}</td>
                          <td>{policy.product || "N/A"}</td>
                          <td>{policy.type || "N/A"}</td>
                          <td>{formatAmount(policy.amount)}</td>
                          <td>
                            <span
                              className={`badge ${
                                policy.status === "pending" ? "bg-label-warning" :
                                policy.status === "approved" ? "bg-label-success" :
                                policy.status === "rejected" ? "bg-label-danger" :
                                "bg-label-secondary"
                              }`}
                            >
                              {policy.status || "N/A"}
                            </span>
                          </td>
                          <td>{formatDate(policy.date)}</td>
                          <td>
                            <Link href={`/underwriter/policies/${policy.id}`}>
                              <FaEye className="text-primary cursor-pointer text-lg" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="9" className="text-center text-gray-500 py-4">
                        No policies found for your criteria.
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
                pageCount={pageCount}
                onPageChange={handlePageClick}
                containerClassName={"pagination flex space-x-2"}
                pageClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                activeClassName={"bg-blue-500 text-white"}
                previousClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                nextClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                disabledClassName={"opacity-50 cursor-not-allowed"}
              />
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManagePolicies;