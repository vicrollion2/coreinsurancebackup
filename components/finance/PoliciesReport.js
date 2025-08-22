"use client"

import { formatAmount } from "@components/formatAmount"

const PoliciesReport = ({ data, onExport }) => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Policies Report</h5>
        <button className="btn btn-success" onClick={onExport}>
          <i className="fas fa-download me-2"></i>Export
        </button>
      </div>
      <div className="card-body">
        {/* Summary Cards */}
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card bg-primary text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Total Policies</h6>
                <h4 className="text-white">{data.total || 0}</h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-success text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Active Policies</h6>
                <h4 className="text-white">{data.data?.filter((policy) => policy.status === "active").length || 0}</h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Total Premium</h6>
                <h4 className="text-white">
                  {formatAmount(
                    data.data?.reduce((sum, policy) => sum + Number.parseFloat(policy.premium || 0), 0) || 0,
                  )}
                </h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-warning text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Total Cover</h6>
                <h4 className="text-white">
                  {formatAmount(
                    data.data?.reduce((sum, policy) => sum + Number.parseFloat(policy.cover_price || 0), 0) || 0,
                  )}
                </h4>
              </div>
            </div>
          </div>
        </div>

        {/* Policies Table */}
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Policy No</th>
                <th>Client</th>
                <th>Product</th>
                <th>Premium</th>
                <th>Cover Amount</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Agent</th>
                <th>Total Paid</th>
                <th>Commission</th>
              </tr>
            </thead>
            <tbody>
              {data.data?.map((policy) => (
                <tr key={policy.id}>
                  <td>
                    <strong>{policy.policy_no}</strong>
                    {policy.is_renewal && <span className="badge bg-info ms-1">Renewal</span>}
                  </td>
                  <td>
                    <div>
                      <strong>
                        {policy.user?.firstname} {policy.user?.lastname}
                      </strong>
                      <br />
                      <small className="text-muted">{policy.user?.email}</small>
                    </div>
                  </td>
                  <td>{policy.product?.name}</td>
                  <td>{formatAmount(policy.premium)}</td>
                  <td>{formatAmount(policy.cover_price)}</td>
                  <td>
                    <span
                      className={`badge ${
                        policy.status === "active"
                          ? "bg-success"
                          : policy.status === "expired"
                            ? "bg-danger"
                            : policy.status === "pending"
                              ? "bg-warning"
                              : "bg-secondary"
                      }`}
                    >
                      {policy.status}
                    </span>
                  </td>
                  <td>{new Date(policy.start_date).toLocaleDateString()}</td>
                  <td>{new Date(policy.end_date).toLocaleDateString()}</td>
                  <td>
                    {policy.agent?.firstname} {policy.agent?.lastname}
                  </td>
                  <td>
                    <span className="text-success">{formatAmount(policy.total_paid || 0)}</span>
                  </td>
                  <td>
                    <span className="text-info">{formatAmount(policy.commission_earned || 0)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data.total > data.per_page && (
          <nav className="mt-4">
            <ul className="pagination justify-content-center">
              <li className={`page-item ${data.current_page === 1 ? "disabled" : ""}`}>
                <button className="page-link">Previous</button>
              </li>
              {Array.from({ length: data.last_page }, (_, i) => i + 1).map((page) => (
                <li key={page} className={`page-item ${data.current_page === page ? "active" : ""}`}>
                  <button className="page-link">{page}</button>
                </li>
              ))}
              <li className={`page-item ${data.current_page === data.last_page ? "disabled" : ""}`}>
                <button className="page-link">Next</button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </div>
  )
}

export default PoliciesReport
