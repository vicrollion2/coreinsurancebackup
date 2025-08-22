"use client"

import { formatAmount } from "@components/formatAmount"

const ExtendedPoliciesReport = ({ data, onExport }) => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Extended Policies Report</h5>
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
                <h6 className="text-white">Total Extensions</h6>
                <h4 className="text-white">{data.total || 0}</h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-success text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Active Extensions</h6>
                <h4 className="text-white">
                  {data.data?.filter(policy => policy.status === 'active').length || 0}
                </h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Total Additional Premium</h6>
                <h4 className="text-white">
                  {formatAmount(data.data?.reduce((sum, policy) => 
                    sum + Number.parseFloat(policy.extended_pricing?.total || 0), 0) || 0)}
                </h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-warning text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Pending Approvals</h6>
                <h4 className="text-white">
                  {data.data?.filter(policy => policy.status === 'pending').length || 0}
                </h4>
              </div>
            </div>
          </div>
        </div>

        {/* Extended Policies Table */}
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Policy No</th>
                <th>Client</th>
                <th>Product</th>
                <th>Extended Coverage</th>
                <th>Additional Premium</th>
                <th>Status</th>
                <th>Agent</th>
                <th>Invoices</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data?.map((policy) => (
                <tr key={policy.id}>
                  <td>
                    <strong>{policy.policy_no}</strong>
                    {policy.naicom_no && (
                     
                      <small className="text-muted">NAICOM: {policy.naicom_no}</small>
                    )}
                  </td>
                  <td>
                    <div>
                      <strong>{policy.user?.firstname} {policy.user?.lastname}</strong>
                      <br />
                      <small className="text-muted">{policy.user?.email}</small>
                    </div>
                  </td>
                  <td>{policy.product?.name}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {policy.extended_cover?.map((cover, index) => (
                        <span key={index} className="badge bg-info">
                          {cover.name || cover.type}
                        </span>
                      )) || <span className="text-muted">No extensions</span>}
                    </div>
                  </td>
                  <td>
                    <div>
                      <strong>{formatAmount(policy.extended_pricing?.total || 0)}</strong>
                      {policy.extended_pricing?.breakdown && (
                        <div className="mt-1">
                          {policy.extended_pricing.breakdown.map((item, index) => (
                            <small key={index} className="d-block text-muted">
                              {item.name}: {formatAmount(item.amount)}
                            </small>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${
                      policy.status === 'active' ? 'bg-success' : 
                      policy.status === 'pending' ? 'bg-warning' : 
                      policy.status === 'rejected' ? 'bg-danger' : 'bg-secondary'
                    }`}>
                      {policy.status}
                    </span>
                  </td>
                  <td>
                    {policy.agent?.firstname} {policy.agent?.lastname}
                  </td>
                  <td>
                    {policy.invoices?.length > 0 ? (
                      <div>
                        <span className="badge bg-primary">{policy.invoices.length} invoices</span>
                        <div className="mt-1">
                          {policy.invoices.map((invoice, index) => (
                            <small key={index} className="d-block">
                              {formatAmount(invoice.total_amount)} - 
                              <span className={`ms-1 ${invoice.status === 'paid' ? 'text-success' : 'text-warning'}`}>
                                {invoice.status}
                              </span>
                            </small>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">No invoices</span>
                    )}
                  </td>
                  <td>{new Date(policy.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="btn-group btn-group-sm">
                      <button className="btn btn-outline-primary" title="View Details">
                        <i className="fas fa-eye"></i>
                      </button>
                      <button className="btn btn-outline-info" title="View Policy Details">
                        <i className="fas fa-file-alt"></i>
                      </button>
                    </div>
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
              <li className={`page-item ${data.current_page === 1 ? 'disabled' : ''}`}>
                <button className="page-link">Previous</button>
              </li>
              {Array.from({ length: data.last_page }, (_, i) => i + 1).map(page => (
                <li key={page} className={`page-item ${data.current_page === page ? 'active' : ''}`}>
                  <button className="page-link">{page}</button>
                </li>
              ))}
              <li className={`page-item ${data.current_page === data.last_page ? 'disabled' : ''}`}>
                <button className="page-link">Next</button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </div>
  )
}

export default ExtendedPoliciesReport
