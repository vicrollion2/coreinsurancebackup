import React, { useEffect, useState } from 'react';
import { fetchData, API_BASE_URL } from "@utils/api";

export const UsersPerformanceCard = ({ fetchData, timeFramed, timeframe, timeFrames, formatAmount, setTimeFramed }) => {
  const [departmentData, setDepartmentData] = useState(null);

  const fetchContributions = async () => {
    try {
      const response = await fetchData(`contributions?filter=${timeFramed}`);
      const data = response;

      const roles = ['Agents', 'Marketers', 'Brokers', 'Direct Business'];
      const roleData = {};

      roles.forEach((role) => {
        let total = 0;
        let progress = "No data";

        if (data[role]) {
          if (data[role].breakdown && Array.isArray(data[role].breakdown)) {
            total = data[role].breakdown.reduce((sum, user) => sum + parseFloat(user.user_total || 0), 0);
            progress = `${data[role].breakdown.length} Users`;
          } else if (data[role].user_info && data[role].user_info.total_amount) {
            total = parseFloat(data[role].user_info.total_amount);
            progress = "Single Entry"; // Or any other relevant text
          } else {
            total = 0;
            progress = "No data";
          }
        } else {
          total = 0;
          progress = "No data";
        }

        roleData[role] = {
          budget: total.toFixed(2), // Format to 2 decimal places
          progress: progress,
        };
      });

      setDepartmentData(roleData);
    } catch (error) {
      console.error("Error fetching contribution data:", error);
      setDepartmentData({}); // Set to empty object on error
    }
  };

  useEffect(() => {
    fetchContributions();
  }, [fetchData, timeFramed]);

  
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
            {departmentData === null ? (
              <li className="d-flex justify-content-center py-3">
                <small className="text-muted">Loading performance data...</small>
              </li>
            ) : (
              Object.entries(departmentData).map(([role, value]) => (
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
                      <h6 className="mb-0">{value.budget === null ? '...' : formatAmount(value.budget)}</h6>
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