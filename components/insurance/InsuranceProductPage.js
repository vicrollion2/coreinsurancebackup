// components/insurance/InsuranceProductsOverview.js
import React, { useState, useEffect } from 'react';
import DashboardLayout from "@components/layoutunderwriter";
import Link from "next/link";
import { useRouter } from 'next/router';
import { API_BASE_URL, API_DOCUMENT_URL } from '@utils/api';

// Fallback formatter in case the import fails
const formatCurrency = (value) => {
  const numericValue = Number(value);
  
  if (!isNaN(numericValue)) {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(numericValue);
  }

  return 'N/A';
};

// Try to import from utils, but use fallback if it fails
let formatters;
try {
  formatters = require('@utils/formatters');
} catch (error) {
  formatters = { formatCurrency };
}

const InsuranceProductsOverview = () => {
  const router = useRouter();
  const currentProductId = router.query.products;

  // Limited insurance products as requested
  const insuranceProducts = [
    { id: 'motor-insurance', name: 'Motor Insurance', icon: 'ri-car-line' },
    { id: 'other-insurance', name: 'Other Insurance', icon: 'ri-shield-line' },
    { id: 'individual-life', name: 'Individual Life', icon: 'ri-user-heart-line' },
    { id: 'group-life', name: 'Group Life', icon: 'ri-group-line' }
  ];

  // Get current product
  const currentProduct = insuranceProducts.find(product => product.id === currentProductId);
  const productName = currentProduct ? currentProduct.name : 'Insurance Product';

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          {/* Header Section */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title mb-1">{productName}</h4>
                  <h5 className="card-subtitle text-primary">{productName} Policy Management</h5>
                  
                  <div className="merchant-info-box mt-3 p-3 bg-light rounded">
                    <h6 className="mb-2">Underwriting Department</h6>
                    <div className="row">
                      <div className="col-md-6">
                        <small className="text-muted">Underwriting ID: 36834633</small>
                      </div>
                      <div className="col-md-6">
                        <small className="text-muted">User: Busola Alao</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            {/* Left Sidebar - Insurance Products */}
            <div className="col-lg-3 col-md-4 mb-4">
              <div className="card">
                <div className="card-header">
                  <h6 className="mb-0">Insurance Products</h6>
                </div>
                <div className="card-body p-0">
                  <nav className="nav flex-column">
                    {insuranceProducts.map(product => {
                      const isActive = product.id === currentProductId;
                      return (
                        <Link
                          key={product.id}
                          href={`/dashboard/underwriters/policies/products/${product.id}`}
                          className={`nav-link text-start p-3 border-bottom ${
                            isActive ? 'active' : ''
                          }`}
                        >
                          <div className="d-flex align-items-center">
                            <i className={`${product.icon} me-3`}></i>
                            <div>
                              <div className="fw-medium">{product.name}</div>
                              <small className="text-muted">Manage policy</small>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="col-lg-9 col-md-8">
              <PolicyTable productName={productName} productId={currentProductId} />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .merchant-info-box {
          border-left: 4px solid #007bff;
        }
        
        .nav-link {
          border: none;
          background: none;
          text-align: left;
          color: #495057;
          transition: all 0.3s ease;
          text-decoration: none;
          position: relative;
        }
        
        .nav-link:hover {
          background-color: #f8f9fa;
          color: #007bff;
        }
        
        .nav-link.active {
          background-color: #e8f5e8;
          color: #2e7d32;
          position: relative;
        }
        
        .nav-link.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(to bottom, #28a745, #20c997);
          border-radius: 0 2px 2px 0;
          box-shadow: 0 0 8px rgba(40, 167, 69, 0.3);
        }
      `}</style>
    </DashboardLayout>
  );
};

// Policy Table Component
const PolicyTable = ({ productName, productId }) => {
  const [showModal, setShowModal] = useState(false);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending'); // Default to pending
  const [policyCounts, setPolicyCounts] = useState({});
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const router = useRouter();

  // Currency formatter function
  const formatCurrency = (value) => {
    const numericValue = Number(value);
    
    if (!isNaN(numericValue)) {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(numericValue);
    }

    return 'N/A';
  };

  // Get auth token
  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  // Fetch policy counts
  const fetchPolicyCounts = async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policies/counts`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch policy counts');
      }

      const data = await response.json();
      setPolicyCounts(data);
    } catch (error) {
      console.error('Error fetching policy counts:', error);
    }
  };

  // Fetch policies based on product and status
  const fetchPolicies = async () => {
    if (!productId) return;
    
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policies/${productId}?status=${statusFilter}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch policies');
      }

      const data = await response.json();
      
      if (data.error) {
        console.error('Error fetching policies:', data.error);
        setPolicies([]);
      } else {
        // Transform the data to match our frontend structure
        const transformedPolicies = data.map(policy => ({
          id: policy.id,
          policy_no: policy.policy_no,
          user: policy.user,
          status: policy.status,
          start_date: policy.start_date,
          premium: policy.premium,
          sum_assured: policy.sum_assured,
          // Add any other fields you need
        }));
        setPolicies(transformedPolicies);
      }
    } catch (error) {
      console.error('Error fetching policies:', error);
      setPolicies([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch policy details
  const fetchPolicyDetail = async (policyId) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policies/details/${policyId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch policy details');
      }

      const data = await response.json();
      
      if (data.error) {
        console.error('Error fetching policy details:', data.error);
        alert('Error fetching policy details');
      } else {
        setSelectedPolicy(data);
        setShowDetailModal(true);
      }
    } catch (error) {
      console.error('Error fetching policy details:', error);
      alert('Error fetching policy details');
    }
  };

  // Update policy status
  const updatePolicyStatus = async (policyId, newStatus) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policies/details/${policyId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update policy status');
      }

      const data = await response.json();
      
      if (data.error) {
        console.error('Error updating policy:', data.error);
        alert('Failed to update policy status');
      } else {
        alert('Policy status updated successfully');
        fetchPolicies(); // Refresh the list
        fetchPolicyCounts(); // Refresh counts
      }
    } catch (error) {
      console.error('Error updating policy:', error);
      alert('Failed to update policy status');
    }
  };

  // Create new policy
  const createNewPolicy = async (policyData) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policies`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...policyData,
          policy_type: productId.replace('-', '_'), // Convert to database format
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create policy');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating policy:', error);
      throw error;
    }
  };

  useEffect(() => {
    if (productId) {
      fetchPolicies();
      fetchPolicyCounts();
    }
  }, [productId, statusFilter]);

  const handleSave = async (data) => {
    try {
      await createNewPolicy(data);
      alert('Policy created successfully');
      setShowModal(false);
      fetchPolicies(); // Refresh the list
      fetchPolicyCounts(); // Refresh counts
    } catch (error) {
      alert('Failed to create policy');
    }
  };

  const handleEditPolicy = (policy) => {
    router.push(`/dashboard/underwriters/policies/products/${productId}/policy/${policy.id}`);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-success';
      case 'pending':
        return 'bg-warning';
      case 'rejected':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  const getCountForCurrentProduct = () => {
    if (!productId || !policyCounts[productId]) return { pending: 0, approved: 0 };
    return policyCounts[productId];
  };

  const counts = getCountForCurrentProduct();

  return (
    <>
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">All Policies - {productName}</h5>
          <div className="d-flex gap-2">
            {/* Status Toggle Switch */}
            <div className="btn-group" role="group">
              <input
                type="radio"
                className="btn-check"
                name="statusFilter"
                id="pendingFilter"
                autoComplete="off"
                checked={statusFilter === 'pending'}
                onChange={() => setStatusFilter('pending')}
              />
              <label className="btn btn-outline-warning" htmlFor="pendingFilter">
                Pending ({counts.pending || 0})
              </label>

              <input
                type="radio"
                className="btn-check"
                name="statusFilter"
                id="approvedFilter"
                autoComplete="off"
                checked={statusFilter === 'approved'}
                onChange={() => setStatusFilter('approved')}
              />
              <label className="btn btn-outline-success" htmlFor="approvedFilter">
                Approved ({counts.approved || 0})
              </label>
            </div>
            
            <button 
              className="btn btn-primary"
              onClick={() => setShowModal(true)}
            >
              <i className="ri-add-line me-2"></i>Add Policy
            </button>
          </div>
        </div>
        <div className="card-body">
          {/* Filter Section */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="ri-search-line"></i>
                </span>
                <input type="text" className="form-control" placeholder="Search policies..." />
              </div>
            </div>
            <div className="col-md-3">
              <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="col-md-3">
              <button className="btn btn-outline-secondary w-100">
                <i className="ri-filter-line me-2"></i>Advanced Filter
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2 text-muted">Loading policies...</p>
            </div>
          )}

          {/* Policies Table */}
          {!loading && (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Policy Details</th>
                    <th>Policy Holder</th>
                    <th>Effective Date</th>
                    <th>Premium</th>
                    <th>Sum Assured</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map(policy => (
                    <tr key={policy.id} className="policy-row">
                      <td>
                        <div className="fw-medium text-primary">{policy.policy_no || 'N/A'}</div>
                        <small className="text-muted">ID: {policy.id}</small>
                      </td>
                      <td>
                        <div className="fw-medium">
                          {policy.user ? `${policy.user.firstname} ${policy.user.lastname}` : 'N/A'}
                        </div>
                        <small className="text-muted">{productName}</small>
                      </td>
                      <td>{policy.start_date || 'N/A'}</td>
                      <td className="fw-medium text-success">
                        {formatCurrency(policy.premium)}
                      </td>
                      <td className="fw-medium text-info">
                        {formatCurrency(policy.sum_assured)}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(policy.status)}`}>
                          {policy.status || 'unknown'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEditPolicy(policy)}
                            title="Edit Policy"
                          >
                            <i className="ri-edit-line"></i>
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-info" 
                            title="View Details"
                            onClick={() => fetchPolicyDetail(policy.id)}
                          >
                            <i className="ri-eye-line"></i>
                          </button>
                          {policy.status === 'pending' && (
                            <button 
                              className="btn btn-sm btn-outline-success" 
                              title="Approve Policy"
                              onClick={() => updatePolicyStatus(policy.id, 'approved')}
                            >
                              <i className="ri-check-line"></i>
                            </button>
                          )}
                          {policy.status === 'pending' && (
                            <button 
                              className="btn btn-sm btn-outline-danger" 
                              title="Reject Policy"
                              onClick={() => updatePolicyStatus(policy.id, 'rejected')}
                            >
                              <i className="ri-close-line"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Empty State */}
          {!loading && policies.length === 0 && (
            <div className="text-center py-5">
              <i className="ri-file-text-line ri-4x text-muted mb-3"></i>
              <h5 className="text-muted">No {statusFilter} policies found</h5>
              <p className="text-muted">Get started by creating your first {productName.toLowerCase()} policy</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowModal(true)}
              >
                <i className="ri-add-line me-2"></i>Add Policy
              </button>
            </div>
          )}
        </div>
      </div>

      <AddPolicyModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
        productName={productName}
      />

      {/* Policy Detail Modal */}
      {selectedPolicy && (
        <PolicyDetailModal 
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedPolicy(null);
          }}
          policy={selectedPolicy}
          onStatusUpdate={updatePolicyStatus}
          formatCurrency={formatCurrency}
        />
      )}

      <style jsx>{`
        .policy-row {
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .policy-row:hover {
          background-color: #f8f9fa;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .table th {
          font-weight: 600;
          color: #495057;
        }
        
        .badge {
          font-size: 0.75em;
          padding: 0.375rem 0.75rem;
        }
        
        .btn-group .btn {
          padding: 0.375rem 1rem;
        }
      `}</style>
    </>
  );
};

