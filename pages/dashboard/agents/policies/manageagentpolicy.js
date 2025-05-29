import DashboardAgent from '@components/layoutagents';
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { fetchData } from "@utils/api";
import ReactPaginate from "react-paginate";
import { formatAmount } from "@components/formatAmount";

const ManageAgentsDashboard = () => {
  const [agentsData, setAgentsData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;
  const [totals, setTotals] = useState({
    total_policies_sold: 0,
    total_premium_generated: 0,
    total_commissions_earned: 0,
  });

  useEffect(() => {
    const loadAgentsData = async () => {
      try {
        const response = await fetchData("agent/all/policies"); // Replace with the actual endpoint
        if (response && response.agents_data && Array.isArray(response.agents_data)) {
          setAgentsData(response.agents_data);
          setTotals(response.totals || {
            total_policies_sold: 0,
            total_premium_generated: 0,
            total_commissions_earned: 0,
          });
        } else {
          console.error("Invalid API response format for agents:", response);
          setAgentsData([]);
          setTotals({
            total_policies_sold: 0,
            total_premium_generated: 0,
            total_commissions_earned: 0,
          });
        }
      } catch (error) {
        console.error("Error fetching agents data:", error);
        setAgentsData([]);
        setTotals({
          total_policies_sold: 0,
          total_premium_generated: 0,
          total_commissions_earned: 0,
        });
      }
    };
    loadAgentsData();
  }, []);

  const filteredAgents = agentsData.filter((agentInfo) => {
    const agent = agentInfo.agent_details;
    if (!agent) return false;
    const searchString = searchQuery.toLowerCase();
    const agentFullName = `${agent.firstname || ""} ${agent.lastname || ""}`.trim();
    const agentValues = [
      agentFullName,
      agent.email,
      agent.phone,
      agent.rolename, // Assuming 'rolename' might be relevant
    ].join(" ").toLowerCase();
    return searchString === "" || agentValues.includes(searchString);
  });

  const paginatedAgents = filteredAgents.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  // Get the absolute path
  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2 className="mb-4 font-bold text-xl">Manage Agents Policies</h2>

          {/* Bootstrap-style info boxes */}
          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card bg-primary text-white shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">Total Agents</h5>
                  <p className="card-text font-weight-bold text-lg">{filteredAgents.length}</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-success text-white shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">Total Policies Sold</h5>
                  <p className="card-text font-weight-bold text-lg">{totals.total_policies_sold}</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-info text-white shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">Total Premium</h5>
                  <p className="card-text font-weight-bold text-lg">{formatAmount(totals.total_premium_generated)}</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-warning text-white shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">Total Commissions</h5>
                  <p className="card-text font-weight-bold text-lg">{formatAmount(totals.total_commissions_earned)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search by Agent */}
          <div className="card shadow-lg rounded-lg p-4 mb-4">
            <div className="mb-3">
              <label className="block text-sm font-semibold">Search Agent</label>
              <input
                type="text"
                className="form-control w-full mt-1"
                placeholder="Search by Name, Email, Phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Agents Data Table */}
          <div className="card shadow-lg rounded-lg mt-4">
            <div className="card-datatable table-responsive">
              <table className="datatables-agents table table-hover">
                <thead className="bg-gray-100">
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Total Policies Sold</th>
                    <th>Premium Generated</th>
                    <th>Commissions Earned</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAgents.length > 0 ? (
                    paginatedAgents.map((agentInfo, index) => {
                      const agent = agentInfo.agent_details;
                      const agentFullName = `${agent?.firstname || ""} ${agent?.lastname || ""}`.trim() || "N/A";

                      return (
                        <tr key={agent?.id}>
                          <td>{currentPage * itemsPerPage + index + 1}</td>
                          <td>
                            <Link href={`${modulePath}/agents/${agent?.id}`} passHref legacyBehavior>
                              <a className="text-blue-500 hover:underline cursor-pointer">
                                {agentFullName}
                              </a>
                            </Link>
                          </td>
                          <td>{agent?.email || "N/A"}</td>
                          <td>{agent?.phone || "N/A"}</td>
                          <td>{agentInfo.total_policies_sold}</td>
                          <td>{formatAmount(agentInfo.total_premium_generated)}</td>
                          <td>{formatAmount(agentInfo.total_commissions_earned)}</td>
                          <td>
                            <Link href={`${modulePath}/agents/${agent?.id}`} passHref legacyBehavior>
                              <FaEye className="text-blue-500 cursor-pointer" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center text-gray-500 py-4">
                        No agents found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {filteredAgents.length > itemsPerPage && (
            <div className="mt-4 flex justify-center">
              <ReactPaginate
                previousLabel={"← Previous"}
                nextLabel={"Next →"}
                pageCount={Math.ceil(filteredAgents.length / itemsPerPage)}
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
    </DashboardAgent>
  );
};

export default ManageAgentsDashboard;