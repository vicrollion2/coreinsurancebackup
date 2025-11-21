import DashboardAgent from '@components/layoutagents';
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { API_BASE_URL } from "@utils/api";
import ReactPaginate from "react-paginate";

const formatDate = (date) => {
    if (!date) return "N/A";
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const MyReferrals = () => {
    const [referredUsers, setReferredUsers] = useState([]);
    const [agentInfo, setAgentInfo] = useState(null); // To store the agent's own info
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalUsersCount, setTotalUsersCount] = useState(0);
    const [token, setToken] = useState(null);
    const [currentAgentCode, setCurrentAgentCode] = useState(null); // State to store the agent's code
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const itemsPerPage = 10;

    useEffect(() => {
        // Get token and user data from localStorage
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            try {
                const user = JSON.parse(storedUser);
                // Assume the agent_code is directly on the user object
                if (user.agent_code) {
                    setCurrentAgentCode(user.agent_code);
                    // Also set agentInfo for display, if available from stored user
                    setAgentInfo({
                        firstname: user.firstname,
                        lastname: user.lastname,
                        agent_code: user.agent_code,
                    });
                } else {
                    setError("Agent code not found in user data. Please ensure you are logged in as an approved agent.");
                    setLoading(false);
                }
            } catch (e) {
                console.error("Failed to parse user data from local storage:", e);
                setError("Could not retrieve user data from local storage.");
                setLoading(false);
            }
        } else {
            setError("Authentication token or user data not found. Please log in.");
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const loadReferredUsers = async () => {
            if (!token || !currentAgentCode) {
                // Only proceed if we have both token and the agent's code
                if (!currentAgentCode && !error) { // Don't set loading to false if an error already occurred
                    setLoading(false);
                }
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const response = await fetch(
                    `${API_BASE_URL}/admin/agents/${currentAgentCode}/referred-users?page=${currentPage + 1}&per_page=${itemsPerPage}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
                }

                const result = await response.json();

                if (result.success && Array.isArray(result.data)) {
                    setReferredUsers(result.data);
                    // Update agentInfo from the API response for more accurate referral count
                    if (result.agent_info) {
                        setAgentInfo(prev => ({
                            ...prev, // Keep existing info (like name from local storage)
                            total_referrals: result.agent_info.total_referrals // Update total referrals from API
                        }));
                    }
                    setTotalPages(result.pagination.last_page);
                    setTotalUsersCount(result.pagination.total);
                } else {
                    console.error("Invalid API response format for referred users:", result);
                    setReferredUsers([]);
                    setAgentInfo(null);
                    setTotalPages(0);
                    setTotalUsersCount(0);
                    setError("Invalid data format received from API.");
                }
            } catch (err) {
                console.error("Error fetching referred users:", err);
                setReferredUsers([]);
                setAgentInfo(null);
                setTotalPages(0);
                setTotalUsersCount(0);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadReferredUsers();
    }, [token, currentAgentCode, currentPage, itemsPerPage]); // Re-fetch when these dependencies change

    const handlePageClick = ({ selected }) => {
        setCurrentPage(selected);
    };

    if (loading) {
        return <DashboardAgent><p className="p-4">Loading your referrals...</p></DashboardAgent>;
    }

    if (error) {
        return <DashboardAgent><p className="p-4 text-red-500">Error: {error}</p></DashboardAgent>;
    }

   // If agent code is not available after initial load and no error, show a message
if (!currentAgentCode && !error && !loading) {
    return (
      <DashboardAgent>
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="w-16 h-16 text-red-500 mb-4" // Larger size and red color for emphasis
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.305 3.25 1.917 3.25h14.713c1.612 0 2.783-1.75 1.917-3.25L11.917 2.626c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
          <p className="text-lg font-semibold text-gray-700">
            Agent code not found. Please ensure you are logged in as an agent with a referral code.
          </p>
        </div>
      </DashboardAgent>
    );
  }

    return (
        <DashboardAgent>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-3 font-bold text-xl">
                        Your Referrals
                        {agentInfo && ` (${agentInfo.firstname} ${agentInfo.lastname}, Code: ${agentInfo.agent_code})`}
                    </h2>
                    {agentInfo && (agentInfo.total_referrals !== undefined) && (
                        <div className="mb-4">
                            <p><strong>Total Referred Users:</strong> {agentInfo.total_referrals}</p>
                        </div>
                    )}

                    <div className="card shadow-lg rounded-lg mt-4">
                        <div className="card-datatable table-responsive">
                            <table className="datatables-referred-users table table-hover">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th>#</th>
                                        <th>First Name</th>
                                        <th>Last Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Agent Type</th>
                                        <th>Date Registered</th>
                                      
                                    </tr>
                                </thead>
                                <tbody>
                                    {referredUsers.length > 0 ? (
                                        referredUsers.map((user, index) => (
                                            <tr key={user.id}>
                                                <td>{currentPage * itemsPerPage + index + 1}</td>
                                                <td>{user.firstname || "N/A"}</td>
                                                <td>{user.lastname || "N/A"}</td>
                                                <td>{user.email || "N/A"}</td>
                                                <td>{user.phone || "N/A"}</td>
                                            
                                                <td>{user.role_name || "N/A"}</td>
                                                <td>{formatDate(user.created_at)}</td>
                                            
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center text-gray-500 py-4">
                                                You have not referred any users yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-4 flex justify-center">
                            <ReactPaginate
                                previousLabel={"← Previous"}
                                nextLabel={"Next →"}
                                pageCount={totalPages}
                                onPageChange={handlePageClick}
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
        </DashboardAgent>
    );
};

export default MyReferrals;