// Policy Detail Modal Component
const PolicyDetailModal = ({ isOpen, onClose, policy, onStatusUpdate, formatCurrency }) => {
  if (!isOpen || !policy) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Policy Details - {policy.policy_no}</h5>
          <button type="button" className="btn-close" onClick={onClose}></button>
        </div>
        <div className="modal-body">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-bold">Policy Number</label>
              <p>{policy.policy_no || 'N/A'}</p>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Status</label>
              <div>
                <span className={`badge ${policy.status === 'approved' ? 'bg-success' : policy.status === 'pending' ? 'bg-warning' : 'bg-danger'}`}>
                  {policy.status}
                </span>
              </div>
            </div>
            
            <div className="col-md-6">
              <label className="form-label fw-bold">Policy Holder</label>
              <p>{policy.user ? `${policy.user.firstname} ${policy.user.lastname}` : 'N/A'}</p>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Email</label>
              <p>{policy.user?.email || 'N/A'}</p>
            </div>
            
            <div className="col-md-6">
              <label className="form-label fw-bold">Phone</label>
              <p>{policy.user?.phone || 'N/A'}</p>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Start Date</label>
              <p>{policy.start_date || 'N/A'}</p>
            </div>
            
            <div className="col-md-6">
              <label className="form-label fw-bold">Premium</label>
              <p className="text-success fw-bold">
                {formatCurrency(policy.premium)}
              </p>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Sum Assured</label>
              <p className="text-info fw-bold">
                {formatCurrency(policy.sum_assured)}
              </p>
            </div>
            
            {policy.kyc_details && (
              <div className="col-12">
                <label className="form-label fw-bold">KYC Details</label>
                <div className="bg-light p-3 rounded">
                  <pre className="mb-0">{JSON.stringify(policy.kyc_details, null, 2)}</pre>
                </div>
              </div>
            )}
            
            {policy.documents && policy.documents.length > 0 && (
              <div className="col-12">
                <label className="form-label fw-bold">Documents</label>
                <div className="list-group">
                  {policy.documents.map(doc => (
                    <div key={doc.id} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h6 className="mb-1">{doc.document_name}</h6>
                          <small className="text-muted">
                            Uploaded by: {doc.uploader ? `${doc.uploader.firstname} ${doc.uploader.lastname}` : 'Unknown'} 
                            on {new Date(doc.created_at).toLocaleDateString()}
                          </small>
                        </div>
                        <button className="btn btn-sm btn-outline-primary">
                          <i className="ri-download-line"></i> Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {policy.status === 'pending' && (
            <div className="row mt-4">
              <div className="col-12">
                <div className="d-flex gap-2 justify-content-end">
                  <button 
                    className="btn btn-success"
                    onClick={() => onStatusUpdate(policy.id, 'approved')}
                  >
                    <i className="ri-check-line me-2"></i>Approve Policy
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={() => onStatusUpdate(policy.id, 'rejected')}
                  >
                    <i className="ri-close-line me-2"></i>Reject Policy
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1050;
        }
        .modal-content {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 800px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        .modal-header {
          padding: 1.5rem;
          border-bottom: 1px solid #dee2e6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f9fa;
          border-radius: 12px 12px 0 0;
        }
        .modal-body {
          padding: 1.5rem;
        }
        .btn-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #6c757d;
        }
        .btn-close:hover {
          color: #000;
        }
      `}</style>
    </div>
  );
};

// Add Policy Modal Component
const AddPolicyModal = ({ isOpen, onClose, onSave, productName }) => {
  const [formData, setFormData] = useState({
    policyNumber: '',
    policyHolder: '',
    effectiveDate: '',
    businessService: '',
    agentService: '',
    businessType: '',
    premium: '',
    sumAssured: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await onSave(formData);
      setFormData({
        policyNumber: '',
        policyHolder: '',
        effectiveDate: '',
        businessService: '',
        agentService: '',
        businessType: '',
        premium: '',
        sumAssured: ''
      });
    } catch (error) {
      console.error('Error saving policy:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Add New {productName} Policy</h5>
          <button type="button" className="btn-close" onClick={onClose}></button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Policy Number *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="policyNumber"
                  value={formData.policyNumber}
                  onChange={handleChange}
                  required 
                  placeholder="e.g., 2025/01/001(CAS)"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Policy Holder *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="policyHolder"
                  value={formData.policyHolder}
                  onChange={handleChange}
                  required
                  placeholder="Policy holder name"
                />
              </div>
              
              <div className="col-md-6">
                <label className="form-label">Effective Date *</label>
                <input 
                  type="date" 
                  className="form-control" 
                  name="effectiveDate"
                  value={formData.effectiveDate}
                  onChange={handleChange}
                  required 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Premium Amount</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="premium"
                  value={formData.premium}
                  onChange={handleChange}
                  placeholder="e.g., 5000"
                />
              </div>
              
              <div className="col-md-6">
                <label className="form-label">Sum Assured</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="sumAssured"
                  value={formData.sumAssured}
                  onChange={handleChange}
                  placeholder="e.g., 50000"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Business Service</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="businessService"
                  value={formData.businessService}
                  onChange={handleChange}
                  placeholder="Business service type"
                />
              </div>
              
              <div className="col-md-6">
                <label className="form-label">Agent/Service</label>
                <input 
                  type="text" 
                  className="form-control" 
                  name="agentService"
                  value={formData.agentService}
                  onChange={handleChange}
                  placeholder="Agent or service provider"
                />
              </div>
              
              <div className="col-md-6">
                <label className="form-label">Business Type</label>
                <select 
                  className="form-select"
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                >
                  <option value="">Select Business Type</option>
                  <option value="Customers Following">Customers Following</option>
                  <option value="Direct Business">Direct Business</option>
                  <option value="Reinsurance">Reinsurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            
            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    Creating...
                  </>
                ) : (
                  <>
                    <i className="ri-save-line me-2"></i>Create Policy
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1050;
        }
        .modal-content {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        .modal-header {
          padding: 1.5rem;
          border-bottom: 1px solid #dee2e6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f9fa;
          border-radius: 12px 12px 0 0;
        }
        .modal-body {
          padding: 1.5rem;
        }
        .btn-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #6c757d;
        }
        .btn-close:hover {
          color: #000;
        }
      `}</style>
    </div>
  );
};

export default InsuranceProductsOverview;