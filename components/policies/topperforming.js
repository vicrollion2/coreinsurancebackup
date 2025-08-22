import React, { useEffect, useState } from 'react';
import Link from 'next/link'; // Import the Link component
import { fetchData } from "@utils/api";

export const TopPerformingAgentsCard = ({ fetchData, timeFramed, timeframe, timeFrames, formatAmount, setTimeFramed }) => {
  const [topAgentsData, setTopAgentsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTopPerforming = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchData(`/agent/top-performing?filter=${timeFramed}`);

      if (data && data.top_performing_agents) {
        setTopAgentsData(data.top_performing_agents);
      } else {
        setTopAgentsData([]);
      }
    } catch (err) {
      console.error("Error fetching top performing agents:", err);
      setError(`Failed to fetch top performing agents: ${err.message}`);
      setTopAgentsData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopPerforming();
  }, [fetchData, timeFramed]);

  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  return (
    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
      <div className="card h-100">
        <div className="card-header d-flex justify-content-between">
          <div>
            <h5 className="card-title mb-1">Top Performing Agents</h5>
            <p className="card-subtitle mb-0">Performance Overview </p>
          </div>
          <div className="dropdown">
            <button
              className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
              type="button"
              id="performanceFilter"
              data-bs-toggle="dropdown"
              aria-haspopup="true"
              aria-expanded="false"
            >
              {timeFrames[timeFramed]} <i className="ri-arrow-down-s-line ri-20px"></i>
            </button>
            <div className="dropdown-menu dropdown-menu-end">
              {Object.entries(timeFrames).map(([key, label]) => (
                <button
                  key={key}
                  className="dropdown-item"
                  onClick={() => setTimeFramed(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="card-body">
          <ul className="p-0 m-0">
            {loading ? (
              <li className="d-flex justify-content-center py-3">
                <small className="text-muted">Loading top agents data...</small>
              </li>
            ) : error ? (
              <li className="d-flex justify-content-center py-3">
                <small className="text-danger">{error}</small>
              </li>
            ) : topAgentsData === null || topAgentsData.length === 0 ? (
              <li className="d-flex justify-content-center py-3">
                <small className="text-muted">No top performing agents data available for this period.</small>
              </li>
            ) : (
              topAgentsData.map((agent) => (
                <li className="d-flex mb-6 pb-1" key={agent.id}>
                  <div className="avatar flex-shrink-0 me-3">
                    <span className="avatar-initial bg-label-success rounded">
                      {agent.firstname.charAt(0).toUpperCase()}{agent.lastname.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                    <div className="me-2">
                    <Link href={`${modulePath}/agents/${agent.id}`} passHref legacyBehavior>
  <a style={{ color: 'inherit', textDecoration: 'none', cursor: 'pointer' }}>
  <h6 className="mb-0 fw-normal">{agent.firstname} {agent.lastname}</h6>
  </a>
</Link>
                     
                      <small className="text-muted">Policies: {agent.total_policies_sold}</small>
                    </div>
                    <div className="user-progress">
                      <h6 className="mb-0">{formatAmount(agent.total_amount_sold)}</h6>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};