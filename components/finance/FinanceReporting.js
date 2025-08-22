"use client"

import { useState, useEffect } from "react"
import { formatAmount } from "@components/formatAmount"
import DashboardFinance from "@components/layoutfinance"
import axios from "axios"
import { API_BASE_URL } from "@utils/api"
import PoliciesReport from "@components/finance/PoliciesReport"
import ExtendedPoliciesReport from "@components/finance/ExtendedPoliciesReport"
import ClaimsReport from "@components/finance/ClaimsReport"

const FinanceReportingDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview")
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0],
    end_date: new Date().toISOString().split("T")[0],
  })
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState({
    overview: null,
    policies: [],
    payments: [],
    commissions: [],
    extendedPolicies: [],
    claims: [],
    agentPerformance: [],
    transactionSummary: null,
  })

  useEffect(() => {
    fetchReportData()
  }, [dateRange])

  const fetchReportData = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const headers = { Authorization: `Bearer ${token}` }

      const [
        overview,
        policies,
        payments,
        commissions,
        extendedPolicies,
        claims,
        agentPerformance,
        transactionSummary,
      ] = await Promise.all([
        axios.get(`${API_BASE_URL}/finance/reports/overview`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/policies`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/payments`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/commissions`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/extended-policies`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/claims`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/agent-performance`, { headers, params: dateRange }),
        axios.get(`${API_BASE_URL}/finance/reports/transaction-summary`, { headers, params: dateRange }),
      ])

      setReportData({
        overview: overview.data,
        policies: policies.data,
        payments: payments.data,
        commissions: commissions.data,
        extendedPolicies: extendedPolicies.data,
        claims: claims.data,
        agentPerformance: agentPerformance.data,
        transactionSummary: transactionSummary.data,
      })
    } catch (error) {
      console.error("Error fetching report data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDateRangeChange = (field, value) => {
    setDateRange((prev) => ({ ...prev, [field]: value }))
  }

  const exportReport = async (type) => {
    try {
      const token = localStorage.getItem("token")
      const response = await axios.get(`${API_BASE_URL}/finance/reports/export/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: dateRange,
        responseType: "blob",
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `${type}-report-${new Date().toISOString().split("T")[0]}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      console.error("Error exporting report:", error)
    }
  }

  return (
    <DashboardFinance>
      <div className="container-xxl flex-grow-1 container-p-y">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="py-3 mb-0">Finance Reports Dashboard</h4>
          <div className="d-flex gap-2">
            <input
              type="date"
              className="form-control"
              value={dateRange.start_date}
              onChange={(e) => handleDateRangeChange("start_date", e.target.value)}
            />
            <input
              type="date"
              className="form-control"
              value={dateRange.end_date}
              onChange={(e) => handleDateRangeChange("end_date", e.target.value)}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <ul className="nav nav-tabs mb-4">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "policies" ? "active" : ""}`}
              onClick={() => setActiveTab("policies")}
            >
              Policies
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "payments" ? "active" : ""}`}
              onClick={() => setActiveTab("payments")}
            >
              Transactions
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "commissions" ? "active" : ""}`}
              onClick={() => setActiveTab("commissions")}
            >
              Commissions
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "agents" ? "active" : ""}`}
              onClick={() => setActiveTab("agents")}
            >
              Agent Performance
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "extended" ? "active" : ""}`}
              onClick={() => setActiveTab("extended")}
            >
              Extended Policies
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "claims" ? "active" : ""}`}
              onClick={() => setActiveTab("claims")}
            >
              Claims
            </button>
          </li>
        </ul>

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {/* Tab Content */}
        {!loading && (
          <>
            {activeTab === "overview" && <OverviewReport data={reportData.overview} />}
            {activeTab === "policies" && (
              <PoliciesReport data={reportData.policies} onExport={() => exportReport("policies")} />
            )}
            {activeTab === "payments" && (
              <TransactionsReport data={reportData.payments} onExport={() => exportReport("payments")} />
            )}
            {activeTab === "commissions" && (
              <CommissionsReport data={reportData.commissions} onExport={() => exportReport("commissions")} />
            )}
            {activeTab === "agents" && <AgentPerformanceReport data={reportData.agentPerformance} />}
            {activeTab === "extended" && (
              <ExtendedPoliciesReport
                data={reportData.extendedPolicies}
                onExport={() => exportReport("extended-policies")}
              />
            )}
            {activeTab === "claims" && (
              <ClaimsReport data={reportData.claims} onExport={() => exportReport("claims")} />
            )}
          </>
        )}
      </div>
    </DashboardFinance>
  )
}

