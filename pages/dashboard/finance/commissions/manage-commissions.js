import React, { useState, useEffect } from "react";
import DashboardFinance from '@components/layoutfinance';
import Link from "next/link";
import { FaEye } from "react-icons/fa";
import { API_BASE_URL } from "@utils/api";
import ReactPaginate from "react-paginate";
import { FaMoneyCheck, FaUsers, FaFileAlt, FaMoneyBillWave } from 'react-icons/fa';

const formatAmount = (value) => {
    if (!value) return "N/A";
    const num = parseFloat(value);
    if (isNaN(num)) return "N/A";
    return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const ManageAllAgentCommissions = () => {
    const [allAgentCommissionsData, setAllAgentCommissionsData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const itemsPerPage = 10;
    const [totalAllAgentCommissions, setTotalAllAgentCommissions] = useState(0);
    const [token, setToken] = useState(null);
    const [totalPaid, setTotalPaid] = useState(0);
    const [totalPending, setTotalPending] = useState(0);
    const [totalPolicies, setTotalPolicies] = useState(0);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
    }, []);

    useEffect(() => {
        const loadAllAgentCommissions = async () => {
            if (!token) return;

            try {
                const response = await fetch(`${API_BASE_URL}/allagent/commissions`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    console.error(`HTTP error! status: ${response.status}`);
                    setAllAgentCommissionsData([]);
                    setTotalAllAgentCommissions(0);
                    return;
                }

                const data = await response.json();

                if (data && Array.isArray(data.agent_commissions)) {
                    // Ensure policy_nos is always an array, even if it's empty
                    const formattedData = data.agent_commissions.map(agent => ({
                        ...agent,
                        policy_nos: Array.isArray(agent.policy_nos) ? agent.policy_nos : [],
                        //add these
                        paid_policies_count: agent.paid_policies_count || 0,
                        pending_policies_count: agent.pending_policies_count || 0,
                        paid_commissions: agent.paid_commissions || [], // Ensure these are arrays
                        pending_commissions: agent.pending_commissions || [],
                    }));
                    setAllAgentCommissionsData(formattedData);
                    setTotalAllAgentCommissions(formattedData.length);

                    // Calculate totals from the provided data
                    let calculatedTotalPaid = 0;
                    let calculatedTotalPending = 0;
                    let calculatedTotalPolicies = 0;

                    data.agent_commissions.forEach(agent => {
                        calculatedTotalPaid += agent.total_paid_commission;
                        calculatedTotalPending += agent.total_pending_commission;
                        calculatedTotalPolicies += agent.paid_policies_count + agent.pending_policies_count;
                    });

                    setTotalPaid(calculatedTotalPaid);
                    setTotalPending(calculatedTotalPending);
                    setTotalPolicies(calculatedTotalPolicies);

                } else {
                    console.error("Invalid API response format:", data);
                    setAllAgentCommissionsData([]);
                    setTotalAllAgentCommissions(0);
                }
            } catch (error) {
                console.error("Error fetching all agent commissions:", error);
                setAllAgentCommissionsData([]);
                setTotalAllAgentCommissions(0);
            }
        };

        loadAllAgentCommissions();
    }, [token]);

    const filteredAgentCommissions = allAgentCommissionsData.filter((agentCommission) => {
        const searchString = searchQuery.toLowerCase();
        const agentName = `${agentCommission.agent_firstname || ""} ${agentCommission.agent_lastname || ""}`.toLowerCase();
        const overallCommission = formatAmount(agentCommission.overall_total_commission).toLowerCase();
        const paidCommission = formatAmount(agentCommission.total_paid_commission).toLowerCase();
        const pendingCommission = formatAmount(agentCommission.total_pending_commission).toLowerCase();
        const policyCount = String(agentCommission.paid_policies_count + agentCommission.pending_policies_count).toLowerCase(); // Use the array length

        return (
            agentName.includes(searchString) ||
            overallCommission.includes(searchString) ||
            paidCommission.includes(searchString) ||
            pendingCommission.includes(searchString) ||
            policyCount.includes(searchString)
        );
    });

    const paginatedAgentCommissions = filteredAgentCommissions.slice(
        currentPage * itemsPerPage,
        (currentPage + 1) * itemsPerPage
    );

    const handlePageClick = ({ selected }) => {
        setCurrentPage(selected);
    };

    return (
        <DashboardFinance>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-3 font-bold text-xl">Manage All Agent Commissions</h2>
                    <div className="mb-3">
                        <strong>Total Agents with Commissions: {totalAllAgentCommissions}</strong> (Filtered: {filteredAgentCommissions.length})
                    </div>

                    <div className="row mb-4">
  <div className="col-sm-6 col-lg-3">
    <div className="bg-white rounded-md shadow-sm p-4 d-flex gap-3 align-items-start">
      <FaMoneyBillWave size={40} className="text-green-500 mt-1" />
      <div>
        <h4 className="text-lg font-semibold mb-2">Total Paid</h4>
        <p style={{ fontSize: '1.3rem' }}>{formatAmount(totalPaid)}</p>
      </div>
    </div>
  </div>

  <div className="col-sm-6 col-lg-3">
    <div className="bg-white rounded-md shadow-sm p-4 d-flex gap-3 align-items-start">
      <FaMoneyCheck size={40} className="text-yellow-500 mt-1" />
      <div>
        <h4 className="text-lg font-semibold mb-2">Total Pending</h4>
        <p style={{ fontSize: '1.3rem' }}>{formatAmount(totalPending)}</p>
      </div>
    </div>
  </div>

  <div className="col-sm-6 col-lg-3">
    <div className="bg-white rounded-md shadow-sm p-4 d-flex gap-3 align-items-start">
      <FaUsers size={40} className="text-blue-500 mt-1" />
      <div>
        <h4 className="text-lg font-semibold mb-2">Total Agents</h4>
        <p style={{ fontSize: '1.3rem' }}>{totalAllAgentCommissions}</p>      </div>
    </div>
  </div>

  <div className="col-sm-6 col-lg-3">
    <div className="bg-white rounded-md shadow-sm p-4 d-flex gap-3 align-items-start">
      <FaFileAlt size={40} className="text-gray-500 mt-1" />
      <div>
        <h4 className="text-lg font-semibold mb-2">Total Policies</h4>
        <p style={{ fontSize: '1.3rem'  }}>{totalPolicies}</p>      </div>
    </div>
  </div>
</div>



                    <div className="card shadow-lg rounded-lg p-4 mb-4">
                        {/* Search by Section */}
                        <div className="mb-3">
                            <label className="block text-sm font-semibold">Search by Agent or Commission/Policy Counts</label>
                            <input
                                type="text"
                                className="form-control w-full mt-1"
                                placeholder="Search by Agent Name, Paid Commission, Pending Commission, or Policy Count"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Agent Commissions Table */}
                    <div className="card shadow-lg rounded-lg mt-4">
                        <div className="card-datatable table-responsive">
                            <table className="datatables-agent-commissions table table-hover">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th>#</th>
                                        <th>Agent Name</th>
                                        <th>Paid Commission</th>
                                        
                                        <th>Pending Commission</th>
                                        <th>Pending Date</th>
                                        <th>Policies</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAgentCommissions.length > 0 ? (
                                        paginatedAgentCommissions.map((agentCommission, index) => {
                                            // Get the dates of the first paid and pending commissions.
                                            const firstPaidDate = agentCommission.paid_commissions && agentCommission.paid_commissions.length > 0
                                                ? new Date(agentCommission.paid_commissions[0].transaction_date).toLocaleDateString()
                                                : 'N/A';
                                            const firstPendingDate = agentCommission.pending_commissions && agentCommission.pending_commissions.length > 0
                                                ? new Date(agentCommission.pending_commissions[0].transaction_date).toLocaleDateString()
                                                : 'N/A';

                                            return (
                                            <tr key={agentCommission.agent_id}>
                                                <td>{currentPage * itemsPerPage + index + 1}</td>
                                                <td>{`${agentCommission.agent_firstname || "N/A"} ${agentCommission.agent_lastname || "N/A"}`}</td>
                                                <td>{formatAmount(agentCommission.total_paid_commission)}</td>
                                               
                                                <td>{formatAmount(agentCommission.total_pending_commission)}</td>
                                                 <td>{firstPendingDate}</td>
                                                <td>
                                                    {agentCommission.paid_policies_count + agentCommission.pending_policies_count}
                                                </td>
                                                <td>
                                                    <Link href={`/dashboard/finance/commissions/${agentCommission.agent_id}?all=true`}>
                                                        <FaEye className="text-blue-500 cursor-pointer" />
                                                    </Link>
                                                </td>
                                            </tr>
                                        )
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center text-gray-500 py-4">
                                                No agent commissions found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {filteredAgentCommissions.length > itemsPerPage && (
                        <div className="mt-4 flex justify-center">
                            <ReactPaginate
                                previousLabel={"← Previous"}
                                nextLabel={"Next →"}
                                pageCount={Math.ceil(filteredAgentCommissions.length / itemsPerPage)}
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
        </DashboardFinance>
    );
};

export default ManageAllAgentCommissions;

