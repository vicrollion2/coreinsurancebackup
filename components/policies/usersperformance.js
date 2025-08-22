import React, { useEffect, useState } from 'react';
import { fetchData } from "@utils/api";

export const UsersPerformanceCard = ({ fetchData, timeFramed, timeframe, timeFrames, formatAmount, setTimeFramed }) => {
  const [departmentData, setDepartmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContributions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the new endpoint
      const response = await fetchData(`role-contributions-simplified?filter=${timeFramed}`);
      const data = response;

      console.log("API Response:", data); // Debug log

      const roles = ['Agents', 'Marketers', 'Brokers', 'Direct Business'];
      const roleData = {};

      roles.forEach((role) => {
        let total = 0;
        let progress = "No contributions";

        if (data[role]) {
          // New response structure: data[role].total_amount and data[role].breakdown
          total = parseFloat(data[role].total_amount || 0);
          
          if (data[role].breakdown && Array.isArray(data[role].breakdown)) {
            if (data[role].breakdown.length > 0) {
              progress = `${data[role].breakdown.length} ${data[role].breakdown.length === 1 ? 'User' : 'Users'}`;
            } else {
              progress = "No users";
            }
          }
        }

        roleData[role] = {
          budget: total.toFixed(2),
          progress: progress,
        };
      });

      setDepartmentData(roleData);
    } catch (error) {
      console.error("Error fetching contribution data:", error);
      setError("Failed to load performance data");
      setDepartmentData({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContributions();
  }, [fetchData, timeFramed]);

  if (loading) {
    return (
      <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
        <div className="card h-100">
          <div className="card-body d-flex justify-content-center align-items-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
        <div className="card h-100">
          <div className="card-body d-flex justify-content-center align-items-center">
            <div className="text-danger">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
      <div className="card h-100">
        <div className="card-header d-flex justify-content-between">
          <div>
            <h5 className="card-title mb-1">Users Performance</h5>
            <p className="card-subtitle mb-0">Targets Overview - {timeframe}</p>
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
            {Object.entries(departmentData || {}).length === 0 ? (
              <li className="d-flex justify-content-center py-3">
                <small className="text-muted">No performance data available</small>
              </li>
            ) : (
              Object.entries(departmentData || {}).map(([role, value]) => (
                <li className="d-flex mb-6 pb-1" key={role}>
                  <div className="avatar flex-shrink-0 me-3">
                    <span className="avatar-initial bg-label-info rounded">
                      <i className="ri-arrow-left-right-line ri-24px"></i>
                    </span>
                  </div>
                  <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                    <div className="me-2">
                      <h6 className="mb-0 fw-normal">{role}</h6>
                    </div>
                    <div className="user-progress">
                      <h6 className="mb-0">{formatAmount(value.budget)}</h6>
                      <small className="text-muted">{value.progress}</small>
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