"use client"

import { formatAmount } from "@components/formatAmount"

const ClaimsReport = ({ data, onExport }) => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Claims & Invoices Report</h5>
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
                <h6 className="text-white">Total Invoices</h6>
                <h4 className="text-white">{data.total || 0}</h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-success text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Paid Invoices</h6>
                <h4 className="text-white">{data.data?.filter((invoice) => invoice.status === "paid").length || 0}</h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-warning text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Pending Invoices</h6>
                <h4 className="text-white">
                  {data.data?.filter((invoice) => invoice.status === "pending").length || 0}
                </h4>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white">
              <div className="card-body text-center">
                <h6 className="text-white">Total Amount</h6>
                <h4 className="text-white">
                  {formatAmount(
                    data.data?.reduce((sum, invoice) => sum + Number.parseFloat(invoice.total_amount || 0), 0) || 0,
                  )}
                </h4>
              </div>
            </div>
          </div>
        </div>

        {/* Claims Invoices Table */}
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Claim No</th>
                <th>Created By</th>
                <th>Description</th>
                <th>Breakdown</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Invoice Date</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data?.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <strong>{invoice.invoice_number}</strong>
                  </td>
                  <td>
                    {invoice.claim?.claim_no ? (
                      <div>
                        <strong>{invoice.claim.claim_no}</strong>
                        <br />
                        <small className="text-muted">{invoice.claim.claim_type}</small>
                      </div>
                    ) : (
                      <span className="text-muted">No claim linked</span>
                    )}
                  </td>
                  <td>
                    <div>
                      <strong>
                        {invoice.user?.firstname} {invoice.user?.lastname}
                      </strong>
                      <br />
                      <small className="text-muted">{invoice.user?.email}</small>
                      <br />
                      <small className="text-muted">{invoice.user?.phone}</small>
                    </div>
                  </td>
                  <td>
                    <div style={{ maxWidth: "200px" }}>{invoice.description}</div>
                  </td>
                  <td>
                    {invoice.breakdown && invoice.breakdown.length > 0 ? (
                      <div>
                        <button
                          className="btn btn-sm btn-outline-info"
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#breakdown-${invoice.id}`}
                        >
                          View Breakdown
                        </button>
                        <div className="collapse mt-2" id={`breakdown-${invoice.id}`}>
                          <div className="card card-body">
                            {invoice.breakdown.map((item, index) => (
                              <div key={index} className="d-flex justify-content-between">
                                <small>{item.item}</small>
                                <small>
                                  <strong>{formatAmount(item.cost)}</strong>
                                </small>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">No breakdown</span>
                    )}
                  </td>
                  <td>
                    <strong className="text-primary">{formatAmount(invoice.total_amount)}</strong>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        invoice.status === "paid"
                          ? "bg-success"
                          : invoice.status === "pending"
                            ? "bg-warning"
                            : invoice.status === "rejected"
                              ? "bg-danger"
                              : "bg-secondary"
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </td>
                  <td>{new Date(invoice.invoice_date).toLocaleDateString()}</td>
                  <td>{new Date(invoice.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="btn-group btn-group-sm">
                      <button className="btn btn-outline-primary" title="View Invoice">
                        <i className="fas fa-eye"></i>
                      </button>
                      {invoice.status === "pending" && (
                        <button className="btn btn-outline-success" title="Process Payment">
                          <i className="fas fa-credit-card"></i>
                        </button>
                      )}
                      <button className="btn btn-outline-info" title="Download">
                        <i className="fas fa-download"></i>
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

export default ClaimsReport