// Updated Overview Report Component
const OverviewReport = ({ data }) => {
  if (!data) return <div>No overview data available</div>

  return (
    <div className="row">
      <div className="col-md-3 mb-4">
        <div className="card bg-primary text-white">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h6 className="card-title text-white">Total Policies</h6>
                <h3 className="text-white">{data.total_policies || 0}</h3>
              </div>
              <div className="align-self-center">
                <i className="fas fa-file-contract fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-3 mb-4">
        <div className="card bg-success text-white">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h6 className="card-title text-white">Total Premium</h6>
                <h3 className="text-white">{formatAmount(data.total_premium || 0)}</h3>
              </div>
              <div className="align-self-center">
                <i className="fas fa-money-bill-wave fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-3 mb-4">
        <div className="card bg-info text-white">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h6 className="card-title text-white">Total Transactions</h6>
                <h3 className="text-white">{formatAmount(data.total_transactions || 0)}</h3>
              </div>
              <div className="align-self-center">
                <i className="fas fa-credit-card fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-3 mb-4">
        <div className="card bg-warning text-white">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h6 className="card-title text-white">Total Commissions</h6>
                <h3 className="text-white">{formatAmount(data.total_commissions || 0)}</h3>
              </div>
              <div className="align-self-center">
                <i className="fas fa-percentage fa-2x"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Commission Status Cards */}
      <div className="col-md-6 mb-4">
        <div className="card bg-light">
          <div className="card-body">
            <h6 className="card-title">Commission Status</h6>
            <div className="row">
              <div className="col-6">
                <div className="text-success">
                  <strong>Paid: {formatAmount(data.paid_commissions || 0)}</strong>
                </div>
              </div>
              <div className="col-6">
                <div className="text-warning">
                  <strong>Pending: {formatAmount(data.pending_commissions || 0)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-6 mb-4">
        <div className="card bg-light">
          <div className="card-body">
            <h6 className="card-title">Policy Extensions</h6>
            <div className="row">
              <div className="col-6">
                <div className="text-info">
                  <strong>Extended: {data.extended_policies_count || 0}</strong>
                </div>
              </div>
              <div className="col-6">
                <div className="text-primary">
                  <strong>Underwriting: {data.underwriting_policies_count || 0}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Agents by Commission */}
      <div className="col-md-12 mb-4">
        <div className="card">
          <div className="card-header">
            <h5>Top Agents by Commission</h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Agent</th>
                    <th>Policies</th>
                    <th>Total Commission</th>
                  </tr>
                </thead>
                <tbody>
                  {data.commission_by_agent?.map((agent, index) => (
                    <tr key={index}>
                      <td>
                        {agent.agent?.firstname} {agent.agent?.lastname}
                      </td>
                      <td>{agent.policy_count}</td>
                      <td>{formatAmount(agent.total_commission)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Updated Transactions Report Component
const TransactionsReport = ({ data, onExport }) => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Transactions Report</h5>
        <button className="btn btn-success" onClick={onExport}>
          <i className="fas fa-download me-2"></i>Export
        </button>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Transaction Ref</th>
                <th>Policy No</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Commission</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.data?.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.transaction_ref}</td>
                  <td>{transaction.policy_purchase?.policy_no}</td>
                  <td>
                    {transaction.policy_purchase?.user?.firstname} {transaction.policy_purchase?.user?.lastname}
                  </td>
                  <td>{formatAmount(transaction.amount)}</td>
                  <td>
                    <span className="badge bg-info">{transaction.method}</span>
                  </td>
                  <td>
                    <span
                      className={`badge ${transaction.payment_status === "completed" ? "bg-success" : "bg-warning"}`}
                    >
                      {transaction.payment_status}
                    </span>
                  </td>
                  <td>{formatAmount(transaction.agent_commission?.commission_amount || 0)}</td>
                  <td>{new Date(transaction.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// Updated Commissions Report Component
const CommissionsReport = ({ data, onExport }) => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Agent Commissions Report</h5>
        <button className="btn btn-success" onClick={onExport}>
          <i className="fas fa-download me-2"></i>Export
        </button>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Policy/Transaction</th>
                <th>Commission Rate</th>
                <th>Commission Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Paid Date</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {data.data?.map((commission) => (
                <tr key={commission.id}>
                  <td>
                    {commission.agent?.firstname} {commission.agent?.lastname}
                  </td>
                  <td>
                    {commission.policy_purchase?.policy_no || commission.transaction?.transaction_ref}
                    {commission.underwriting_policy && (
                      <small className="text-muted d-block">Underwriting Policy</small>
                    )}
                  </td>
                  <td>{commission.commission_rate}%</td>
                  <td>{formatAmount(commission.commission_amount)}</td>
                  <td>
                    <span className="badge bg-secondary">{commission.method || "N/A"}</span>
                  </td>
                  <td>
                    <span className={`badge ${commission.status === "paid" ? "bg-success" : "bg-warning"}`}>
                      {commission.status}
                    </span>
                  </td>
                  <td>{commission.paid_at ? new Date(commission.paid_at).toLocaleDateString() : "Not Paid"}</td>
                  <td>{new Date(commission.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// New Agent Performance Report Component
const AgentPerformanceReport = ({ data }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Agent Performance Report</h5>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Total Policies</th>
                <th>Total Commission</th>
                <th>Paid Commission</th>
                <th>Pending Commission</th>
                <th>Payment Rate</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((agent) => (
                <tr key={agent.agent_id}>
                  <td>
                    {agent.agent?.firstname} {agent.agent?.lastname}
                  </td>
                  <td>{agent.total_policies}</td>
                  <td>{formatAmount(agent.total_commission)}</td>
                  <td className="text-success">{formatAmount(agent.paid_commission)}</td>
                  <td className="text-warning">{formatAmount(agent.pending_commission)}</td>
                  <td>
                    <div className="progress" style={{ height: "20px" }}>
                      <div
                        className="progress-bar bg-success"
                        role="progressbar"
                        style={{
                          width: `${(agent.paid_commission / agent.total_commission) * 100}%`,
                        }}
                      >
                        {Math.round((agent.paid_commission / agent.total_commission) * 100)}%
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default FinanceReportingDashboard
