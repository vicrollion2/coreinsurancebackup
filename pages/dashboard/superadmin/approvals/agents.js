import DashboardLayout from "@components/layout";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { fetchData, API_BASE_URL } from "@utils/api";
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

const ManageAgents = () => {
    const [agents, setAgents] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const itemsPerPage = 10;
    const [totalAgents, setTotalAgents] = useState(0);
    const [token, setToken] = useState(null);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
    }, []);

    useEffect(() => {
        const loadAgents = async () => {
            if (!token) {
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/admin/agents/unapproved`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    console.error(`HTTP error! status: ${response.status}`);
                    setAgents([]);
                    setTotalAgents(0);
                    return;
                }

                const data = await response.json();

                if (data && Array.isArray(data.data)) {
                    setAgents(data.data);
                    setTotalAgents(data.data.length);
                } else {
                    console.error("Invalid API response format:", data);
                    setAgents([]);
                    setTotalAgents(0);
                }
            } catch (error) {
                console.error("Error fetching agents:", error);
                setAgents([]);
                setTotalAgents(0);
            }
        };

        loadAgents();
    }, [token]);

    const filteredAgents = agents.filter((agent) => {
        const searchString = searchQuery.toLowerCase();
        const agentDetails = [
            agent.user?.firstname || "",
            agent.user?.lastname || "",
            agent.user?.phone || "",
            agent.user?.email || "",
        ].join(" ").toLowerCase();
        return searchString === "" || agentDetails.includes(searchString);
    });

    const paginatedAgents = filteredAgents.slice(
        currentPage * itemsPerPage,
        (currentPage + 1) * itemsPerPage
    );

    const handlePageClick = ({ selected }) => {
        setCurrentPage(selected);
    };

    return (
        <DashboardLayout> {/* Or DashboardAgent if this page is meant for a logged-in agent */}
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-3 font-bold text-xl">Manage Unapproved Agents</h2>
                    <div className="mb-3">
                        <strong>Total Agents: {totalAgents}</strong> (Filtered: {filteredAgents.length})
                    </div>

                    <div className="card shadow-lg rounded-lg p-4 mb-4">
                        <div className="mb-3">
                            <label className="block text-sm font-semibold">Search Agents</label>
                            <input
                                type="text"
                                className="form-control w-full mt-1"
                                placeholder="Search by First Name, Last Name, Phone, Email..."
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
                                        <th>Phone</th>
                                        <th>Email</th>
                                        <th>Date Created</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAgents.length > 0 ? (
                                        paginatedAgents.map((agent, index) => (
                                            <tr key={agent.id}>
                                                <td>{currentPage * itemsPerPage + index + 1}</td>
                                                <td>{agent.user?.firstname || "N/A"}</td>
                                                <td>{agent.user?.lastname || "N/A"}</td>
                                                <td>{agent.user?.phone || "N/A"}</td>
                                                <td>{agent.user?.email || "N/A"}</td>
                                                <td>{formatDate(agent.user?.created_at)}</td>
                                                <td>
                                                    <Link href={`/dashboard/superadmin/approvals/${agent.id}`}>
                                                        <FaEye className="text-blue-500 cursor-pointer" size={20} />
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="text-center text-gray-500 py-4">
                                                No agents found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {filteredAgents.length > itemsPerPage && (
                        <div className="mt-4 flex justify-center">
                            <ReactPaginate
                                previousLabel={"← Previous"}
                                nextLabel={"Next →"}
                                pageCount={Math.ceil(filteredAgents.length / itemsPerPage)}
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
        </DashboardLayout> 
    );
};

export default ManageAgents;