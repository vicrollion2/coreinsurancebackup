/* ReinsuranceTreatyManager.jsx */
import React, { useEffect, useState, useRef, useCallback } from 'react';
import DashboardLayout from '@components/layout';   // <-- adjust path if needed
import { API_BASE_URL } from '@utils/api';           // <-- adjust path if needed

const ReinsuranceTreatyManager = () => {
  /* --------------------------------------------------------------------- *
   *  STATE
   * --------------------------------------------------------------------- */
  const [treaties, setTreaties] = useState([]);
  const [hierarchy, setHierarchy] = useState([]);
  const [options, setOptions] = useState([]);               // dropdown options
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBusinessClass, setSelectedBusinessClass] = useState('all');
  const [viewMode, setViewMode] = useState('table');        // 'table' | 'hierarchy'
  const fileInputRef = useRef(null);

  /* --------------------------------------------------------------------- *
   *  AUTH HELPERS
   * --------------------------------------------------------------------- */
  const getAuthToken = () => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');
    return token;
  };
  const isAuthenticated = () => !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  /* --------------------------------------------------------------------- *
   *  API CALLS (memoised)
   * --------------------------------------------------------------------- */
  const fetchOptions = useCallback(async () => {
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/treaties/options`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setOptions(data.options || []);
    } catch (err) {
      console.error('options fetch error:', err);
    }
  }, []);

  const fetchTreaties = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/treaties`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setTreaties(data.treaties || []);
    } catch (err) {
      setError('Failed to load treaties: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchHierarchy = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/treaties/hierarchy`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setHierarchy(data.hierarchy || []);
    } catch (err) {
      setError('Failed to load hierarchy: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* --------------------------------------------------------------------- *
   *  FILE UPLOAD
   * --------------------------------------------------------------------- */
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!/\.(xlsx|xls)$/i.test(file.name)) {
      setUploadMessage({ type: 'error', message: 'Only .xlsx or .xls files are allowed.' });
      return;
    }

    setIsUploading(true);
    setUploadMessage(null);
    const formData = new FormData();
    formData.append('excel_file', file);

    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/upload-treaties`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setUploadMessage({
        type: 'success',
        message: data.message,
        records: data.records_created,
      });

      // refresh data
      fetchOptions();
      if (viewMode === 'hierarchy') fetchHierarchy();
      else fetchTreaties();
    } catch (err) {
      setUploadMessage({
        type: 'error',
        message: err.message.includes('401') ? 'Session expired – please log in again.' : err.message,
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  /* --------------------------------------------------------------------- *
   *  FILTER BY BUSINESS CLASS
   * --------------------------------------------------------------------- */
  const handleBusinessClassChange = (e) => {
    const val = e.target.value;
    setSelectedBusinessClass(val);

    if (val === 'all') {
      viewMode === 'hierarchy' ? fetchHierarchy() : fetchTreaties();
      return;
    }

    const selected = options.find((o) => o.value === val);
    if (!selected) return;

    if (selected.is_parent) {
      const filtered = treaties.filter(
        (t) =>
          t.parent_business_class === selected.label ||
          t.class_of_business === selected.label
      );
      setTreaties(filtered);
    } else {
      const child = treaties.find((t) => t.id == val);
      if (child) setTreaties([child]);
    }
  };

  /* --------------------------------------------------------------------- *
   *  EFFECTS
   * --------------------------------------------------------------------- */
  useEffect(() => {
    if (isAuthenticated()) {
      fetchOptions();
      if (viewMode === 'hierarchy') fetchHierarchy();
      else fetchTreaties();
    }
  }, [viewMode, fetchOptions, fetchHierarchy, fetchTreaties]);

  /* --------------------------------------------------------------------- *
   *  HELPERS
   * --------------------------------------------------------------------- */
  const formatCurrency = (val) => {
    if (!val || isNaN(val)) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getBadgeClass = (type) => {
    const map = {
      Surplus: 'bg-primary',
      Suplus: 'bg-primary',
      'Quota Share': 'bg-success',
      'XOL Layer': 'bg-warning text-dark',
      Limit: 'bg-info',
    };
    return map[type] || 'bg-secondary';
  };

  /* --------------------------------------------------------------------- *
   *  DROPDOWN OPTION RENDERER (bold + indent + XOL details)
   * --------------------------------------------------------------------- */
  const renderDropdownOption = (opt) => {
    const isParent = opt.is_parent === 1;
    const isChild = opt.level === 1;
    const isXOL = opt.type_of_treaty === 'XOL Layer';
    const isLimit = opt.type_of_treaty === 'Limit';

    let label = opt.label;

    if (isXOL && opt.deductible && opt.layer_cover) {
      label += ` (Ded: ${formatCurrency(opt.deductible)}, Cover: ${formatCurrency(opt.layer_cover)})`;
    }
    if (isLimit && opt.no_of_lines) {
      label += ` (${opt.no_of_lines})`;
    }

    return (
      <option
        key={opt.value}
        value={opt.value}
        style={{
          fontWeight: isParent ? 'bold' : 'normal',
          color: isParent ? '#2c3e50' : '#495057',
          backgroundColor: isParent ? '#f8f9fa' : 'white',
          paddingLeft: isChild ? '28px' : '12px',
          fontSize: isChild ? '0.9em' : '1em',
        }}
      >
        {isChild ? `└─ ${label}` : label}
        {isParent && ` (${opt.category === 'general_business' ? 'General' : 'Life'})`}
      </option>
    );
  };

  /* --------------------------------------------------------------------- *
   *  HIERARCHY (Accordion) VIEW
   * --------------------------------------------------------------------- */
  const renderHierarchyView = () => {
    if (isLoading) {
      return (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading…</span>
          </div>
          <p className="mt-2 text-muted">Loading hierarchy…</p>
        </div>
      );
    }

    if (hierarchy.length === 0) {
      return (
        <div className="text-center p-5 text-muted">
          <p>No treaty data found.</p>
          <p className="small">Upload an Excel file to populate the table.</p>
        </div>
      );
    }

    return (
      <div className="accordion" id="treatyAccordion">
        {hierarchy.map((item, idx) => (
          <div className="accordion-item" key={idx}>
            <h2 className="accordion-header">
              <button
                className="accordion-button collapsed"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target={`#collapse-${idx}`}
              >
                <div className="d-flex align-items-center w-100">
                  <strong className="me-3">{item.parent.class_of_business}</strong>
                  <span
                    className={`badge ${
                      item.parent.product_category === 'general_business' ? 'bg-info' : 'bg-success'
                    } me-2`}
                  >
                    {item.parent.product_category === 'general_business' ? 'General' : 'Life'}
                  </span>
                  {item.parent.type_of_treaty && (
                    <span className={`badge ${getBadgeClass(item.parent.type_of_treaty)} me-2`}>
                      {item.parent.type_of_treaty}
                    </span>
                  )}
                  {item.parent.saplc_retention && (
                    <small className="text-muted ms-auto">
                      Ret: {formatCurrency(item.parent.saplc_retention)}
                    </small>
                  )}
                </div>
              </button>
            </h2>

            <div
              id={`collapse-${idx}`}
              className="accordion-collapse collapse"
              data-bs-parent="#treatyAccordion"
            >
              <div className="accordion-body p-0">
                {item.children.length === 0 ? (
                  <p className="text-center text-muted py-3 mb-0">No sub-items</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-hover mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Sub-Class</th>
                          <th>Type</th>
                          <th className="text-end">Retention</th>
                          <th className="text-center">Lines</th>
                          <th className="text-end">Limit</th>
                          <th className="text-end">Capacity</th>
                          <th className="text-end">Deductible</th>
                          <th className="text-end">Layer Cover</th>
                        </tr>
                      </thead>
                      <tbody>
                        {item.children.map((child, i) => (
                          <tr key={i}>
                            <td>
                              <strong>{child.class_of_business}</strong>
                            </td>
                            <td>
                              <span className={`badge ${getBadgeClass(child.type_of_treaty)}`}>
                                {child.type_of_treaty || 'N/A'}
                              </span>
                            </td>
                            <td className="text-end">{formatCurrency(child.saplc_retention)}</td>
                            <td className="text-center">{child.no_of_lines || 'N/A'}</td>
                            <td className="text-end">{formatCurrency(child.treaty_limit)}</td>
                            <td className="text-end">{formatCurrency(child.gross_capacity)}</td>
                            <td className="text-end">{formatCurrency(child.deductible)}</td>
                            <td className="text-end">{formatCurrency(child.layer_cover)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  /* --------------------------------------------------------------------- *
   *  TABLE VIEW
   * --------------------------------------------------------------------- */
  const renderTableView = () => {
    if (isLoading) {
      return (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted">Loading treaties…</p>
        </div>
      );
    }

    if (treaties.length === 0) {
      return (
        <div className="text-center p-5 text-muted">
          <p>No treaties found.</p>
          <p className="small">Upload an Excel file to get started.</p>
        </div>
      );
    }

    return (
      <div className="table-responsive">
        <table className="table table-hover table-striped">
          <thead className="table-light">
            <tr>
              <th>Business Class</th>
              <th>Parent</th>
              <th>Type</th>
              <th>Category</th>
              <th className="text-end">Retention</th>
              <th className="text-center">Lines</th>
              <th className="text-end">Limit</th>
              <th className="text-end">Capacity</th>
              <th className="text-end">Deductible</th>
              <th className="text-end">Layer Cover</th>
            </tr>
          </thead>
          <tbody>
            {treaties.map((t) => (
              <tr key={t.id}>
                <td>
                  <strong>{t.class_of_business}</strong>
                </td>
                <td>
                  {t.parent_business_class ? (
                    <span className="text-muted small">{t.parent_business_class}</span>
                  ) : (
                    <span className="badge bg-primary">Independent</span>
                  )}
                </td>
                <td>
                  <span className={`badge ${getBadgeClass(t.type_of_treaty)}`}>
                    {t.type_of_treaty || 'N/A'}
                  </span>
                </td>
                <td>
                  <span
                    className={`badge ${
                      t.product_category === 'general_business' ? 'bg-info' : 'bg-success'
                    }`}
                  >
                    {t.product_category === 'general_business' ? 'General' : 'Life'}
                  </span>
                </td>
                <td className="text-end">{formatCurrency(t.saplc_retention)}</td>
                <td className="text-center">{t.no_of_lines || 'N/A'}</td>
                <td className="text-end">{formatCurrency(t.treaty_limit)}</td>
                <td className="text-end">{formatCurrency(t.gross_capacity)}</td>
                <td className="text-end">{formatCurrency(t.deductible)}</td>
                <td className="text-end">{formatCurrency(t.layer_cover)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  /* --------------------------------------------------------------------- *
   *  AUTH GUARD
   * --------------------------------------------------------------------- */
  if (!isAuthenticated()) {
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="alert alert-warning text-center">
            <h4>Authentication Required</h4>
            <p>Please log in to access the Reinsurance Treaty Manager.</p>
            <a href="/login" className="btn btn-primary">
              Go to Login
            </a>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  /* --------------------------------------------------------------------- *
   *  MAIN RENDER
   * --------------------------------------------------------------------- */
  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">

        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h4 className="mb-0">Reinsurance Treaty Manager</h4>
            <small className="text-muted">
              Token: {localStorage.getItem('token') ? 'Present' : 'Missing'} | API:{' '}
              {API_BASE_URL} | View: {viewMode}
            </small>
          </div>
          <div>
            <button
              className="btn btn-sm btn-outline-info me-2"
              onClick={() => {
                fetchOptions();
                viewMode === 'hierarchy' ? fetchHierarchy() : fetchTreaties();
              }}
            >
              Refresh
            </button>
            <button
              className="btn btn-sm btn-outline-warning me-2"
              onClick={handleLogout}
            >
              Logout
            </button>
            <button
              className="btn btn-primary"
              onClick={() => fileInputRef.current.click()}
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Uploading…
                </>
              ) : (
                'Upload Treaty Excel'
              )}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              accept=".xlsx,.xls"
            />
          </div>
        </div>

        {/* Upload Message */}
        {uploadMessage && (
          <div
            className={`alert ${
              uploadMessage.type === 'success' ? 'alert-success' : 'alert-danger'
            } alert-dismissible fade show`}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                {uploadMessage.message}
                {uploadMessage.records && (
                  <span className="badge bg-light text-dark ms-2">
                    Records: {uploadMessage.records}
                  </span>
                )}
              </div>
              <button className="btn-close" onClick={() => setUploadMessage(null)}></button>
            </div>
          </div>
        )}

        {/* General Error */}
        {error && (
          <div className="alert alert-danger alert-dismissible fade show">
            <div className="d-flex justify-content-between align-items-center">
              <div>{error}</div>
              <button className="btn-close" onClick={() => setError(null)}></button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="card mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label fw-bold">View Mode</label>
                <div className="btn-group w-100">
                  <button
                    className={`btn ${
                      viewMode === 'table' ? 'btn-primary' : 'btn-outline-primary'
                    }`}
                    onClick={() => setViewMode('table')}
                  >
                    Table
                  </button>
                  <button
                    className={`btn ${
                      viewMode === 'hierarchy' ? 'btn-primary' : 'btn-outline-primary'
                    }`}
                    onClick={() => setViewMode('hierarchy')}
                  >
                    Hierarchy
                  </button>
                </div>
              </div>

              <div className="col-md-8">
                <label className="form-label fw-bold">Filter by Business Class</label>
                <select
                  className="form-select"
                  value={selectedBusinessClass}
                  onChange={handleBusinessClassChange}
                  disabled={viewMode === 'hierarchy'}
                >
                  <option value="all">All Classes</option>
                  {options.map(renderDropdownOption)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              {viewMode === 'table' ? 'Treaty Table' : 'Treaty Hierarchy'}
              <span className="badge bg-primary ms-2">
                {viewMode === 'table' ? treaties.length : hierarchy.length}
              </span>
            </h5>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={viewMode === 'table' ? fetchTreaties : fetchHierarchy}
              disabled={isLoading}
            >
              {isLoading ? 'Loading…' : 'Refresh'}
            </button>
          </div>

          <div className="card-body p-0">
            {viewMode === 'table' ? renderTableView() : renderHierarchyView()}
          </div>
        </div>

        {/* Footer Info */}
        <div className="card mt-4">
          <div className="card-body">
            <h6>About This Tool</h6>
            <p className="small text-muted mb-0">
              Upload <code>SA Summary of 2025 REIN Treaty.xlsx</code> to auto-parse:
              <br />• <strong>Bold rows</strong> → main parents (shown bold in dropdown)
              <br />• <strong>Non-bold rows</strong> → children of the last bold row
              <br />• Motor XOL layers → deductible & cover displayed
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReinsuranceTreatyManager;