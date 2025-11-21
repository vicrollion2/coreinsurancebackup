import DashboardAgent from '@components/layoutagents'; // Assuming this is your admin layout
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { API_BASE_URL } from "@utils/api"; // Ensure API_BASE_URL is correct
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

const ManageApprovedAgents = () => {
    const [agents, setAgents] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalAgentsCount, setTotalAgentsCount] = useState(0); // Total approved agents
    const [token, setToken] = useState(null);
    const itemsPerPage = 10;

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
    }, []);

    useEffect(() => {
        const loadApprovedAgents = async () => {
            if (!token) {
                return;
            }

            try {
                const response = await fetch(
                    `${API_BASE_URL}/admin/agents/approved-with-referrals?page=${currentPage + 1}&per_page=${itemsPerPage}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    console.error(`HTTP error! status: ${response.status}`);
                    setAgents([]);
                    setTotalPages(0);
                    setTotalAgentsCount(0);
                    return;
                }

                const result = await response.json();

                if (result.success && Array.isArray(result.data)) {
                    setAgents(result.data);
                    setTotalPages(result.pagination.last_page);
                    setTotalAgentsCount(result.pagination.total);
                } else {
                    console.error("Invalid API response format for approved agents:", result);
                    setAgents([]);
                    setTotalPages(0);
                    setTotalAgentsCount(0);
                }
            } catch (error) {
                console.error("Error fetching approved agents:", error);
                setAgents([]);
                setTotalPages(0);
                setTotalAgentsCount(0);
            }
        };

        loadApprovedAgents();
    }, [token, currentPage, itemsPerPage]); // Re-fetch on token or page change

    const filteredAgents = agents.filter((agent) => {
        const searchString = searchQuery.toLowerCase();
        const agentDetails = [
            agent.firstname || "",
            agent.lastname || "",
            agent.phone || "",
            agent.email || "",
            agent.agent_code || "", // Include agent code in search
            agent.role_name  || ""
        ].join(" ").toLowerCase();
        return searchString === "" || agentDetails.includes(searchString);
    });

    const handlePageClick = ({ selected }) => {
        setCurrentPage(selected);
    };

    return (
        <DashboardAgent>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-3 font-bold text-xl">Manage Approved Agents</h2>
                    <div className="mb-3">
                        <strong>Total Approved Agents: {totalAgentsCount}</strong>
                    </div>

                    <div className="card shadow-lg rounded-lg p-4 mb-4">
                        <div className="mb-3">
                            <label className="block text-sm font-semibold">Search Agents</label>
                            <input
                                type="text"
                                className="form-control w-full mt-1"
                                placeholder="Search by Name, Phone, Email, Agent Code..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="card shadow-lg rounded-lg mt-4">
                        <div className="card-datatable table-responsive">
                            <table className="datatables-agents table table-hover">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th>#</th>
                                        <th>First Name</th>
                                        <th>Last Name</th>
                                        <th>Agent Code</th> {/* New column */}
                                        <th>Agent Type</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Total Referrals</th> {/* New column */}
                                        <th>Date Approved</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAgents.length > 0 ? (
                                        filteredAgents.map((agent, index) => (
                                            <tr key={agent.id}>
                                                <td>{currentPage * itemsPerPage + index + 1}</td>
                                                <td>{agent.firstname || "N/A"}</td>
                                                <td>{agent.lastname || "N/A"}</td>
                                                
                                                <td>{agent.agent_code || "N/A"}</td> {/* Display agent code */}
                                                <td>{agent.role_name || "N/A"}</td>
                                                <td>{agent.email || "N/A"}</td>
                                                <td>{agent.phone || "N/A"}</td>
                                                <td>
                                                    <Link href={`/dashboard/agents/approvals/referrals/${agent.agent_code}`} className="text-blue-600 hover:underline">
                                                        {agent.referrals_count}
                                                    </Link>
                                                </td>
                                                <td>{formatDate(agent.created_at)}</td> {/* Assuming created_at is APPROVAL date for simplicity or add approved_date from AgentModel */}
                                                <td>
                                                    <Link href={`/dashboard/agents/approvals/referrals/${agent.agent_code}`}>
                                                        <FaEye className="text-blue-500 cursor-pointer" size={20} />
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className="text-center text-gray-500 py-4">
                                                No approved agents found.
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

export default ManageApprovedAgents;