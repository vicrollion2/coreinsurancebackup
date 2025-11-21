"use client"

// pages/dashboard/underwriters/reinsurance/reinsurance-session.js
import { useEffect, useState, useMemo } from "react"
import DashboardLayout from "@components/layoutunderwriter"
import { useRouter } from "next/router"
import axios from "axios"
import { API_BASE_URL } from "@utils/api"

// Global counters for dynamic allocation rows
let otherReinsurerAllocationIdCounter = 0
let cedingCompanyAllocationIdCounter = 0

const formatAmount = (value) => {
  if (value === null || value === undefined || value === "") return "N/A"
  const num = Number.parseFloat(value)
  if (isNaN(num)) return "N/A"
  return `₦${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const ReinsuranceSession = () => {
  const router = useRouter()
  const { policyId, sessionId } = router.query

  const [policyDetails, setPolicyDetails] = useState(null)
  const [matchedTreaty, setMatchedTreaty] = useState(null)
  const [reinsurers, setReinsurers] = useState([])
  const [cedingCompanies, setCedingCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notification, setNotification] = useState(null)
  const [authToken, setAuthToken] = useState(null)
  const [parsedCarDetails, setParsedCarDetails] = useState(null)
  const [existingSession, setExistingSession] = useState(null)

  // Reinsurance form states
  const [adjustedDeductible, setAdjustedDeductible] = useState(0)
  const [originalTreatyLayerMaxCover, setOriginalTreatyLayerMaxCover] = useState(0)
  const [primaryReinsurerId, setPrimaryReinsurerId] = useState("")
  const [amountCededToPrimaryTreaty, setAmountCededToPrimaryTreaty] = useState(0)
  const [otherReinsurerAllocations, setOtherReinsurerAllocations] = useState([])
  const [cedingCompanyAllocations, setCedingCompanyAllocations] = useState([])
  const [generateInvoice, setGenerateInvoice] = useState(false)
  const [editingSessionId, setEditingSessionId] = useState(null)

  const [fgiRetention, setFgiRetention] = useState(0)
  const [numberOfLines, setNumberOfLines] = useState(0)

  const editingSessionNo = existingSession?.session_number || existingSession?.session_no || null

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      setAuthToken(token)
      if (sessionId) setEditingSessionId(sessionId)
    } else {
      setError("Please log in to continue.")
      setLoading(false)
    }
  }, [sessionId])

  useEffect(() => {
    if (router.query.carDetails) {
      try {
        const parsed = JSON.parse(router.query.carDetails)
        setParsedCarDetails(typeof parsed === "object" && parsed !== null ? parsed : null)
      } catch (e) {
        setParsedCarDetails(null)
      }
    }
  }, [router.query.carDetails])

  // MAIN DATA LOADER
  useEffect(() => {
    const loadReinsuranceData = async () => {
      if (!authToken || !policyId) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const headers = { Authorization: `Bearer ${authToken}` }

        // 1. Fetch full policy
        const policyResponse = await axios.get(`${API_BASE_URL}/policy-purchase/${policyId}`, { headers })
        const fullPolicy = policyResponse.data
        if (!fullPolicy) throw new Error("Policy not found")

        // Determine business class
        let businessClassName = "General"
        if (fullPolicy.policy_type === "individual_life") {
          businessClassName = "Individual"
        } else if (fullPolicy.policy_type === "group_life") {
          businessClassName = "Group"
        } else {
          businessClassName =
            fullPolicy.product?.parent?.parent?.name ||
            fullPolicy.product?.parent?.name ||
            fullPolicy.product?.name ||
            "General"
        }

        // 2. Fetch treaty
        const treatyResponse = await axios.get(`${API_BASE_URL}/treaties/by-name`, {
          params: { class_of_business: businessClassName },
          headers,
        })
        const treatyData = treatyResponse.data.length > 0 ? treatyResponse.data[0] : null

        // 3. Fetch dropdowns
        const [reinsurersRes, cedingRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/reinsurers`, { headers }),
          axios.get(`${API_BASE_URL}/ceding-companies`, { headers }),
        ])

        // 4. Fetch existing session if editing
        let sessionData = null
        if (sessionId) {
          const sessionRes = await axios.get(`${API_BASE_URL}/reinsurance-sessions/policy/${policyId}`, { headers })
          sessionData = sessionRes.data.session
          setExistingSession(sessionData)
        }

        // Use sum_assured as cover price
        const coverAmount = Number.parseFloat(fullPolicy.sum_assured || 0)

        setPolicyDetails({
          ...fullPolicy, // Include the entire policy object
          policy_id: fullPolicy.id,
          policy_number: fullPolicy.policy_no || fullPolicy.policy_number || "N/A",
          business_class_name: businessClassName,
          category_name: fullPolicy.product?.parent?.name || "N/A",
          sub_category_name: fullPolicy.product?.name || "N/A",
          specific_cover_type_name: fullPolicy.cover?.name || "N/A",
          cover_details: {
            price_from_cover: coverAmount,
            premium_from_cover: fullPolicy.premium || 0,
          },
          // Store the full policy_details object from the API response
          policy_details: fullPolicy.policy_details || null,
        })

        setMatchedTreaty(treatyData)
        setReinsurers(Array.isArray(reinsurersRes.data) ? reinsurersRes.data : [])
        setCedingCompanies(Array.isArray(cedingRes.data) ? cedingRes.data : [])

        // Set FGI retention and number of lines from treaty data
        if (treatyData) {
          // Use saplc_retention column from database, fallback to deductible
          const retention = Number.parseFloat(treatyData.saplc_retention || treatyData.deductible || 0)
          setFgiRetention(retention)
          setNumberOfLines(Number.parseFloat(treatyData.no_of_lines || treatyData.number_of_lines || 0))

          // Set initial adjusted deductible to FGI retention, but allow editing
          // Only set if we're not editing an existing session (which has its own retained_amount)
          if (!sessionData) {
            setAdjustedDeductible(retention)
          }
        }

        // Auto-fill for new session
        if (!sessionData && treatyData && coverAmount > 0) {
          const ded = Number.parseFloat(treatyData.saplc_retention || treatyData.deductible || 0)
          const limit = Number.parseFloat(treatyData.layer_cover || treatyData.treaty_limit || 0)
          const available = Math.max(0, coverAmount - ded)
          const ceded = Math.min(available, limit)

          setOriginalTreatyLayerMaxCover(limit)
          setAmountCededToPrimaryTreaty(ceded)

          if (reinsurersRes.data.length > 0) {
            setPrimaryReinsurerId(String(reinsurersRes.data[0].id))
          }
        }

        // Load existing session data
        if (sessionData) {
          setAdjustedDeductible(Number.parseFloat(sessionData.retained_amount || 0))
          setPrimaryReinsurerId(sessionData.primary_reinsurer_id || "")
          setAmountCededToPrimaryTreaty(Number.parseFloat(sessionData.primary_reinsurer_ceded_amount || 0))
          setOriginalTreatyLayerMaxCover(
            Number.parseFloat(
              sessionData.applied_treaty_limit || treatyData?.layer_cover || treatyData?.treaty_limit || 0,
            ),
          )
          setGenerateInvoice(!!sessionData.invoice)

          const reinsAllocs = Array.isArray(sessionData.reinsurer_allocations) ? sessionData.reinsurer_allocations : []
          const cedingAllocs = Array.isArray(sessionData.ceding_company_allocations)
            ? sessionData.ceding_company_allocations
            : []

          setOtherReinsurerAllocations(
            reinsAllocs.map((adj) => ({
              _id: otherReinsurerAllocationIdCounter++,
              id: adj.id || null,
              reinsurerId: adj.reinsurer_id,
              allocatedAmount: Number.parseFloat(adj.amount || 0),
            })),
          )

          setCedingCompanyAllocations(
            cedingAllocs.map((adj) => ({
              _id: cedingCompanyAllocationIdCounter++,
              id: adj.id || null,
              cedingCompanyId: adj.ceding_company_id,
              allocatedAmount: Number.parseFloat(adj.amount || 0),
            })),
          )
        }
      } catch (err) {
        console.error("Error loading data:", err)
        setError(`Failed to load data: ${err.response?.data?.message || err.message}`)
      } finally {
        setLoading(false)
      }
    }

    loadReinsuranceData()
  }, [authToken, policyId, sessionId])

  // Calculations
  const policyCoverPrice = policyDetails?.cover_details?.price_from_cover || 0

  const amountAvailableAfterRetention = useMemo(
    () => Math.max(0, policyCoverPrice - adjustedDeductible),
    [policyCoverPrice, adjustedDeductible],
  )

  const remainingForOtherReinsurers = useMemo(
    () => Math.max(0, amountAvailableAfterRetention - amountCededToPrimaryTreaty),
    [amountAvailableAfterRetention, amountCededToPrimaryTreaty],
  )

  const totalAllocatedToOtherReinsurers = useMemo(
    () => otherReinsurerAllocations.reduce((sum, a) => sum + a.allocatedAmount, 0),
    [otherReinsurerAllocations],
  )

  const remainingForCedingCompanies = useMemo(
    () => Math.max(0, remainingForOtherReinsurers - totalAllocatedToOtherReinsurers),
    [remainingForOtherReinsurers, totalAllocatedToOtherReinsurers],
  )

  const totalAllocatedToCedingCompanies = useMemo(
    () => cedingCompanyAllocations.reduce((sum, a) => sum + a.allocatedAmount, 0),
    [cedingCompanyAllocations],
  )

  const finalRemainingAmount = useMemo(
    () => Math.max(0, remainingForCedingCompanies - totalAllocatedToCedingCompanies),
    [remainingForCedingCompanies, totalAllocatedToCedingCompanies],
  )

  // Calculate if retention has been adjusted from default
  const isRetentionAdjusted = adjustedDeductible !== fgiRetention

  // Handlers
  const handleDeductibleChange = (e) => setAdjustedDeductible(Number.parseFloat(e.target.value) || 0)
  const handlePrimaryReinsurerIdChange = (e) => setPrimaryReinsurerId(e.target.value)
  const handleAmountCededToPrimaryTreatyChange = (e) =>
    setAmountCededToPrimaryTreaty(Number.parseFloat(e.target.value) || 0)

  const handleAddOtherReinsurerAllocation = () => {
    setOtherReinsurerAllocations((prev) => [
      ...prev,
      {
        _id: otherReinsurerAllocationIdCounter++,
        reinsurerId: "",
        allocatedAmount: 0,
      },
    ])
  }

  const handleRemoveOtherReinsurerAllocation = (id) =>
    setOtherReinsurerAllocations((prev) => prev.filter((a) => a._id !== id))

  const handleOtherReinsurerAllocationChange = (id, field, value) => {
    setOtherReinsurerAllocations((prev) =>
      prev.map((a) =>
        a._id === id ? { ...a, [field]: field === "allocatedAmount" ? Number.parseFloat(value) || 0 : value } : a,
      ),
    )
  }

  const handleAddCedingCompanyAllocation = () => {
    setCedingCompanyAllocations((prev) => [
      ...prev,
      {
        _id: cedingCompanyAllocationIdCounter++,
        cedingCompanyId: "",
        allocatedAmount: 0,
      },
    ])
  }

  const handleRemoveCedingCompanyAllocation = (id) =>
    setCedingCompanyAllocations((prev) => prev.filter((a) => a._id !== id))

  const handleCedingCompanyAllocationChange = (id, field, value) => {
    setCedingCompanyAllocations((prev) =>
      prev.map((a) =>
        a._id === id ? { ...a, [field]: field === "allocatedAmount" ? Number.parseFloat(value) || 0 : value } : a,
      ),
    )
  }

  // Reset retention to default FGI retention
  const handleResetRetention = () => {
    setAdjustedDeductible(fgiRetention)
  }

  const availableOtherReinsurers = useMemo(() => {
    const used = otherReinsurerAllocations.map((a) => String(a.reinsurerId)).filter(Boolean)
    return reinsurers.filter((r) => String(r.id) !== primaryReinsurerId && !used.includes(String(r.id)))
  }, [reinsurers, primaryReinsurerId, otherReinsurerAllocations])

  const availableCedingCompanies = useMemo(() => {
    const used = cedingCompanyAllocations.map((a) => String(a.cedingCompanyId)).filter(Boolean)
    return cedingCompanies.filter((c) => !used.includes(String(c.id)))
  }, [cedingCompanies, cedingCompanyAllocations])

  const handleSubmit = async () => {
    if (!primaryReinsurerId) {
      setNotification({ message: "Please select Primary Reinsurer", type: "error" })
      return
    }

    try {
      const payload = {
        policy_id: policyId,
        retained_amount: adjustedDeductible,
        primary_reinsurer_id: primaryReinsurerId,
        primary_reinsurer_ceded_amount: amountCededToPrimaryTreaty,
        ceded_amount: amountCededToPrimaryTreaty + totalAllocatedToOtherReinsurers,
        excess_amount: finalRemainingAmount,
        applied_treaty_limit: originalTreatyLayerMaxCover,
        reinsurer_allocations: otherReinsurerAllocations
          .filter((a) => a.allocatedAmount > 0 && a.reinsurerId)
          .map((a) => ({ reinsurer_id: a.reinsurerId, amount: a.allocatedAmount })),
        ceding_company_allocations: cedingCompanyAllocations
          .filter((a) => a.allocatedAmount > 0 && a.cedingCompanyId)
          .map((a) => ({ ceding_company_id: a.cedingCompanyId, amount: a.allocatedAmount })),
        final_remaining_amount: finalRemainingAmount,
        generate_invoice: generateInvoice,
        status: "processed",
      }

      const response = editingSessionId
        ? await axios.put(`${API_BASE_URL}/reinsurance-sessions/${editingSessionId}`, payload, {
            headers: { Authorization: `Bearer ${authToken}` },
          })
        : await axios.post(`${API_BASE_URL}/reinsurance-sessions`, payload, {
            headers: { Authorization: `Bearer ${authToken}` },
          })

      if (response.data.success) {
        setNotification({ message: "Reinsurance session saved successfully!", type: "success" })
        setTimeout(() => router.push("/dashboard/underwriters/reinsurance/reinsure"), 1500)
      }
    } catch (err) {
      setNotification({
        message: err.response?.data?.message || "Failed to save session",
        type: "error",
      })
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading reinsurance session...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="error-container">
          <div className="error-icon">
            <i className="fas fa-exclamation-circle"></i>
          </div>
          <h3>Error</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </DashboardLayout>
    )
  }

  if (!policyDetails) {
    return (
      <DashboardLayout>
        <div className="error-container">
          <p>Policy not found</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="reinsurance-session">
        {/* Header */}
        <div className="session-header">
          <div className="header-content">
            <h1>
              <i className="fas fa-handshake"></i>
              {editingSessionId ? "Edit Reinsurance Session" : "New Reinsurance Session"}
            </h1>
            <div className="session-info">
              <span className="policy-info">
                <i className="fas fa-file-contract"></i>
                Policy: {policyDetails.policy_number}
              </span>
              {editingSessionNo && (
                <span className="session-info">
                  <i className="fas fa-sync"></i>
                  Session: {editingSessionNo}
                </span>
              )}
            </div>
          </div>
          <button
            className="btn btn-outline-secondary"
            onClick={() => router.push("/dashboard/underwriters/reinsurance/reinsure")}
          >
            <i className="fas fa-arrow-left"></i>
            Back to List
          </button>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`alert ${notification.type === "success" ? "alert-success" : "alert-danger"}`}>
            <i className={`fas ${notification.type === "success" ? "fa-check-circle" : "fa-exclamation-triangle"}`}></i>
            {notification.message}
          </div>
        )}

        <div className="summary-metrics-section">
          <div className="summary-header">
            <h2>
              <i className="fas fa-chart-pie"></i> Reinsurance Summary
            </h2>
          </div>
          <div className="prominent-summary-blocks">
            <div className="summary-block-lg total-ceded-block-lg">
              <div className="block-icon-lg">
                <i className="fas fa-arrow-up"></i>
              </div>
              <div className="block-content-lg">
                <div className="block-label-lg">TOTAL CEDED</div>
                <div className="block-value-lg">
                  {formatAmount(amountCededToPrimaryTreaty + totalAllocatedToOtherReinsurers)}
                </div>
              </div>
            </div>

            <div className="summary-block-lg available-block-lg">
              <div className="block-icon-lg">
                <i className="fas fa-balance-scale"></i>
              </div>
              <div className="block-content-lg">
                <div className="block-label-lg">AVAILABLE AFTER RETENTION</div>
                <div className="block-value-lg">{formatAmount(amountAvailableAfterRetention)}</div>
              </div>
            </div>

            <div className="summary-block-lg final-remaining-block-lg">
              <div className="block-icon-lg">
                <i className="fas fa-arrow-down"></i>
              </div>
              <div className="block-content-lg">
                <div className="block-label-lg">FINAL REMAINING</div>
                <div className="block-value-lg">{formatAmount(finalRemainingAmount)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="container-fluid main-content">
          <div className="row">
            {/* Policy Summary Card */}
          {/* Policy Summary Card */}
<div className="col-md-6">
  <div className="card info-card policy-card">
    <div className="card-header blue-header">
      <h3>
        <i className="fas fa-file-contract"></i> Policy Summary
      </h3>
    </div>
    <div className="card-body compact-body">
      <div className="two-column-grid">
        {/* Column 1 */}
        <div className="column">
          <div className="info-item compact-item">
            <label>Sum Assured</label>
            <div className="amount-value">{formatAmount(policyCoverPrice)}</div>
          </div>
          <div className="info-item compact-item">
            <label>Premium</label>
            <div className="amount-value">{formatAmount(policyDetails.cover_details.premium_from_cover)}</div>
          </div>
          <div className="info-item compact-item">
            <label>Business Class</label>
            <div className="text-value">{policyDetails.business_class_name}</div>
          </div>
          <div className="info-item compact-item">
            <label>Cover Type</label>
            <div className="text-value">{policyDetails.specific_cover_type_name}</div>
          </div>
          {policyDetails.policy_type && (
            <div className="info-item compact-item">
              <label>Policy Type</label>
              <div className="text-value">{policyDetails.policy_type}</div>
            </div>
          )}
          {policyDetails.status && (
            <div className="info-item compact-item">
              <label>Status</label>
              <div className="text-value">{policyDetails.status}</div>
            </div>
          )}
        </div>

        {/* Column 2 */}
        <div className="column">
          {policyDetails.policy_details?.product_name && (
            <div className="info-item compact-item">
              <label>Product</label>
              <div className="text-value">{policyDetails.policy_details.product_name}</div>
            </div>
          )}
          {policyDetails.policy_details?.application_type && (
            <div className="info-item compact-item">
              <label>Application Type</label>
              <div className="text-value">{policyDetails.policy_details.application_type}</div>
            </div>
          )}
          {policyDetails.policy_details?.age && (
            <div className="info-item compact-item">
              <label>Age</label>
              <div className="text-value">{policyDetails.policy_details.age}</div>
            </div>
          )}
          {policyDetails.policy_details?.term && (
            <div className="info-item compact-item">
              <label>Term</label>
              <div className="text-value">{policyDetails.policy_details.term}</div>
            </div>
          )}
          {policyDetails.policy_details?.frequency && (
            <div className="info-item compact-item">
              <label>Frequency</label>
              <div className="text-value">{policyDetails.policy_details.frequency}</div>
            </div>
          )}
          {policyDetails.policy_details?.payment_method && (
            <div className="info-item compact-item">
              <label>Payment Method</label>
              <div className="text-value">{policyDetails.policy_details.payment_method}</div>
            </div>
          )}
          {(policyDetails.policy_details?.start_date || policyDetails.policy_details?.end_date) && (
            <div className="info-item compact-item date-item">
              <label>Cover Period</label>
              <div className="date-range">
                {policyDetails.policy_details.start_date && (
                  <span className="date">{new Date(policyDetails.policy_details.start_date).toLocaleDateString()}</span>
                )}
                {policyDetails.policy_details.start_date && policyDetails.policy_details.end_date && (
                  <span className="date-separator"> to </span>
                )}
                {policyDetails.policy_details.end_date && (
                  <span className="date">{new Date(policyDetails.policy_details.end_date).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
</div>

            {/* Treaty Info Card */}
            <div className="col-md-6">
              {matchedTreaty && (
                <div className="card info-card treaty-card">
                  <div className="card-header blue-header">
                    <h3>
                      <i className="fas fa-handshake"></i> Treaty Table Information
                    </h3>
                  </div>
                  <div className="card-body compact-body">
                    <div className="info-grid compact-grid">
                      <div className="info-item compact-item">
                        <label>Default FGI Retention</label>
                        <div className="amount-value">{formatAmount(fgiRetention)}</div>
                      </div>
                      <div className="info-item compact-item">
                        <label>Current Retention</label>
                        <div className={`amount-value ${isRetentionAdjusted ? "adjusted-value" : ""}`}>
                          {formatAmount(adjustedDeductible)}
                          {isRetentionAdjusted && (
                            <span className="adjustment-badge">
                              <i className="fas fa-pen"></i> Adj
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="info-item compact-item">
                        <label>Number of Lines</label>
                        <div className="text-value">{numberOfLines}</div>
                      </div>
                      <div className="info-item compact-item">
                        <label>Layer Limit</label>
                        <div className="amount-value">
                          {formatAmount(matchedTreaty.layer_cover || matchedTreaty.treaty_limit)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="container-fluid main-content">
          <div className="row">
            <div className="col-lg-9 col-md-8">
              <div className="card form-card">
                <div className="card-header blue-header">
                  <h3>
                    <i className="fas fa-tasks"></i> Reinsurance Allocation
                  </h3>
                </div>
                <div className="card-body">
                  {/* Retention Section */}
                  <div className="form-section">
                    <div className="section-header">
                      <h4>
                        <i className="fas fa-building"></i> Company Retention
                      </h4>
                      {isRetentionAdjusted && (
                        <button className="btn btn-outline-secondary btn-sm" onClick={handleResetRetention}>
                          <i className="fas fa-undo"></i> Reset to Default
                        </button>
                      )}
                    </div>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group">
                          <label>
                            FGI Retention Amount
                            {isRetentionAdjusted && (
                              <span className="adjustment-indicator">
                                <i className="fas fa-pen"></i> Adjusted
                              </span>
                            )}
                          </label>
                          <input
                            type="number"
                            className={`form-control ${isRetentionAdjusted ? "adjusted-field" : ""}`}
                            value={adjustedDeductible}
                            onChange={handleDeductibleChange}
                            placeholder="Enter retention amount"
                            min="0"
                            max={policyCoverPrice}
                          />
                          <div className="retention-info">
                            <small className="form-text text-muted">
                              <strong>Default:</strong> {formatAmount(fgiRetention)}
                            </small>
                            {isRetentionAdjusted && (
                              <small className="form-text text-warning">
                                <i className="fas fa-exclamation-triangle"></i>
                                Adjusted by {formatAmount(adjustedDeductible - fgiRetention)}
                              </small>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="amount-display green-underline">
                          <label>Available After Retention</label>
                          <div className="amount-value">{formatAmount(amountAvailableAfterRetention)}</div>
                          <small className="form-text text-muted calculation-breakdown">
                            {formatAmount(policyCoverPrice)} - {formatAmount(adjustedDeductible)} ={" "}
                            {formatAmount(amountAvailableAfterRetention)}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Primary Reinsurer */}
                  <div className="form-section primary-reinsurer">
                    <h4>
                      <i className="fas fa-star"></i> Primary Reinsurer
                    </h4>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group">
                          <label>Select Reinsurer</label>
                          <select
                            className="form-control"
                            value={primaryReinsurerId}
                            onChange={handlePrimaryReinsurerIdChange}
                          >
                            <option value="">Choose Reinsurer...</option>
                            {reinsurers.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label>Amount Ceded to Primary</label>
                          <input
                            type="number"
                            className="form-control"
                            value={amountCededToPrimaryTreaty}
                            onChange={handleAmountCededToPrimaryTreatyChange}
                            placeholder="Enter amount"
                            min="0"
                            max={amountAvailableAfterRetention}
                          />
                          <small className="form-text text-muted">
                            Max available: {formatAmount(amountAvailableAfterRetention)}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Other Reinsurers */}
                  <div className="form-section other-reinsurers">
                    <div className="section-header">
                      <h4>
                        <i className="fas fa-users"></i> Other Reinsurer Allocations
                      </h4>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={handleAddOtherReinsurerAllocation}
                        disabled={remainingForOtherReinsurers <= 0}
                      >
                        <i className="fas fa-plus"></i> Add
                      </button>
                    </div>

                    {otherReinsurerAllocations.map((alloc) => (
                      <div key={alloc._id} className="allocation-row red-underline">
                        <div className="row g-2">
                          <div className="col-md-5">
                            <div className="form-group mb-0">
                              <select
                                className="form-control"
                                value={alloc.reinsurerId}
                                onChange={(e) =>
                                  handleOtherReinsurerAllocationChange(alloc._id, "reinsurerId", e.target.value)
                                }
                              >
                                <option value="">Select Reinsurer</option>
                                {availableOtherReinsurers.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="col-md-5">
                            <div className="form-group mb-0">
                              <input
                                type="number"
                                className="form-control"
                                value={alloc.allocatedAmount}
                                onChange={(e) =>
                                  handleOtherReinsurerAllocationChange(alloc._id, "allocatedAmount", e.target.value)
                                }
                                placeholder="Amount"
                                min="0"
                                max={remainingForOtherReinsurers}
                              />
                            </div>
                          </div>
                          <div className="col-md-2">
                            <button
                              className="btn btn-danger btn-sm w-100"
                              onClick={() => handleRemoveOtherReinsurerAllocation(alloc._id)}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Ceding Companies */}
                  <div className="form-section ceding-companies">
                    <div className="section-header">
                      <h4>
                        <i className="fas fa-landmark"></i> Ceding Company Allocations
                      </h4>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={handleAddCedingCompanyAllocation}
                        disabled={remainingForCedingCompanies <= 0}
                      >
                        <i className="fas fa-plus"></i> Add
                      </button>
                    </div>

                    {cedingCompanyAllocations.map((alloc) => (
                      <div key={alloc._id} className="allocation-row">
                        <div className="row g-2">
                          <div className="col-md-5">
                            <div className="form-group mb-0">
                              <select
                                className="form-control"
                                value={alloc.cedingCompanyId}
                                onChange={(e) =>
                                  handleCedingCompanyAllocationChange(alloc._id, "cedingCompanyId", e.target.value)
                                }
                              >
                                <option value="">Select Ceding Company</option>
                                {availableCedingCompanies.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="col-md-5">
                            <div className="form-group mb-0">
                              <input
                                type="number"
                                className="form-control"
                                value={alloc.allocatedAmount}
                                onChange={(e) =>
                                  handleCedingCompanyAllocationChange(alloc._id, "allocatedAmount", e.target.value)
                                }
                                placeholder="Amount"
                                min="0"
                                max={remainingForCedingCompanies}
                              />
                            </div>
                          </div>
                          <div className="col-md-2">
                            <button
                              className="btn btn-danger btn-sm w-100"
                              onClick={() => handleRemoveCedingCompanyAllocation(alloc._id)}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Final Summary */}
                  <div className="form-section final-summary">
                    <div className="amount-display final-amount">
                      <label>Final Remaining Amount</label>
                      <div className="amount-value final-value">{formatAmount(finalRemainingAmount)}</div>
                      <small className="form-text text-muted">This amount remains after all allocations</small>
                    </div>
                  </div>

                  {/* Invoice Option */}
                  <div className="form-section invoice-section">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={generateInvoice}
                        onChange={(e) => setGenerateInvoice(e.target.checked)}
                        id="generateInvoice"
                      />
                      <label className="form-check-label" htmlFor="generateInvoice">
                        <i className="fas fa-receipt"></i> Generate Invoice Automatically
                      </label>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="form-section submit-section">
                    <button className="btn btn-lg btn-primary btn-submit" onClick={handleSubmit}>
                      <i className="fas fa-save"></i>
                      {editingSessionId ? "Update Session" : "Create Session"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .reinsurance-session {
            background: #f8f9fa;
            min-height: 100vh;
            padding: 0;
          }

          /* Header */
          .session-header {
            background: white;
            padding: 20px 30px;
            border-bottom: 2px solid #e9ecef;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
          }

          .session-header h1 {
            margin: 0;
            color: #2c3e50;
            font-size: 28px;
            font-weight: 600;
          }

          .session-header h1 i {
            color: #3498db;
            margin-right: 10px;
          }

          .session-info {
            display: flex;
            gap: 15px;
            margin-top: 8px;
            flex-wrap: wrap;
          }

          .session-info span {
            background: #f0f4f8;
            padding: 6px 12px;
            border-radius: 6px;
            font-size: 13px;
            color: #555;
          }

          /* PROMINENT FULL-WIDTH SUMMARY METRICS */
          .summary-metrics-section {
            background: white;
            padding: 30px;
            margin: 20px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          }

          .summary-header {
            margin-bottom: 25px;
            border-bottom: 2px solid #3498db;
            padding-bottom: 10px;
          }

          .summary-header h2 {
            margin: 0;
            color: #2c3e50;
            font-size: 22px;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .summary-header h2 i {
            color: #3498db;
            font-size: 24px;
          }

          .prominent-summary-blocks {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
          }

          .summary-block-lg {
            background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
            border-radius: 12px;
            padding: 25px;
            display: flex;
            align-items: center;
            gap: 20px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            border: 2px solid transparent;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
          }

          .summary-block-lg::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 5px;
          }

          .summary-block-lg:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
          }

          .total-ceded-block-lg::before {
            background: linear-gradient(90deg, #e74c3c, #c0392b);
          }

          .available-block-lg::before {
            background: linear-gradient(90deg, #3498db, #2980b9);
          }

          .final-remaining-block-lg::before {
            background: linear-gradient(90deg, #27ae60, #229954);
          }

          .block-icon-lg {
            width: 70px;
            height: 70px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            color: white;
            flex-shrink: 0;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          }

          .total-ceded-block-lg .block-icon-lg {
            background: linear-gradient(135deg, #e74c3c, #c0392b);
          }

          .available-block-lg .block-icon-lg {
            background: linear-gradient(135deg, #3498db, #2980b9);
          }

          .final-remaining-block-lg .block-icon-lg {
            background: linear-gradient(135deg, #27ae60, #229954);
          }

          .block-content-lg {
            flex: 1;
            min-width: 0;
          }

          .block-label-lg {
            font-size: 12px;
            color: #7f8c8d;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 8px;
          }

          .block-value-lg {
            font-size: 28px;
            font-weight: 800;
            color: #2c3e50;
            line-height: 1.1;
          }

          .main-content {
            padding: 20px;
          }

          /* Blue Header */
          .blue-header {
            background: linear-gradient(135deg, #3498db 0%, #2980b9 100%) !important;
            color: white;
            border-radius: 10px 10px 0 0 !important;
            padding: 16px 20px;
            border: none;
          }

          .blue-header h3 {
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          /* Cards */
          .card {
            border: none;
            border-radius: 10px;
            box-shadow: 0 2px 15px rgba(0,0,0,0.08);
            margin-bottom: 20px;
            transition: all 0.2s;
            overflow: hidden;
          }

          .card:hover {
            box-shadow: 0 4px 20px rgba(0,0,0,0.12);
          }

          .card-body {
            padding: 20px;
          }

          .compact-body {
            padding: 15px;
          }

          /* Compact Info Grid */
          .compact-grid {
            display: grid;
            gap: 12px;
          }

          .compact-item {
            padding: 12px !important;
            background: #f8f9fa !important;
            border-left: 4px solid #3498db !important;
            margin: 0 !important;
          }

          .compact-item label {
            font-size: 11px;
            color: #7f8c8d;
            font-weight: 700;
            text-transform: uppercase;
            margin-bottom: 4px;
          }

          .info-item {
            padding: 15px;
            border-radius: 8px;
            background: #f8f9fa;
            border-left: 4px solid #3498db;
          }

          .info-item label {
            font-size: 12px;
            color: #6c757d;
            font-weight: 600;
            text-transform: uppercase;
            margin-bottom: 5px;
          }

          .amount-value {
            font-size: 16px;
            font-weight: 700;
            color: #2c3e50;
          }

          .text-value {
            font-size: 14px;
            font-weight: 600;
            color: #495057;
          }

          /* Form Styles */
          .form-section {
            padding: 18px 0;
            border-bottom: 1px solid #e9ecef;
          }

          .form-section:last-of-type {
            border-bottom: none;
          }

          .form-section h4 {
            color: #2c3e50;
            font-weight: 600;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .form-section h4 i {
            color: #3498db;
            font-size: 18px;
          }

          .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
            gap: 10px;
          }

          .form-group {
            margin-bottom: 1rem;
          }

          .form-control {
            border: 2px solid #e9ecef;
            border-radius: 8px;
            padding: 10px 15px;
            font-size: 14px;
            transition: all 0.3s;
          }

          .form-control:focus {
            border-color: #3498db;
            box-shadow: 0 0 0 0.2rem rgba(52, 152, 219, 0.25);
          }

          .amount-display {
            background: #e8f4fd;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #3498db;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }

          .amount-display label {
            font-size: 12px;
            color: #6c757d;
            font-weight: 600;
            text-transform: uppercase;
            margin-bottom: 5px;
          }

          .green-underline {
            border-left: 4px solid #27ae60 !important;
            background: #e8f6ef !important;
          }

          .final-amount {
            background: linear-gradient(135deg, #e8f6ef 0%, #d5f4e6 100%) !important;
            text-align: center;
            padding: 20px;
          }

          .final-value {
            font-size: 24px !important;
            font-weight: 800 !important;
            color: #27ae60 !important;
          }

          .red-underline {
            border-left: 4px solid #e74c3c !important;
          }

          .allocation-row {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 10px;
            border: 1px solid #e9ecef;
          }

          .adjustment-badge {
            background: #e67e22;
            color: white;
            font-size: 10px;
            padding: 2px 6px;
            border-radius: 10px;
            margin-left: 8px;
            font-weight: 600;
          }

          .adjusted-value {
            color: #e67e22 !important;
          }

          .adjusted-field {
            border-color: #e67e22 !important;
            background-color: #fffaf0 !important;
          }

          .invoice-section {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 0;
          }

          .form-check-input:checked {
            background-color: #27ae60;
            border-color: #27ae60;
          }

          .form-check-label {
            font-weight: 600;
            color: #2c3e50;
            margin-left: 8px;
          }

          .btn-submit {
            width: 100%;
            padding: 15px;
            font-size: 16px;
            font-weight: 600;
            background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
            border: none;
            border-radius: 8px;
            color: white;
            transition: all 0.3s;
          }

          .btn-submit:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
          }

          .alert {
            border: none;
            border-radius: 8px;
            padding: 15px 20px;
            margin: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .loading-container, .error-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 50vh;
            text-align: center;
          }

          .spinner {
            width: 50px;
            height: 50px;
            border: 5px solid #f3f3f3;
            border-top: 5px solid #3498db;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 20px;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .error-icon {
            font-size: 48px;
            color: #e74c3c;
            margin-bottom: 20px;
          }

          @media (max-width: 992px) {
            .prominent-summary-blocks {
              grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            }

            .summary-block-lg {
              padding: 20px;
            }

            .block-value-lg {
              font-size: 22px;
            }
          }

          .two-column-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* Compact item styling for 2-column layout */
  .compact-item {
    padding: 12px !important;
    background: #f8f9fa !important;
    border-left: 4px solid #3498db !important;
    margin: 0 !important;
    min-height: 60px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .compact-item label {
    font-size: 11px;
    color: #7f8c8d;
    font-weight: 700;
    text-transform: uppercase;
    margin-bottom: 4px;
    line-height: 1.2;
  }

  .compact-item .amount-value {
    font-size: 14px;
    font-weight: 700;
    color: #2c3e50;
    line-height: 1.2;
  }

  .compact-item .text-value {
    font-size: 13px;
    font-weight: 600;
    color: #495057;
    line-height: 1.2;
  }

  /* Date range styling */
  .date-item {
    grid-column: 1 / -1;
  }

  .date-range {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
  }

  .date-separator {
    color: #6c757d;
    font-size: 12px;
    font-weight: 500;
  }

  .date {
    font-size: 13px;
    font-weight: 600;
    color: #495057;
    background: #e9ecef;
    padding: 2px 6px;
    border-radius: 4px;
  }

  /* Responsive design */
  @media (max-width: 1200px) {
    .two-column-grid {
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .column {
      gap: 10px;
    }
  }

  @media (max-width: 768px) {
    .compact-item {
      padding: 10px !important;
      min-height: 55px;
    }
  }

          @media (max-width: 768px) {
            .session-header {
              flex-direction: column;
              text-align: center;
            }

            .prominent-summary-blocks {
              grid-template-columns: 1fr;
            }

            .section-header {
              flex-direction: column;
              align-items: flex-start;
            }

            .allocation-row .row {
              gap: 8px;
            }

            .main-content {
              padding: 10px;
            }

            .summary-metrics-section {
              margin: 10px;
              padding: 20px;
            }
          }
        `}</style>
      </div>
    </DashboardLayout>
  )
}

export default ReinsuranceSession
