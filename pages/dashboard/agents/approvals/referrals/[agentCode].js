import DashboardAgent from '@components/layoutagents';
import Link from "next/link";
import { useRouter } from "next/router";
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

const ReferredUsersList = () => {
    const router = useRouter();
    const { agentCode } = router.query; // Get agentCode from URL
    const [referredUsers, setReferredUsers] = useState([]);
    const [agentInfo, setAgentInfo] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalUsersCount, setTotalUsersCount] = useState(0);
    const [token, setToken] = useState(null);
    const itemsPerPage = 10;

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
    }, []);

    useEffect(() => {
        const loadReferredUsers = async () => {
            if (!token || !agentCode) {
                return;
            }

            try {
                const response = await fetch(
                    `${API_BASE_URL}/admin/agents/${agentCode}/referred-users?page=${currentPage + 1}&per_page=${itemsPerPage}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    console.error(`HTTP error! status: ${response.status}`);
                    setReferredUsers([]);
                    setAgentInfo(null);
                    setTotalPages(0);
                    setTotalUsersCount(0);
                    return;
                }

                const result = await response.json();

                if (result.success && Array.isArray(result.data)) {
                    setReferredUsers(result.data);
                    setAgentInfo(result.agent_info);
                    setTotalPages(result.pagination.last_page);
                    setTotalUsersCount(result.pagination.total);
                } else {
                    console.error("Invalid API response format for referred users:", result);
                    setReferredUsers([]);
                    setAgentInfo(null);
                    setTotalPages(0);
                    setTotalUsersCount(0);
                }
            } catch (error) {
                console.error("Error fetching referred users:", error);
                setReferredUsers([]);
                setAgentInfo(null);
                setTotalPages(0);
                setTotalUsersCount(0);
            }
        };

        loadReferredUsers();
    }, [token, agentCode, currentPage, itemsPerPage]);

    const handlePageClick = ({ selected }) => {
        setCurrentPage(selected);
    };

    if (!agentCode) {
        return <DashboardAgent><p className="p-4">Loading agent information...</p></DashboardAgent>;
    }

    return (
        <DashboardAgent>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-3 font-bold text-xl">Users Referred by {agentInfo ? `${agentInfo.firstname} ${agentInfo.lastname}` : 'Agent'} (Code: {agentCode})</h2>
                    {agentInfo && (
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
                                    
                                        <th>Date Registered</th>
                                        <th>Actions</th>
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
                                             
                                                <td>{formatDate(user.created_at)}</td>
                                                <td>
                                                <Link href={`/dashboard/agents/approvals/${user.agent_model_id}`}>
                                                        <FaEye className="text-blue-500 cursor-pointer" size={20} />
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center text-gray-500 py-4">
                                                No users referred by this agent.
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

export default ReferredUsersList;