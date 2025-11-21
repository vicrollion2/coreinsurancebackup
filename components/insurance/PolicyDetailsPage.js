
import React, { useState, useEffect } from 'react';
import DashboardLayout from "@components/layoutunderwriter";
import FirePrivateDwellingForm from "@components/coverforms/FirePrivateDwellingForm";
import GoodsInTransitSingleTransitForm from "@components/coverforms/GoodsInTransitSingleTransitForm";
import GoodsInTransitOpenCoverForm from "@components/coverforms/GoodsInTransitOpenCoverForm";
import Link from "next/link";
import { useRouter } from 'next/router';
import { API_BASE_URL, API_DOCUMENT_URL } from '@utils/api';

const PolicyDetailsPage = () => {
  const [activeTab, setActiveTab] = useState('policy');
  const [policyData, setPolicyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();
  
  const { products: productId, policy: policyId } = router.query;

  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  const fetchPolicyDetails = async () => {
    if (!policyId) return;
    
    setLoading(true);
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
        throw new Error(data.error);
      } else {
        setPolicyData(data);
      }
    } catch (error) {
      console.error('Error fetching policy details:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (policyId) {
      fetchPolicyDetails();
    }
  }, [policyId]);

  const productNames = {
    'motor-insurance': 'Motor Insurance',
    'other-insurance': 'Other Insurance',
    'individual-life': 'Individual Life',
    'group-life': 'Group Life'
  };

  const productName = productNames[productId] || 'Insurance Product';

  const mainTabs = [
    { id: 'policy', label: 'Policy Details', icon: 'ri-file-text-line' },
    { id: 'coverage', label: 'Coverage Details', icon: 'ri-shield-check-line' },
    { id: 'payments', label: 'Payments', icon: 'ri-money-dollar-circle-line' },
    { id: 'debit-notes', label: 'Debit Notes', icon: 'ri-bill-line' },
    { id: 'reinsurance', label: 'Reinsurance', icon: 'ri-shield-line' },
    { id: 'endorsements', label: 'Endorsements', icon: 'ri-edit-line' },
    { id: 'claims', label: 'Claims', icon: 'ri-alert-line' },
    { id: 'renewals', label: 'Renewals', icon: 'ri-refresh-line' },
    { id: 'documents', label: 'Documents', icon: 'ri-folder-line' },
    { id: 'history', label: 'History', icon: 'ri-history-line' }
  ];

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="card">
          <div className="card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2 text-muted">Loading policy details...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="ri-error-warning-line ri-4x text-danger mb-3"></i>
            <h5 className="text-danger">Error Loading Policy</h5>
            <p className="text-muted">{error}</p>
            <button 
              className="btn btn-primary"
              onClick={fetchPolicyDetails}
            >
              <i className="ri-refresh-line me-2"></i>Retry
            </button>
          </div>
        </div>
      );
    }

    if (!policyData) {
      return (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="ri-file-text-line ri-4x text-muted mb-3"></i>
            <h5 className="text-muted">Policy Not Found</h5>
            <p className="text-muted">The requested policy could not be found.</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'policy': return <PolicyDetailsForm policyData={policyData} productName={productName} onUpdate={fetchPolicyDetails} />;
      case 'coverage': return <CoverageContent policyData={policyData} productName={productName} onUpdate={fetchPolicyDetails} />;
      case 'payments': return <PaymentsContent policyData={policyData} onUpdate={fetchPolicyDetails} />;
      case 'debit-notes': return <DebitNotesContent policyData={policyData} />;
      case 'reinsurance': return <ReinsuranceContent policyData={policyData} />;
      case 'endorsements': return <EndorsementsContent policyData={policyData} />;
      case 'claims': return <ClaimsContent policyData={policyData} />;
      case 'renewals': return <RenewalsContent policyData={policyData} />;
      case 'documents': return <DocumentsContent policyData={policyData} />;
      case 'history': return <HistoryContent policyData={policyData} />;
      default: return <PolicyDetailsForm policyData={policyData} productName={productName} onUpdate={fetchPolicyDetails} />;
    }
  }; // <-- This closing brace was missing

  if (loading && !policyData) {
    return (
      <DashboardLayout>
        <div className="content-wrapper">
          <div className="container-fluid flex-grow-1">
            <div className="row">
              <div className="col-12">
                <div className="card">
                  <div className="card-body text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2 text-muted">Loading policy details...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-fluid flex-grow-1">
          <div className="row mb-4">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <button 
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => router.back()}
                        title="Go back to previous page"
                      >
                        <i className="ri-arrow-left-line me-2"></i>Back
                      </button>
                      
                      <nav aria-label="breadcrumb" className="mb-0">
                        <ol className="breadcrumb mb-0">
                          <li className="breadcrumb-item">
                            <Link href="/dashboard/underwriters/policies/allpolicies" className="text-decoration-none">
                              All Policies
                            </Link>
                          </li>
                          <li className="breadcrumb-item">
                            <Link 
                              href={`/dashboard/underwriters/policies/products/${productId}`}
                              className="text-decoration-none"
                            >
                              {productName}
                            </Link>
                          </li>
                          <li className="breadcrumb-item active" aria-current="page">
                            {policyData?.policy_no || 'Loading...'}
                          </li>
                        </ol>
                      </nav>
                    </div>
                    
                    <div className="d-flex gap-2">
                      <Link 
                        href="/dashboard/underwriters/policies/allpolicies"
                        className="btn btn-outline-primary btn-sm"
                      >
                        <i className="ri-list-check-2 me-2"></i>All Policies
                      </Link>
                      <Link 
                        href={`/dashboard/underwriters/policies/products/${productId}`}
                        className="btn btn-outline-info btn-sm"
                      >
                        <i className="ri-arrow-left-circle-line me-2"></i>{productName} Overview
                      </Link>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h4 className="card-title mb-1">Policy: {policyData?.policy_no || 'N/A'}</h4>
                      <h5 className="card-subtitle text-primary mb-3">
                        Policy Holder: {policyData?.user ? `${policyData.user.firstname} ${policyData.user.lastname}` : 'N/A'}
                      </h5>
                      
                      <div className="policy-info-pills d-flex gap-2 flex-wrap">
                        <span className="badge bg-primary px-3 py-2">{productName}</span>
                        <span className={`badge px-3 py-2 ${policyData?.status === 'approved' ? 'bg-success' : policyData?.status === 'pending' ? 'bg-warning' : 'bg-danger'}`}>
                          {policyData?.status || 'Unknown'}
                        </span>
                        <span className="badge bg-info px-3 py-2">Premium: {formatCurrency(policyData?.premium)}</span>
                        <span className="badge bg-secondary px-3 py-2">Effective: {policyData?.start_date || 'N/A'}</span>
                        {policyData?.sum_assured && (
                          <span className="badge bg-success px-3 py-2">Sum Assured: {formatCurrency(policyData.sum_assured)}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="d-flex gap-2">
                      <button className="btn btn-outline-primary">
                        <i className="ri-download-line me-2"></i>Export
                      </button>
                      <button className="btn btn-outline-secondary">
                        <i className="ri-printer-line me-2"></i>Print
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-12">
              <div className="card mb-4">
                <div className="card-body p-0">
                  <div className="policy-tabs">
                    {mainTabs.map(tab => (
                      <button
                        key={tab.id}
                        className={`policy-tab-button ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <i className={`${tab.icon} me-2`}></i>
                        {tab.label}
                        {activeTab === tab.id && (
                          <span className="active-indicator"></span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .policy-tabs {
          display: flex;
          overflow-x: auto;
          background: #f8f9fa;
          border-radius: 8px;
          position: relative;
          padding: 8px;
          gap: 4px;
        }
        
        .policy-tab-button {
          position: relative;
          padding: 14px 24px;
          border: none;
          background: none;
          border-radius: 6px;
          white-space: nowrap;
          transition: all 0.3s ease;
          color: #6c757d;
          font-weight: 500;
          min-height: 48px;
          display: flex;
          align-items: center;
        }
        
        .policy-tab-button:hover {
          background: #e9ecef;
          color: #495057;
          transform: translateY(-1px);
        }
        
        .policy-tab-button.active {
          color: #fff;
          background: linear-gradient(135deg, #007bff, #0056b3);
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
        }
        
        .active-indicator {
          position: absolute;
          bottom: -2px;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 6px;
          background: #fff;
          border-radius: 50%;
        }
        
        .policy-info-pills .badge {
          font-size: 0.8em;
          font-weight: 500;
          border-radius: 20px;
        }
        
        .breadcrumb-item a {
          color: #007bff;
          font-weight: 500;
        }
        
        .breadcrumb-item a:hover {
          color: #0056b3;
          text-decoration: underline !important;
        }
        
        .breadcrumb-item.active {
          font-weight: 600;
          color: #495057;
        }
        
        .btn-sm {
          font-size: 0.875rem;
          padding: 0.375rem 0.75rem;
        }
        
        .btn-outline-secondary:hover {
          background-color: #6c757d;
          border-color: #6c757d;
        }
        
        .container-fluid {
          padding-left: 1.5rem;
          padding-right: 1.5rem;
        }
      `}</style>
    </DashboardLayout>
  );
};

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

const PolicyDetailsForm = ({ policyData, productName, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [agents, setAgents] = useState([]);
  const policyDetails = policyData?.policy_details || {};
  const kycDetails = policyData?.kyc_details || {};

  // Determine Business Source based on agent_id, broker_id, marketer_id, or processor_id
  const determineBusinessSource = () => {
    if (policyData?.agent_id && policyData?.sales_agent?.department?.name === 'Agents') {
      return 'Agent';
    } else if (policyData?.broker_id && policyData?.sales_agent?.department?.name === 'Brokers') {
      return 'Broker';
    } else if (policyData?.marketer_id) {
      return 'Marketer';
    } else if (policyData?.processor_id) {
      return 'Processor';
    }
    return '';
  };

  const [formData, setFormData] = useState({
    policyNumber: policyData?.policy_no || '',
    policyHolder: policyData?.user ? `${policyData.user.firstname} ${policyData.user.lastname}` : '',
    effectiveDate: policyData?.start_date || '',
    endDate: policyData?.end_date || '',
    premium: policyData?.premium || '',
    sumAssured: policyData?.sum_assured || '',
    status: policyData?.status || '',
    naicomNo: policyData?.naicom_no || '',
    policyType: policyData?.policy_type || '',
    productName: policyData?.product?.name || '',
    coverName: policyData?.cover?.name || '',
    businessSource: determineBusinessSource(),
    businessType: policyDetails.business_type || '',
    businessChannel: policyDetails.bus_channels || '',
    accountTypes: policyDetails.account_types || '',
    proportion: policyDetails.proportion || '0',
    subChannels: policyDetails.sub_channels || '',
    currencyType: policyDetails.currency_types || 'NGN',
    agentId: policyData?.agent_id || policyData?.broker_id || policyData?.marketer_id || policyData?.processor_id || '',
    agentDetails: policyData?.sales_agent ? `${policyData.sales_agent.firstname} ${policyData.sales_agent.lastname} - ${policyData.sales_agent.sales_type} (${policyData.sales_agent.email})` : '',
    earlyDate: policyDetails.early_date || '',
    performDate: policyDetails.perform_date || '',
    marketingStart: policyDetails.marketing_start || '',
    sustainLocation: policyDetails.sustain_location || '',
    time: policyDetails.time || '',
    expertDate: policyDetails.expert_date || '',
    agentService: policyDetails.agent_service || '',
    inboundDetails: policyDetails.inbound_details || '',
    auditorType: policyDetails.auditor_type || '',
    ballCharacter: policyDetails.ball_character || '',
    deductible: policyDetails.deductible || '',
    policyLimit: policyDetails.policy_limit || '',
    firstName: kycDetails.personal?.firstname || policyData?.user?.firstname || '',
    lastName: kycDetails.personal?.lastname || policyData?.user?.lastname || '',
    email: kycDetails.personal?.email || policyData?.user?.email || '',
    phone: kycDetails.personal?.phone || policyData?.user?.phone || '',
    dateOfBirth: kycDetails.personal?.dob || '',
    gender: kycDetails.personal?.gender || '',
    maritalStatus: kycDetails.personal?.marital_status || '',
    nationality: kycDetails.personal?.nationality || '',
    stateOfOrigin: kycDetails.personal?.state_of_origin || '',
    lga: kycDetails.personal?.lga || '',
    bvn: kycDetails.identity?.bvn || '',
    meansOfIdentification: kycDetails.identity?.means_of_identification || '',
    idNumber: kycDetails.identity?.id_number || '',
    nin: kycDetails.identity?.nin || '',
    address: kycDetails.address?.address || '',
    city: kycDetails.address?.city || '',
    state: kycDetails.address?.state || '',
    country: kycDetails.address?.country || '',
    postalCode: kycDetails.address?.postal_code || '',
  });

  const fetchAgents = async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/agents`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch agents');
      const data = await response.json();
      setAgents(data);
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  useEffect(() => {
    fetchAgents();
    if (formData.agentId && agents.length > 0) {
      const selectedAgent = agents.find(agent => agent.id === formData.agentId);
      if (selectedAgent) {
        setFormData(prev => ({
          ...prev,
          agentDetails: `${selectedAgent.firstname} ${selectedAgent.lastname} - ${selectedAgent.sales_type} (${selectedAgent.email})`
        }));
      }
    }
  }, [formData.agentId, agents]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = getAuthToken();
      const updatedPolicyDetails = {
        early_date: formData.earlyDate,
        perform_date: formData.performDate,
        marketing_start: formData.marketingStart,
        sustain_location: formData.sustainLocation,
        time: formData.time,
        expert_date: formData.expertDate,
        business_type: formData.businessType,
        bus_channels: formData.businessChannel,
        account_types: formData.accountTypes,
        proportion: formData.proportion,
        sub_channels: formData.subChannels,
        currency_types: formData.currencyType,
        agent_service: formData.agentService,
        inbound_details: formData.inboundDetails,
        auditor_type: formData.auditorType,
        ball_character: formData.ballCharacter,
        deductible: formData.deductible,
        policy_limit: formData.policyLimit,
      };

      const response = await fetch(`${API_BASE_URL}/policies/details/${policyData.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          policy_no: formData.policyNumber,
          premium: formData.premium,
          start_date: formData.effectiveDate,
          end_date: formData.endDate,
          status: formData.status,
          sum_assured: formData.sumAssured,
          naicom_no: formData.naicomNo,
          agent_id: formData.agentId,
          policy_details: updatedPolicyDetails,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update policy');
      }

      const data = await response.json();
      alert('Policy updated successfully!');
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating policy:', error);
      alert('Failed to update policy');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Policy Details - {productName}</h5>
        <div>
          {!isEditing ? (
            <button 
              className="btn btn-primary"
              onClick={() => setIsEditing(true)}
            >
              <i className="ri-edit-line me-2"></i>Edit Policy
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setIsEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button 
                className="btn btn-success"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="ri-save-line me-2"></i>Save Changes
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="card-body">
        <form onSubmit={handleSave}>
          <div className="row g-4 mb-4">
            <div className="col-12">
              <h6 className="section-title">Basic Information</h6>
            </div>
            <div className="col-md-4">
              <label className="form-label">Policy Number</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.policyNumber}
                onChange={(e) => setFormData({...formData, policyNumber: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">NAICOM Number</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.naicomNo}
                onChange={(e) => setFormData({...formData, naicomNo: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Status</label>
              <select 
                className="form-select"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                disabled={!isEditing}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Premium Amount</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.premium}
                onChange={(e) => setFormData({...formData, premium: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Sum Assured</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.sumAssured}
                onChange={(e) => setFormData({...formData, sumAssured: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Policy Type</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.policyType}
                onChange={(e) => setFormData({...formData, policyType: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12">
              <h6 className="section-title">Product & Coverage</h6>
            </div>
            <div className="col-md-6">
              <label className="form-label">Product</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.productName}
                disabled
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Cover</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.coverName}
                disabled
              />
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12">
              <h6 className="section-title">Business Information</h6>
            </div>
            <div className="col-md-4">
              <label className="form-label">Business Source</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.businessSource}
                disabled
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Agent/Broker</label>
              <select 
                className="form-select"
                value={formData.agentId}
                onChange={(e) => setFormData({...formData, agentId: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Agent/Broker</option>
                {agents.map(agent => (
                  <option key={agent.id} value={agent.id}>
                    {`${agent.firstname} ${agent.lastname} - ${agent.sales_type} (${agent.email})`}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Agent Details</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.agentDetails}
                disabled
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Business Type</label>
              <select 
                className="form-select"
                value={formData.businessType}
                onChange={(e) => setFormData({...formData, businessType: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Business Type</option>
                <option value="Co-Insurance (Following)">Co-Insurance (Following)</option>
                <option value="Direct Business">Direct Business</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Business Channel</label>
              <select 
                className="form-select"
                value={formData.businessChannel}
                onChange={(e) => setFormData({...formData, businessChannel: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Business Channel</option>
                <option value="DIRECT MARKET">DIRECT MARKET</option>
                <option value="BROKER MARKET">BROKER MARKET</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Account Types</label>
              <select 
                className="form-select"
                value={formData.accountTypes}
                onChange={(e) => setFormData({...formData, accountTypes: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Account Type</option>
                <option value="Our Share Accounting">Our Share Accounting</option>
                <option value="Full Accounting">Full Accounting</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Proportion %</label>
              <input 
                type="number" 
                className="form-control" 
                value={formData.proportion}
                onChange={(e) => setFormData({...formData, proportion: e.target.value})}
                disabled={!isEditing}
                min="0"
                max="100"
                step="0.01"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Sub Channels</label>
              <select 
                className="form-select"
                value={formData.subChannels}
                onChange={(e) => setFormData({...formData, subChannels: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Sub Channel</option>
                <option value="DIRECT MARKET 1">DIRECT MARKET 1</option>
                <option value="DIRECT MARKET 2">DIRECT MARKET 2</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Currency Types</label>
              <select 
                className="form-select"
                value={formData.currencyType}
                onChange={(e) => setFormData({...formData, currencyType: e.target.value})}
                disabled={!isEditing}
              >
                <option value="NGN">NAIRA</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Sustain/Location</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.sustainLocation}
                onChange={(e) => setFormData({...formData, sustainLocation: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Time</label>
              <input 
                type="time" 
                className="form-control" 
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Auditor Type</label>
              <select 
                className="form-select"
                value={formData.auditorType}
                onChange={(e) => setFormData({...formData, auditorType: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Auditor Type</option>
                <option value="Our Share Reporting">Our Share Reporting</option>
                <option value="External Auditor">External Auditor</option>
                <option value="Internal Review">Internal Review</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Ball Character</label>
              <select 
                className="form-select"
                value={formData.ballCharacter}
                onChange={(e) => setFormData({...formData, ballCharacter: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Ball Character</option>
                <option value="DIRECT MARKET">DIRECT MARKET</option>
                <option value="INDIRECT MARKET">INDIRECT MARKET</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Inbound Details</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.inboundDetails}
                onChange={(e) => setFormData({...formData, inboundDetails: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Deductible</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.deductible}
                onChange={(e) => setFormData({...formData, deductible: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Policy Limit</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.policyLimit}
                onChange={(e) => setFormData({...formData, policyLimit: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12">
              <h6 className="section-title">Important Dates</h6>
            </div>
            <div className="col-md-4">
              <label className="form-label">Effective Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.effectiveDate}
                onChange={(e) => setFormData({...formData, effectiveDate: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">End Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Early Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.earlyDate}
                onChange={(e) => setFormData({...formData, earlyDate: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Perform Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.performDate}
                onChange={(e) => setFormData({...formData, performDate: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Marketing Start</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.marketingStart}
                onChange={(e) => setFormData({...formData, marketingStart: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Expert Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.expertDate}
                onChange={(e) => setFormData({...formData, expertDate: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12">
              <h6 className="section-title">KYC Information</h6>
            </div>
            <div className="col-md-4">
              <label className="form-label">First Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Last Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Email</label>
              <input 
                type="email" 
                className="form-control" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Phone</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Date of Birth</label>
              <input 
                type="date" 
                className="form-control" 
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Gender</label>
              <select 
                className="form-select"
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Marital Status</label>
              <select 
                className="form-select"
                value={formData.maritalStatus}
                onChange={(e) => setFormData({...formData, maritalStatus: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select Marital Status</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="divorced">Divorced</option>
                <option value="widowed">Widowed</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Nationality</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.nationality}
                onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">BVN</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.bvn}
                onChange={(e) => setFormData({...formData, bvn: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">NIN</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.nin}
                onChange={(e) => setFormData({...formData, nin: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">ID Number</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.idNumber}
                onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Means of Identification</label>
              <select 
                className="form-select"
                value={formData.meansOfIdentification}
                onChange={(e) => setFormData({...formData, meansOfIdentification: e.target.value})}
                disabled={!isEditing}
              >
                <option value="">Select ID Type</option>
                <option value="nin">NIN</option>
                <option value="passport">Passport</option>
                <option value="drivers_license">Drivers License</option>
                <option value="voters_card">Voters Card</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">State of Origin</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.stateOfOrigin}
                onChange={(e) => setFormData({...formData, stateOfOrigin: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-12">
              <label className="form-label">Address</label>
              <textarea 
                className="form-control" 
                rows="3"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">City</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">State</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.state}
                onChange={(e) => setFormData({...formData, state: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Postal Code</label>
              <input 
                type="text" 
                className="form-control" 
                value={formData.postalCode}
                onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>
        </form>
      </div>

      <style jsx>{`
        .section-title {
          color: #495057;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e9ecef;
          position: relative;
        }
        
        .section-title::before {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 40px;
          height: 2px;
          background: #007bff;
        }
        
        .form-control:disabled,
        .form-select:disabled {
          background-color: #f8f9fa;
          border-color: #e9ecef;
          color: #6c757d;
        }
        
        .form-control:not(:disabled):focus,
        .form-select:not(:disabled):focus {
          border-color: #007bff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
        }
      `}</style>
    </div>
  );
};

// CoverFormManager Component (add this above CoverageContent)
const CoverFormManager = ({ policyData, coverDetails, onSave, isEditing = false }) => {
  const getCoverForm = () => {
    // Use the same property as in basic coverage: policyData.cover.name
    const coverType = policyData?.cover?.name?.toUpperCase()?.trim() || '';
    
    console.log('Cover Type:', coverType); // For debugging
    
    // Normalize the cover type by removing extra spaces
    const normalizedCoverType = coverType.replace(/\s+/g, ' ').trim();
    
    console.log('Normalized Cover Type:', normalizedCoverType);

    // Check for fire private dwelling with different spacing variations
    if (normalizedCoverType.includes('FIRE') && normalizedCoverType.includes('PRIVATE DWELLING')) {
      return (
        <FirePrivateDwellingForm
          policyData={policyData}
          coverDetails={coverDetails}
          onSave={onSave}
          isEditing={isEditing}
        />
      );
    }

    // Check for Goods in Transit - Open Cover
    if (normalizedCoverType.includes('GOODS IN TRANSIT') && normalizedCoverType.includes('OPEN COVER')) {
      return (
        <GoodsInTransitOpenCoverForm
          policyData={policyData}
          coverDetails={coverDetails}
          onSave={onSave}
          isEditing={isEditing}
        />
      );
    }

    // Check for Goods in Transit - Single Transit
    if (normalizedCoverType.includes('GOODS IN TRANSIT') && normalizedCoverType.includes('SINGLE TRANSIT')) {
      return (
        <GoodsInTransitSingleTransitForm
          policyData={policyData}
          coverDetails={coverDetails}
          onSave={onSave}
          isEditing={isEditing}
        />
      );
    }

    // Or use a more flexible switch statement
    switch (normalizedCoverType) {
      case 'FIRE (PRIVATE DWELLING)':
      case 'FIRE(PRIVATE DWELLING)':
      case 'FIRE PRIVATE DWELLING':
        return (
          <FirePrivateDwellingForm
            policyData={policyData}
            coverDetails={coverDetails}
            onSave={onSave}
            isEditing={isEditing}
          />
        );
      case 'GOODS IN TRANSIT (OPEN COVER)':
      case 'GOODS IN TRANSIT(OPEN COVER)':
      case 'GOODS IN TRANSIT OPEN COVER':
        return (
          <GoodsInTransitOpenCoverForm
            policyData={policyData}
            coverDetails={coverDetails}
            onSave={onSave}
            isEditing={isEditing}
          />
        );
      case 'GOODS IN TRANSIT (SINGLE TRANSIT)':
      case 'GOODS IN TRANSIT(SINGLE TRANSIT)':
      case 'GOODS IN TRANSIT SINGLE TRANSIT':
        return (
          <GoodsInTransitSingleTransitForm
            policyData={policyData}
            coverDetails={coverDetails}
            onSave={onSave}
            isEditing={isEditing}
          />
        );
      // Add more cover types here as needed
      default:
        return (
          <div className="text-center py-5">
            <i className="ri-file-text-line ri-4x text-muted mb-3"></i>
            <h5 className="text-muted">No Special Form Available</h5>
            <p className="text-muted">
              This cover type {coverType} does not have a specialized form.
            </p>
            <div className="mt-3">
              <small className="text-muted">
                Normalized: {normalizedCoverType}
              </small>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="cover-form-manager">
      {getCoverForm()}
    </div>
  );
};

const CoverageContent = ({ policyData, productName, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('basic'); // 'basic' or 'cover-specific'
  const policyDetails = policyData?.policy_details || {};
  const coverDetails = policyData?.cover_details || {};
  
  const [coverageData, setCoverageData] = useState({
    policyNumber: policyData?.policy_no || '',
    insuredName: policyData?.user ? `${policyData.user.firstname} ${policyData.user.lastname}` : '',
    coverType: policyData?.cover?.name || '',
    coverClass: policyData?.cover?.type || '',
    sumInsured: policyDetails.sum_insured || policyData?.sum_assured || '',
    entryDate: policyDetails.entry_date || '',
    effectiveDate: policyDetails.effective_date || policyData?.start_date || '',
    effectiveTime: policyDetails.effective_time || '',
    expiryDate: policyDetails.expiry_date || policyData?.end_date || '',
    expiryTime: policyDetails.expiry_time || '',
    branchLocation: policyDetails.branch_location || '',
    address: policyDetails.address || '',
    occupation: policyDetails.occupation || '',
    policyExcess: policyDetails.policy_excess || '',
    ourShare: policyDetails.proportion || '',
    riskClassification: policyDetails.risk_classification || '',
    searchFilter: policyDetails.search_filter || false,
    totalRiskSumInsured: policyDetails.total_risk_sum_insured || '',
    totalShareSumInsured: policyDetails.total_share_sum_insured || '',
    totalRiskPremium: policyDetails.total_risk_premium || '',
    totalSharePremium: policyDetails.total_share_premium || '',
    otherDiscountsPercent: policyDetails.other_discounts_percent || '',
    otherDiscountsAmount: policyDetails.other_discounts_amount || '',
    coverDays: policyDetails.cover_days || '',
    netPremiumDue: policyDetails.net_premium_due || '',
    topMostLocationVal: policyDetails.top_most_location_val || '',
    otherLoadingsPercent: policyDetails.other_loadings_percent || '',
    otherLoadingsAmount: policyDetails.other_loadings_amount || '',
    proRataPremium: policyDetails.pro_rata_premium || '',
  });

  useEffect(() => {
    if (policyDetails.proportion) {
      setCoverageData(prev => ({
        ...prev,
        ourShare: policyDetails.proportion
      }));
    }
  }, [policyDetails.proportion]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = getAuthToken();
      const updatedPolicyDetails = {
        sum_insured: coverageData.sumInsured,
        entry_date: coverageData.entryDate,
        effective_date: coverageData.effectiveDate,
        effective_time: coverageData.effectiveTime,
        expiry_date: coverageData.expiryDate,
        expiry_time: coverageData.expiryTime,
        branch_location: coverageData.branchLocation,
        address: coverageData.address,
        occupation: coverageData.occupation,
        policy_excess: coverageData.policyExcess,
        our_share: coverageData.ourShare,
        risk_classification: coverageData.riskClassification,
        search_filter: coverageData.searchFilter,
        total_risk_sum_insured: coverageData.totalRiskSumInsured,
        total_share_sum_insured: coverageData.totalShareSumInsured,
        total_risk_premium: coverageData.totalRiskPremium,
        total_share_premium: coverageData.totalSharePremium,
        other_discounts_percent: coverageData.otherDiscountsPercent,
        other_discounts_amount: coverageData.otherDiscountsAmount,
        cover_days: coverageData.coverDays,
        net_premium_due: coverageData.netPremiumDue,
        top_most_location_val: coverageData.topMostLocationVal,
        other_loadings_percent: coverageData.otherLoadingsPercent,
        other_loadings_amount: coverageData.otherLoadingsAmount,
        pro_rata_premium: coverageData.proRataPremium,
      };

      const response = await fetch(`${API_BASE_URL}/policies/details/${policyData.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          policy_details: updatedPolicyDetails,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update coverage details');
      }

      const data = await response.json();
      alert('Coverage details updated successfully!');
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating coverage details:', error);
      alert('Failed to update coverage details');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCoverDetails = async (coverFormData) => {
    setSaving(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policies/details/${policyData.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cover_details: coverFormData,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update cover details');
      }

      const data = await response.json();
      alert('Cover details updated successfully!');
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating cover details:', error);
      alert('Failed to update cover details');
    } finally {
      setSaving(false);
    }
  };

  const handleRecalculate = () => {
    const totalRiskSumInsured = parseFloat(coverageData.totalRiskSumInsured) || 0;
    const proportion = parseFloat(coverageData.ourShare) || 100;
    const totalShareSumInsured = (totalRiskSumInsured * proportion) / 100;
    const totalRiskPremium = parseFloat(coverageData.totalRiskPremium) || 0;
    const totalSharePremium = (totalRiskPremium * proportion) / 100;
    
    setCoverageData(prev => ({
      ...prev,
      totalShareSumInsured: totalShareSumInsured.toFixed(2),
      totalSharePremium: totalSharePremium.toFixed(2),
      netPremiumDue: totalSharePremium.toFixed(2),
    }));
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Coverage Details - {productName}</h5>
        <div className="d-flex gap-2">
          <div className="btn-group" role="group">
            <button
              type="button"
              className={`btn btn-sm ${activeSection === 'basic' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setActiveSection('basic')}
            >
              <i className="ri-shield-line me-2"></i>Basic Coverage
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeSection === 'cover-specific' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setActiveSection('cover-specific')}
            >
              <i className="ri-file-text-line me-2"></i>Cover Specific
            </button>
          </div>
          <button 
            className="btn btn-outline-primary"
            onClick={handleRecalculate}
          >
            <i className="ri-calculator-line me-2"></i>Re-Calc
          </button>
          {!isEditing ? (
            <button 
              className="btn btn-primary"
              onClick={() => setIsEditing(true)}
            >
              <i className="ri-edit-line me-2"></i>Edit Coverage
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setIsEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button 
                className="btn btn-success"
                onClick={activeSection === 'basic' ? handleSave : undefined}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="ri-save-line me-2"></i>Save Changes
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="card-body">
        {activeSection === 'basic' ? (
          <form onSubmit={handleSave}>
            <div className="row g-4 mb-4">
              <div className="col-12">
                <h6 className="section-title">Coverage Information</h6>
              </div>
              <div className="col-md-4">
                <label className="form-label">Policy Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={coverageData.policyNumber}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Insured Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={coverageData.insuredName}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Cover Type</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={coverageData.coverType}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Cover Class</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={coverageData.coverClass}
                  disabled
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Sum Insured</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.sumInsured}
                  onChange={(e) => setCoverageData({...coverageData, sumInsured: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Address</label>
                <textarea 
                  className="form-control" 
                  rows="3"
                  value={coverageData.address}
                  onChange={(e) => setCoverageData({...coverageData, address: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Occupation</label>
                <select 
                  className="form-select"
                  value={coverageData.occupation}
                  onChange={(e) => setCoverageData({...coverageData, occupation: e.target.value})}
                  disabled={!isEditing}
                >
                  <option value="">Select Occupation</option>
                  <option value="TBA">TBA</option>
                  <option value="Business Owner">Business Owner</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label">Policy Excess</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={coverageData.policyExcess}
                  onChange={(e) => setCoverageData({...coverageData, policyExcess: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Our Share (%)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.ourShare}
                  disabled
                  step="0.01"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Risk Classification</label>
                <select 
                  className="form-select"
                  value={coverageData.riskClassification}
                  onChange={(e) => setCoverageData({...coverageData, riskClassification: e.target.value})}
                  disabled={!isEditing}
                >
                  <option value="">Select Risk Classification</option>
                  <option value="Residential and office building">Residential and office building</option>
                  <option value="Commercial building">Commercial building</option>
                  <option value="Industrial building">Industrial building</option>
                </select>
              </div>
              <div className="col-12">
                <div className="form-check">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    checked={coverageData.searchFilter}
                    onChange={(e) => setCoverageData({...coverageData, searchFilter: e.target.checked})}
                    disabled={!isEditing}
                    id="searchFilter"
                  />
                  <label className="form-check-label" htmlFor="searchFilter">
                    Search Filter
                  </label>
                </div>
              </div>
            </div>

            <div className="row g-4 mb-4">
              <div className="col-12">
                <h6 className="section-title">Policy Dates</h6>
              </div>
              <div className="col-md-3">
                <label className="form-label">Entry Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={coverageData.entryDate}
                  onChange={(e) => setCoverageData({...coverageData, entryDate: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Effective Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={coverageData.effectiveDate}
                  onChange={(e) => setCoverageData({...coverageData, effectiveDate: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Effective Time</label>
                <input 
                  type="time" 
                  className="form-control" 
                  value={coverageData.effectiveTime}
                  onChange={(e) => setCoverageData({...coverageData, effectiveTime: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Expiry Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={coverageData.expiryDate}
                  onChange={(e) => setCoverageData({...coverageData, expiryDate: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Expiry Time</label>
                <input 
                  type="time" 
                  className="form-control" 
                  value={coverageData.expiryTime}
                  onChange={(e) => setCoverageData({...coverageData, expiryTime: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="row g-4">
              <div className="col-12">
                <h6 className="section-title">Total Premium Details</h6>
              </div>
              <div className="col-md-3">
                <label className="form-label">Total Risk Sum Insured</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.totalRiskSumInsured}
                  onChange={(e) => setCoverageData({...coverageData, totalRiskSumInsured: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Total Share Sum Insured</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.totalShareSumInsured}
                  onChange={(e) => setCoverageData({...coverageData, totalShareSumInsured: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Total Risk Premium</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.totalRiskPremium}
                  onChange={(e) => setCoverageData({...coverageData, totalRiskPremium: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Total Share Premium</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.totalSharePremium}
                  onChange={(e) => setCoverageData({...coverageData, totalSharePremium: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Other Discounts (%)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.otherDiscountsPercent}
                  onChange={(e) => setCoverageData({...coverageData, otherDiscountsPercent: e.target.value})}
                  disabled={!isEditing}
                  step="0.0001"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Other Discounts (Amount)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.otherDiscountsAmount}
                  onChange={(e) => setCoverageData({...coverageData, otherDiscountsAmount: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Cover Days</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.coverDays}
                  onChange={(e) => setCoverageData({...coverageData, coverDays: e.target.value})}
                  disabled={!isEditing}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Net Premium Due</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.netPremiumDue}
                  onChange={(e) => setCoverageData({...coverageData, netPremiumDue: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Top Most Location Val.</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.topMostLocationVal}
                  onChange={(e) => setCoverageData({...coverageData, topMostLocationVal: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Other Loadings (%)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.otherLoadingsPercent}
                  onChange={(e) => setCoverageData({...coverageData, otherLoadingsPercent: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Other Loadings (Amount)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.otherLoadingsAmount}
                  onChange={(e) => setCoverageData({...coverageData, otherLoadingsAmount: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Pro-Rata Premium</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={coverageData.proRataPremium}
                  onChange={(e) => setCoverageData({...coverageData, proRataPremium: e.target.value})}
                  disabled={!isEditing}
                  step="0.01"
                />
              </div>
            </div>
          </form>
        ) : (
          <CoverFormManager
            policyData={policyData}
            coverDetails={coverDetails}
            onSave={handleSaveCoverDetails}
            isEditing={isEditing}
          />
        )}
      </div>

      <style jsx>{`
        .section-title {
          color: #495057;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e9ecef;
          position: relative;
        }
        
        .section-title::before {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 40px;
          height: 2px;
          background: #007bff;
        }
        
        .form-control:disabled,
        .form-select:disabled {
          background-color: #f8f9fa;
          border-color: #e9ecef;
          color: #6c757d;
        }
        
        .form-control:not(:disabled):focus,
        .form-select:not(:disabled):focus {
          border-color: #007bff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
        }
        
        .form-check-input:disabled {
          background-color: #e9ecef;
          border-color: #adb5bd;
        }
      `}</style>
    </div>
  );
};

const PaymentsContent = ({ policyData, onUpdate }) => {
  const [paymentSchedule, setPaymentSchedule] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [selectedInstallment, setSelectedInstallment] = useState(null);

  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  // Define products that should show payment schedule
  const getProductsWithPaymentSchedule = () => {
    return [
      'TERM ASSURANCE',
      'TERM LIFE',
      'TERM INSURANCE',
      'LIFE INSURANCE',
      'ENDOWMENT',
      'ANNUITY'
    ];
  };

  // Check if current policy should show payment schedule
  const shouldShowPaymentSchedule = () => {
    const coverName = policyData?.cover?.name?.toUpperCase() || '';
    const productsWithSchedule = getProductsWithPaymentSchedule();
    return productsWithSchedule.some(product => coverName.includes(product));
  };

  const fetchTransactions = async () => {
    if (!policyData?.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policy-purchases/${policyData.id}/transactions`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
  
      if (data.success) {
        console.log('Fetched transactions from backend:', data.data);
        setTransactions(data.data || []);
      } else {
        throw new Error(data.message || 'Failed to fetch transactions');
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setError(error.message);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  // Get the base installment amount from the first transaction or policy premium
  const getBaseInstallmentAmount = () => {
    // First, check if we have any completed transactions to get the actual paid amount
    const completedTransactions = transactions.filter(t => 
      t.payment_status === 'completed' || t.payment_status === 'successful'
    );
    
    if (completedTransactions.length > 0) {
      // Use the amount from the first completed transaction as the base amount
      const firstTransaction = completedTransactions[0];
      return parseFloat(firstTransaction.amount) || 0;
    }
    
    // Fallback to policy premium divided by total installments
    const policyDetails = getPolicyDetails();
    const totalInstallments = getTotalInstallments(policyDetails.term, policyDetails.frequency);
    const totalPremium = parseFloat(policyData?.premium) || 0;
    
    return totalPremium > 0 && totalInstallments > 0 ? totalPremium / totalInstallments : 0;
  };

  // Generate payment schedule based on policy details
  const generatePaymentSchedule = () => {
    const policyDetails = getPolicyDetails();
    const { start_date, term = 1, frequency = 'monthly' } = policyDetails;

    if (!start_date) {
      return [];
    }

    const startDate = new Date(start_date);
    const schedule = [];
    const totalInstallments = getTotalInstallments(term, frequency);
    const baseAmount = getBaseInstallmentAmount();

    for (let i = 0; i < totalInstallments; i++) {
      const dueDate = calculateDueDate(startDate, i, frequency);
      const installment = {
        installment_number: i + 1,
        due_date: dueDate.toISOString().split('T')[0],
        amount: baseAmount.toFixed(2),
        status: 'pending',
        paid_date: null,
        transaction_id: null,
        transaction_ref: null,
        frequency: frequency
      };
      schedule.push(installment);
    }

    console.log('Generated payment schedule:', {
      totalInstallments,
      baseAmount,
      method: 'Using base amount from first transaction'
    });

    return schedule;
  };

  const getTotalInstallments = (term, frequency) => {
    const termYears = parseInt(term) || 1;
    switch (frequency) {
      case 'monthly':
        return termYears * 12;
      case 'quarterly':
        return termYears * 4;
      case 'semi-annually':
        return termYears * 2;
      case 'annually':
        return termYears;
      default:
        return termYears * 12;
    }
  };

  const calculateDueDate = (startDate, installmentNumber, frequency) => {
    const dueDate = new Date(startDate);
    
    switch (frequency) {
      case 'monthly':
        dueDate.setMonth(dueDate.getMonth() + installmentNumber);
        break;
      case 'quarterly':
        dueDate.setMonth(dueDate.getMonth() + (installmentNumber * 3));
        break;
      case 'semi-annually':
        dueDate.setMonth(dueDate.getMonth() + (installmentNumber * 6));
        break;
      case 'annually':
        dueDate.setFullYear(dueDate.getFullYear() + installmentNumber);
        break;
      default:
        dueDate.setMonth(dueDate.getMonth() + installmentNumber);
    }
    
    return dueDate;
  };

  // Update payment schedule with transaction data from backend
  const updateScheduleWithTransactions = (schedule, transactions) => {
    const updatedSchedule = [...schedule];
    
    const completedTransactions = transactions.filter(t => 
      t.payment_status === 'completed' || t.payment_status === 'successful'
    );

    console.log('Updating schedule with backend transactions:', completedTransactions);

    // Reset all installments to pending first (except already paid ones)
    updatedSchedule.forEach(installment => {
      if (installment.status !== 'paid') {
        installment.status = 'pending';
        installment.paid_date = null;
        installment.transaction_id = null;
        installment.transaction_ref = null;
      }
    });

    // Match transactions to installments by date proximity
    completedTransactions.forEach(transaction => {
      const transactionDate = new Date(transaction.payment_date || transaction.created_at);
      const transactionAmount = parseFloat(transaction.amount);
      
      console.log(`Processing backend transaction: ${transaction.transaction_ref}, Amount: ${transactionAmount}, Date: ${transactionDate}`);

      // Find installments that are close to the transaction date (same month)
      const pendingInstallments = updatedSchedule
        .filter(installment => installment.status === 'pending')
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));

      let matchingInstallment = null;

      // Try to match by date proximity (same month)
      matchingInstallment = pendingInstallments.find(installment => {
        const installmentDueDate = new Date(installment.due_date);
        const isSameMonth = transactionDate.getMonth() === installmentDueDate.getMonth() &&
                          transactionDate.getFullYear() === installmentDueDate.getFullYear();
        
        return isSameMonth;
      });

      // If no date match, use the earliest pending installment
      if (!matchingInstallment && pendingInstallments.length > 0) {
        matchingInstallment = pendingInstallments[0];
        console.log(`No date match found, assigning to earliest pending installment: ${matchingInstallment.installment_number}`);
      }

      if (matchingInstallment) {
        console.log(`Matched backend transaction to installment ${matchingInstallment.installment_number}`);
        matchingInstallment.status = 'paid';
        matchingInstallment.paid_date = transaction.payment_date || transaction.created_at;
        matchingInstallment.transaction_id = transaction.id;
        matchingInstallment.transaction_ref = transaction.transaction_ref || transaction.transaction_reference;
        
        // Update the installment amount to match the actual transaction amount
        matchingInstallment.amount = transactionAmount.toFixed(2);
      } else {
        console.log('No matching installment found for backend transaction:', transaction);
      }
    });

    // Update status for overdue payments
    const today = new Date();
    updatedSchedule.forEach(installment => {
      if (installment.status === 'pending' && new Date(installment.due_date) < today) {
        installment.status = 'overdue';
      }
    });

    console.log('Schedule after backend update:', updatedSchedule);
    return updatedSchedule;
  };

  // Sync payment schedule with backend
  const syncPaymentScheduleWithBackend = async () => {
    if (!shouldShowPaymentSchedule()) return;
    
    try {
      const token = getAuthToken();
      const policyDetails = getPolicyDetails();
      
      const scheduleData = {
        policy_purchase_id: policyData.id,
        payment_schedule: paymentSchedule,
        policy_details: policyDetails
      };

      const response = await fetch(`${API_BASE_URL}/policy-purchases/${policyData.id}/payment-schedule`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(scheduleData),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Payment schedule synced with backend:', data);
      } else {
        console.warn('Failed to sync payment schedule with backend');
      }
    } catch (error) {
      console.error('Error syncing payment schedule:', error);
    }
  };

  // Debug useEffect
  useEffect(() => {
    console.log('=== PAYMENT SCHEDULE DEBUG INFO ===');
    console.log('Policy Data:', policyData);
    console.log('Policy Details:', getPolicyDetails());
    console.log('Backend Transactions:', transactions);
    console.log('Base Installment Amount:', getBaseInstallmentAmount());
    
    if (!loading && shouldShowPaymentSchedule()) {
      const generatedSchedule = generatePaymentSchedule();
      console.log('Generated Schedule:', generatedSchedule);
      
      const updatedSchedule = updateScheduleWithTransactions(generatedSchedule, transactions);
      console.log('Final Schedule after backend sync:', updatedSchedule);
      
      setPaymentSchedule(updatedSchedule);
      
      // Sync with backend
      syncPaymentScheduleWithBackend();
    }
  }, [loading, transactions, policyData?.policy_details]);

  useEffect(() => {
    fetchTransactions();
  }, [policyData?.id]);

  const handleAdd = () => {
    setEditingTransaction(null);
    setSelectedInstallment(null);
    setShowAddModal(true);
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setSelectedInstallment(null);
    setShowAddModal(true);
  };

  const handlePayInstallment = (installment) => {
    setSelectedInstallment(installment);
    setEditingTransaction(null);
    setShowAddModal(true);
  };

  const handleDelete = async (transactionId) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;
  
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/transactions/${transactionId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
  
      if (data.success) {
        alert('Transaction deleted successfully');
        fetchTransactions(); // Refresh transactions from backend
        if (onUpdate) onUpdate();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
      alert(`Failed to delete transaction: ${error.message}`);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'paid': { class: 'bg-success', label: 'Paid', icon: 'ri-checkbox-circle-line' },
      'successful': { class: 'bg-success', label: 'Paid', icon: 'ri-checkbox-circle-line' },
      'completed': { class: 'bg-success', label: 'Paid', icon: 'ri-checkbox-circle-line' },
      'pending': { class: 'bg-warning', label: 'Pending', icon: 'ri-time-line' },
      'overdue': { class: 'bg-danger', label: 'Overdue', icon: 'ri-alert-line' },
      'failed': { class: 'bg-danger', label: 'Failed', icon: 'ri-close-circle-line' },
      'refunded': { class: 'bg-info', label: 'Refunded', icon: 'ri-refund-line' },
      'cancelled': { class: 'bg-secondary', label: 'Cancelled', icon: 'ri-forbid-line' }
    };

    const config = statusConfig[status] || { class: 'bg-secondary', label: status, icon: 'ri-question-line' };
    return (
      <span className={`badge ${config.class} d-flex align-items-center gap-1`}>
        <i className={config.icon}></i>
        {config.label}
      </span>
    );
  };

  const getMethodIcon = (method) => {
    const methodIcons = {
      'card': 'ri-bank-card-line',
      'bank_transfer': 'ri-bank-line',
      'cash': 'ri-money-dollar-circle-line',
      'cheque': 'ri-file-text-line',
      'online': 'ri-global-line',
      'mobile_money': 'ri-smartphone-line'
    };
    return methodIcons[method] || 'ri-money-dollar-circle-line';
  };

  const getFrequencyLabel = (frequency) => {
    const frequencyLabels = {
      'monthly': 'Monthly',
      'quarterly': 'Quarterly',
      'semi-annually': 'Semi-Annually',
      'annually': 'Annually'
    };
    return frequencyLabels[frequency] || frequency;
  };

  // Parse policy details properly
  const getPolicyDetails = () => {
    const policyDetails = policyData?.policy_details || {};
    if (typeof policyDetails === 'string') {
      try {
        return JSON.parse(policyDetails);
      } catch (error) {
        console.error('Error parsing policy_details:', error);
        return {};
      }
    }
    return policyDetails;
  };

  const policyDetails = getPolicyDetails();
  const showSchedule = shouldShowPaymentSchedule();
  const totalInstallments = paymentSchedule.length;
  const paidInstallments = paymentSchedule.filter(item => item.status === 'paid').length;
  const pendingInstallments = paymentSchedule.filter(item => item.status === 'pending').length;
  const overdueInstallments = paymentSchedule.filter(item => item.status === 'overdue').length;
  const totalPaid = paymentSchedule
    .filter(item => item.status === 'paid')
    .reduce((sum, item) => sum + parseFloat(item.amount), 0);
  const totalDue = paymentSchedule
    .filter(item => item.status !== 'paid')
    .reduce((sum, item) => sum + parseFloat(item.amount), 0);

  // Calculate transaction totals
  const transactionTotals = transactions.reduce((acc, transaction) => {
    const amount = parseFloat(transaction.amount) || 0;
    
    if (transaction.payment_status === 'completed' || transaction.payment_status === 'successful') {
      acc.completed += amount;
      acc.total += amount;
    } else if (transaction.payment_status === 'pending') {
      acc.pending += amount;
      acc.total += amount;
    } else {
      acc.other += amount;
    }
    
    return acc;
  }, { total: 0, completed: 0, pending: 0, other: 0 });

  if (loading) {
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading payment information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <div>
          <h5 className="mb-0">
            Payment Management - {policyData?.cover?.name || 'Policy'}
            {showSchedule && (
              <span className="badge bg-primary ms-2">Installment Plan</span>
            )}
          </h5>
          {showSchedule ? (
            <p className="text-muted mb-0">
              Schedule: {paidInstallments}/{totalInstallments} Paid | 
              Installment Amount: {formatCurrency(getBaseInstallmentAmount())}
            </p>
          ) : (
            <p className="text-muted mb-0">
              Total: {formatCurrency(transactionTotals.total)} | 
              Completed: {formatCurrency(transactionTotals.completed)} | 
              Pending: {formatCurrency(transactionTotals.pending)}
            </p>
          )}
          {error && (
            <div className="alert alert-warning mt-2 mb-0 py-2" role="alert">
              <small>
                <i className="ri-alert-line me-1"></i>
                {error} - Showing available data
              </small>
            </div>
          )}
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <i className="ri-add-line me-2"></i>Add Payment
        </button>
      </div>
      <div className="card-body">
        {/* Payment Schedule Section - Only show for specific products */}
        {showSchedule && (
          <div className="mb-5">
            <h6 className="section-title mb-3">
              Payment Schedule - {getFrequencyLabel(policyDetails.frequency)} 
              <span className="text-success ms-2">({formatCurrency(getBaseInstallmentAmount())} per installment)</span>
            </h6>
            
            {/* Summary Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <div className="card bg-primary text-white">
                  <div className="card-body">
                    <h6 className="card-title">Total Installments</h6>
                    <h3 className="mb-0">{totalInstallments}</h3>
                    <small>{getFrequencyLabel(policyDetails.frequency)}</small>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card bg-success text-white">
                  <div className="card-body">
                    <h6 className="card-title">Paid</h6>
                    <h3 className="mb-0">{paidInstallments}</h3>
                    <small>{formatCurrency(totalPaid)}</small>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card bg-warning text-white">
                  <div className="card-body">
                    <h6 className="card-title">Pending</h6>
                    <h3 className="mb-0">{pendingInstallments}</h3>
                    <small>{formatCurrency(totalDue)}</small>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card bg-danger text-white">
                  <div className="card-body">
                    <h6 className="card-title">Overdue</h6>
                    <h3 className="mb-0">{overdueInstallments}</h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Schedule Table */}
            {paymentSchedule.length === 0 ? (
              <div className="text-center py-4">
                <i className="ri-calendar-line ri-4x text-muted mb-3"></i>
                <h5 className="text-muted">No Payment Schedule Generated</h5>
                <p className="text-muted">
                  {!policyDetails.start_date ? 'Start date is required' : 
                  !policyDetails.term ? 'Policy term is required' : 
                  'Policy details are incomplete'}
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Due Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Paid Date</th>
                      <th>Transaction Ref</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentSchedule.map((installment) => (
                      <tr key={installment.installment_number} 
                          className={installment.status === 'paid' ? 'table-success' : 
                                  installment.status === 'overdue' ? 'table-danger' : ''}>
                        <td>
                          <strong>{installment.installment_number}</strong>
                        </td>
                        <td>
                          {new Date(installment.due_date).toLocaleDateString()}
                          {installment.status === 'overdue' && (
                            <div>
                              <small className="text-danger">
                                <i className="ri-alert-line me-1"></i>
                                {Math.floor((new Date() - new Date(installment.due_date)) / (1000 * 60 * 60 * 24))} days overdue
                              </small>
                            </div>
                          )}
                        </td>
                        <td>
                          <strong>{formatCurrency(installment.amount)}</strong>
                        </td>
                        <td>
                          {getStatusBadge(installment.status)}
                        </td>
                        <td>
                          {installment.paid_date ? 
                            new Date(installment.paid_date).toLocaleDateString() : 
                            '-'}
                        </td>
                        <td>
                          {installment.transaction_ref || '-'}
                        </td>
                        <td>
                          {installment.status !== 'paid' && (
                            <button 
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handlePayInstallment(installment)}
                            >
                              <i className="ri-money-dollar-circle-line me-1"></i>Pay
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Transaction History Section - Always show */}
        <div>
          <h6 className="section-title mb-3">
            Transaction History (Backend Data)
            {!showSchedule && (
              <span className="text-muted ms-2">- All payment records for this policy</span>
            )}
          </h6>
          {transactions.length === 0 ? (
            <div className="text-center py-4">
              <i className="ri-money-dollar-circle-line ri-4x text-muted mb-3"></i>
              <h5 className="text-muted">No Transaction History Found</h5>
              <p className="text-muted">Record your first payment using the button above.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Transaction Ref</th>
                    <th>Date</th>
                    <th>Payment Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(transaction => (
                    <tr key={transaction.id}>
                      <td>
                        <strong>{transaction.transaction_ref || transaction.transaction_reference || 'N/A'}</strong>
                      </td>
                      <td>
                        {transaction.payment_date ? new Date(transaction.payment_date).toLocaleDateString() : 
                          transaction.created_at ? new Date(transaction.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className={`${getMethodIcon(transaction.method)} me-2 text-primary`}></i>
                          {transaction.method ? transaction.method.replace('_', ' ').toUpperCase() : 'N/A'}
                        </div>
                      </td>
                      <td>
                        <strong className={
                          transaction.payment_status === 'completed' || transaction.payment_status === 'successful' ? 'text-success' : 
                          transaction.payment_status === 'pending' ? 'text-warning' : 'text-danger'
                        }>
                          {formatCurrency(transaction.amount)}
                        </strong>
                      </td>
                      <td>
                        {getStatusBadge(transaction.payment_status)}
                      </td>
                      <td className="text-truncate" style={{ maxWidth: '200px' }} title={transaction.description}>
                        {transaction.description || 'Premium Payment'}
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(transaction)}
                          >
                            <i className="ri-edit-line me-1"></i>Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(transaction.id)}
                          >
                            <i className="ri-delete-bin-line me-1"></i>Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <PaymentModal
          policyData={policyData}
          transaction={editingTransaction}
          installment={selectedInstallment}
          baseAmount={getBaseInstallmentAmount()}
          onClose={() => {
            setShowAddModal(false);
            setEditingTransaction(null);
            setSelectedInstallment(null);
          }}
          onSave={() => {
            setShowAddModal(false);
            setEditingTransaction(null);
            setSelectedInstallment(null);
            fetchTransactions(); // Refresh from backend after save
            if (onUpdate) onUpdate();
          }}
        />
      )}

      <style jsx>{`
        .section-title {
          color: #495057;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e9ecef;
          position: relative;
        }
        
        .section-title::before {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 40px;
          height: 2px;
          background: #007bff;
        }
      `}</style>
    </div>
  );
};


const DocumentsContent = ({ policyData }) => {
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState(policyData?.documents || []);
  const [activeSection, setActiveSection] = useState('policy');

  const policyDocuments = documents.filter(doc => 
    doc.document_type !== 'claims'
  );

  const policyImages = policyDocuments.filter(doc => 
    doc.mime_type?.includes('image') || 
    doc.document_name?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)
  );

  const policyOtherDocuments = policyDocuments.filter(doc => 
    !doc.mime_type?.includes('image') && 
    !doc.document_name?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)
  );

  const claimsDocuments = documents.filter(doc => 
    doc.document_type === 'claims'
  );

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('policy_purchase_id', policyData.id);
      formData.append('document_name', file.name);
      formData.append('document_type', activeSection);

      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload document');
      }

      const data = await response.json();
      setDocuments([...documents, data.document]);
      alert('Document uploaded successfully!');
      event.target.value = '';
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (document) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/documents/download/${document.id}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download document');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = document.document_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Failed to download document');
    }
  };

  const handleView = (document) => {
    if (document.mime_type?.includes('image') || document.document_name?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
      window.open(`${API_DOCUMENT_URL}/${document.id}`, '_blank');
    } else {
      handleDownload(document);
    }
  };

  const getFileIcon = (mimeType, fileName) => {
    if (mimeType?.includes('image') || fileName?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
      return 'ri-image-line text-success';
    }
    if (mimeType?.includes('pdf')) return 'ri-file-pdf-line text-danger';
    if (mimeType?.includes('word') || mimeType?.includes('document')) return 'ri-file-word-line text-primary';
    if (mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) return 'ri-file-excel-line text-success';
    if (mimeType?.includes('zip') || mimeType?.includes('compressed')) return 'ri-file-zip-line text-warning';
    return 'ri-file-line text-secondary';
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Documents & Images</h5>
        <div className="d-flex gap-2">
          <div className="btn-group" role="group">
            <button
              type="button"
              className={`btn btn-sm ${activeSection === 'policy' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setActiveSection('policy')}
            >
              <i className="ri-file-text-line me-2"></i>Policy Documents ({policyDocuments.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeSection === 'claims' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setActiveSection('claims')}
            >
              <i className="ri-alert-line me-2"></i>Claims Documents ({claimsDocuments.length})
            </button>
          </div>
          <div>
            <input
              type="file"
              id="document-upload"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
              accept=".pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp,.doc,.docx,.xls,.xlsx"
            />
            <label htmlFor="document-upload" className="btn btn-primary mb-0">
              {uploading ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status">
                    <span className="visually-hidden">Uploading...</span>
                  </div>
                  Uploading...
                </>
              ) : (
                <>
                  <i className="ri-upload-line me-2"></i>Upload to {activeSection === 'policy' ? 'Policy' : 'Claims'}
                </>
              )}
            </label>
          </div>
        </div>
      </div>
      <div className="card-body">
        {activeSection === 'policy' && (
          <div>
            {policyDocuments.length === 0 ? (
              <div className="text-center py-5">
                <i className="ri-folder-open-line ri-4x text-muted mb-3"></i>
                <h5 className="text-muted">No Policy Documents Found</h5>
                <p className="text-muted">Upload documents using the button above.</p>
              </div>
            ) : (
              <>
                {policyImages.length > 0 && (
                  <div className="mb-5">
                    <h6 className="section-title mb-3">Images</h6>
                    <div className="row g-3">
                      {policyImages.map(doc => (
                        <div key={doc.id} className="col-md-3 col-sm-6">
                          <div className="card h-100">
                            <div className="card-body text-center">
                              <img
                                src={`${API_DOCUMENT_URL}/${doc.file_path}`}
                                alt={doc.document_name}
                                className="img-fluid rounded mb-3"
                                style={{ maxHeight: '150px', objectFit: 'cover' }}
                              />
                              <h6 className="text-truncate" title={doc.document_name}>{doc.document_name}</h6>
                              <div className="d-flex gap-2 justify-content-center">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleView(doc)}
                                >
                                  <i className="ri-eye-line me-2"></i>View
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-secondary"
                                  onClick={() => handleDownload(doc)}
                                >
                                  <i className="ri-download-line me-2"></i>Download
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {policyOtherDocuments.length > 0 && (
                  <div>
                    <h6 className="section-title mb-3">Other Documents</h6>
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>File Name</th>
                            <th>Type</th>
                            <th>Size</th>
                            <th>Uploaded</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {policyOtherDocuments.map(doc => (
                            <tr key={doc.id}>
                              <td className="text-truncate" style={{ maxWidth: '200px' }} title={doc.document_name}>
                                <i className={`${getFileIcon(doc.mime_type, doc.document_name)} me-2`}></i>
                                {doc.document_name}
                              </td>
                              <td>{doc.mime_type || 'Unknown'}</td>
                              <td>{doc.file_size ? `${(doc.file_size / 1024).toFixed(2)} KB` : 'N/A'}</td>
                              <td>{doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : 'N/A'}</td>
                              <td>
                                <div className="d-flex gap-2">
                                  <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => handleDownload(doc)}
                                  >
                                    <i className="ri-download-line me-2"></i>Download
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        {activeSection === 'claims' && (
          <div>
            {claimsDocuments.length === 0 ? (
              <div className="text-center py-5">
                <i className="ri-folder-open-line ri-4x text-muted mb-3"></i>
                <h5 className="text-muted">No Claims Documents Found</h5>
                <p className="text-muted">Upload claims documents using the button above.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>File Name</th>
                      <th>Type</th>
                      <th>Size</th>
                      <th>Uploaded</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {claimsDocuments.map(doc => (
                      <tr key={doc.id}>
                        <td className="text-truncate" style={{ maxWidth: '200px' }} title={doc.document_name}>
                          <i className={`${getFileIcon(doc.mime_type, doc.document_name)} me-2`}></i>
                          {doc.document_name}
                        </td>
                        <td>{doc.mime_type || 'Unknown'}</td>
                        <td>{doc.file_size ? `${(doc.file_size / 1024).toFixed(2)} KB` : 'N/A'}</td>
                        <td>{doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleView(doc)}
                            >
                              <i className="ri-eye-line me-2"></i>View
                            </button>
                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => handleDownload(doc)}
                            >
                              <i className="ri-download-line me-2"></i>Download
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .section-title {
          color: #495057;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e9ecef;
          position: relative;
        }
        
        .section-title::before {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 40px;
          height: 2px;
          background: #007bff;
        }
        
        .table th, .table td {
          vertical-align: middle;
        }
        
        .table-hover tbody tr:hover {
          background-color: #f8f9fa;
        }
        
        .btn-sm {
          font-size: 0.875rem;
          padding: 0.25rem 0.5rem;
        }
        
        .img-fluid {
          max-width: 100%;
          height: auto;
        }
        
        .card.h-100 {
          transition: transform 0.2s;
        }
        
        .card.h-100:hover {
          transform: translateY(-5px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
};

const DebitNotesContent = ({ policyData }) => {
  const [debitNotes, setDebitNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchDebitNotes = async () => {
    if (!policyData?.id) return;
    
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/policy-purchases/${policyData.id}/debit-notes`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch debit notes');
      }

      const data = await response.json();
      if (data.success) {
        setDebitNotes(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Error fetching debit notes:', error);
      alert('Failed to load debit notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDebitNotes();
  }, [policyData?.id]);

  const handleEdit = (note) => {
    setEditingNote(note);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingNote(null);
    setShowModal(true);
  };

  const handleDelete = async (noteId) => {
    if (!confirm('Are you sure you want to delete this debit note?')) return;

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/debit-notes/${noteId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete debit note');
      }

      const data = await response.json();
      if (data.success) {
        alert('Debit note deleted successfully');
        fetchDebitNotes();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Error deleting debit note:', error);
      alert('Failed to delete debit note');
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading debit notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Debit Notes</h5>
        <button className="btn btn-primary" onClick={handleAdd}>
          <i className="ri-add-line me-2"></i>Add Debit Note
        </button>
      </div>
      <div className="card-body">
        {debitNotes.length === 0 ? (
          <div className="text-center py-5">
            <i className="ri-file-text-line ri-4x text-muted mb-3"></i>
            <h5 className="text-muted">No Debit Notes Found</h5>
            <p className="text-muted">Create your first debit note using the button above.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Debit Note No.</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Client Name</th>
                  <th>Gross Premium</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {debitNotes.map(note => (
                  <tr key={note.id}>
                    <td>
                      <strong>{note.debit_note_number}</strong>
                    </td>
                    <td>{new Date(note.issue_date).toLocaleDateString()}</td>
                    <td>{new Date(note.due_date).toLocaleDateString()}</td>
                    <td>{note.client_name}</td>
                    <td>{formatCurrency(note.gross_premium)}</td>
                    <td>
                      <strong className="text-success">{formatCurrency(note.total_amount)}</strong>
                    </td>
                    <td>
                      <span className={`badge ${
                        note.status === 'paid' ? 'bg-success' :
                        note.status === 'issued' ? 'bg-primary' :
                        note.status === 'draft' ? 'bg-warning' : 'bg-danger'
                      }`}>
                        {note.status?.charAt(0).toUpperCase() + note.status?.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleEdit(note)}
                        >
                          <i className="ri-edit-line me-1"></i>Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(note.id)}
                        >
                          <i className="ri-delete-bin-line me-1"></i>Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      

      {showModal && (

        <DebitNoteModal
          policyData={policyData}
          debitNote={editingNote}
          onClose={() => {
            setShowModal(false);
            setEditingNote(null);
          }}
          onSave={() => {
            setShowModal(false);
            setEditingNote(null);
            fetchDebitNotes();
          }}
        />
      )}
    </div>
  );
};

const PaymentModal = ({ policyData, transaction, installment, baseAmount, onClose, onSave }) => {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    policy_purchase_id: policyData?.id || '',
    amount: baseAmount || policyData?.premium || '0',
    payment_status: 'completed',
    method: 'bank_transfer',
    transaction_ref: '', // Changed to transaction_ref
    description: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_type: 'full'
  });

  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  // Generate unique transaction reference
  const generateTransactionReference = () => {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const policyPrefix = policyData?.policy_no ? policyData.policy_no.replace(/[^a-zA-Z0-9]/g, '').substring(0, 6) : 'POL';
    
    return `${policyPrefix}-${timestamp}-${random}`;
  };

  useEffect(() => {
    // Generate reference when component mounts or when it's a new payment
    if (!transaction && !installment) {
      const newReference = generateTransactionReference();
      setFormData(prev => ({
        ...prev,
        policy_purchase_id: policyData?.id || '',
        transaction_ref: newReference, // Changed to transaction_ref
        description: `Premium payment for policy ${policyData?.policy_no || ''}`
      }));
    }

    if (transaction) {
      // Editing existing transaction - keep existing reference
      setFormData({
        policy_purchase_id: policyData?.id || '',
        amount: transaction.amount || '0',
        payment_status: transaction.payment_status || 'completed',
        method: transaction.method || 'bank_transfer',
        transaction_ref: transaction.transaction_ref || generateTransactionReference(), // Changed to transaction_ref
        description: transaction.description || '',
        payment_date: transaction.payment_date || new Date().toISOString().split('T')[0],
        payment_type: 'full'
      });
    } else if (installment) {
      // Paying a specific installment - generate new reference
      const installmentReference = generateTransactionReference();
      setFormData({
        policy_purchase_id: policyData?.id || '',
        amount: installment.amount || baseAmount || '0',
        payment_status: 'completed',
        method: 'bank_transfer',
        transaction_ref: installmentReference, // Changed to transaction_ref
        description: `Installment ${installment.installment_number} for policy ${policyData?.policy_no}`,
        payment_date: new Date().toISOString().split('T')[0],
        payment_type: 'full'
      });
    }
  }, [transaction, installment, policyData, baseAmount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = getAuthToken();
      
      // Prepare payload with correct field names for backend
      const payload = {
        policy_purchase_id: parseInt(formData.policy_purchase_id),
        amount: parseFloat(formData.amount),
        payment_status: formData.payment_status,
        method: formData.method,
        transaction_ref: formData.transaction_ref, // Changed to transaction_ref
        description: formData.description,
        payment_date: formData.payment_date
      };

      console.log('Sending payment data to backend:', payload);

      let url, method;
      
      if (transaction) {
        // Update existing transaction
        url = `${API_BASE_URL}/transactions/${transaction.id}`;
        method = 'PUT';
      } else {
        // Create new transaction
        url = `${API_BASE_URL}/transactions`;
        method = 'POST';
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      if (data.success) {
        console.log('Backend response:', data);
        alert(`Payment ${transaction ? 'updated' : 'processed'} successfully!`);
        onSave(); // This will trigger refresh of transactions from backend
      } else {
        throw new Error(data.message || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error saving payment to backend:', error);
      alert(`Failed to ${transaction ? 'update' : 'process'} payment: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePaymentTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      payment_type: type,
      amount: type === 'full' ? baseAmount : (baseAmount / 2).toFixed(2)
    }));
  };

  // Regenerate reference number
  const handleRegenerateReference = () => {
    const newReference = generateTransactionReference();
    setFormData(prev => ({ ...prev, transaction_ref: newReference })); // Changed to transaction_ref
  };

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {transaction ? 'Edit Payment' : 
               installment ? `Pay Installment ${installment.installment_number}` : 
               'Record New Payment'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                
                {/* Policy Information */}
                <div className="col-12">
                  <h6 className="section-title">Policy Information</h6>
                  <div className="card bg-light">
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-4">
                          <strong>Policy No:</strong> {policyData?.policy_no || 'N/A'}
                        </div>
                        <div className="col-md-4">
                          <strong>Policy Holder:</strong> {policyData?.user ? `${policyData.user.firstname} ${policyData.user.lastname}` : 'N/A'}
                        </div>
                        <div className="col-md-4">
                          <strong>Base Amount:</strong> {formatCurrency(baseAmount)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {installment && (
                  <div className="col-12">
                    <h6 className="section-title">Installment Information</h6>
                    <div className="card bg-info text-white">
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-3">
                            <strong>Installment:</strong> #{installment.installment_number}
                          </div>
                          <div className="col-md-3">
                            <strong>Due Date:</strong> {new Date(installment.due_date).toLocaleDateString()}
                          </div>
                          <div className="col-md-3">
                            <strong>Amount Due:</strong> {formatCurrency(installment.amount)}
                          </div>
                          <div className="col-md-3">
                            <strong>Status:</strong> {installment.status}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="col-12">
                  <h6 className="section-title">Payment Details</h6>
                </div>

                {/* Payment Type Selection */}
                {!transaction && (
                  <div className="col-12">
                    <label className="form-label">Payment Type *</label>
                    <div className="btn-group w-100" role="group">
                      <button
                        type="button"
                        className={`btn ${formData.payment_type === 'full' ? 'btn-primary' : 'btn-outline-primary'}`}
                        onClick={() => handlePaymentTypeChange('full')}
                      >
                        Full Payment ({formatCurrency(baseAmount)})
                      </button>
                      <button
                        type="button"
                        className={`btn ${formData.payment_type === 'partial' ? 'btn-primary' : 'btn-outline-primary'}`}
                        onClick={() => handlePaymentTypeChange('partial')}
                      >
                        Half Payment ({formatCurrency(baseAmount / 2)})
                      </button>
                    </div>
                  </div>
                )}

                <div className="col-md-6">
                  <label className="form-label">Amount *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.amount}
                    onChange={(e) => handleChange('amount', e.target.value)}
                    required
                    min="0"
                  />
                  <small className="text-muted">
                    Base installment amount: {formatCurrency(baseAmount)}
                  </small>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Payment Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.payment_date}
                    onChange={(e) => handleChange('payment_date', e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Payment Method *</label>
                  <select
                    className="form-select"
                    value={formData.method}
                    onChange={(e) => handleChange('method', e.target.value)}
                    required
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="card">Credit/Debit Card</option>
                    <option value="cash">Cash</option>
                    <option value="cheque">Cheque</option>
                    <option value="online">Online Payment</option>
                    <option value="mobile_money">Mobile Money</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Payment Status *</label>
                  <select
                    className="form-select"
                    value={formData.payment_status}
                    onChange={(e) => handleChange('payment_status', e.target.value)}
                    required
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Transaction Reference - Auto-generated and read-only */}
                <div className="col-12">
                  <label className="form-label">Transaction Reference</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.transaction_ref} // Changed to transaction_ref
                      readOnly
                      style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={handleRegenerateReference}
                      title="Generate new reference number"
                    >
                      <i className="ri-refresh-line"></i>
                    </button>
                  </div>
                  <small className="text-muted">
                    Reference number is automatically generated. Click the refresh button to generate a new one.
                  </small>
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Enter payment description"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                  />
                </div>

                {/* Payment Summary */}
                <div className="col-12">
                  <div className={`card ${
                    formData.payment_status === 'completed' ? 'bg-success text-white' : 
                    formData.payment_status === 'pending' ? 'bg-warning text-dark' : 
                    formData.payment_status === 'failed' ? 'bg-danger text-white' : 'bg-secondary text-white'
                  }`}>
                    <div className="card-body text-center">
                      <h5 className="mb-1">Payment Amount: {formatCurrency(formData.amount)}</h5>
                      <p className="mb-0">
                        Status: {formData.payment_status.charAt(0).toUpperCase() + formData.payment_status.slice(1)} | 
                        Type: {formData.payment_type === 'full' ? 'Full Payment' : 'Half Payment'}
                      </p>
                      <p className="mb-0">
                        <strong>Reference:</strong> {formData.transaction_ref} {/* Changed to transaction_ref */}
                      </p>
                      <small className="mt-2">
                        This payment will be saved to the backend database and reflected in the payment schedule.
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer mt-4">
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      {transaction ? 'Updating...' : 'Processing...'}
                    </>
                  ) : (
                    <>
                      <i className="ri-money-dollar-circle-line me-2"></i>
                      {transaction ? 'Update' : 'Process'} Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

const DebitNoteModal = ({ policyData, debitNote, onClose, onSave }) => {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    issue_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    gross_premium: policyData?.premium || '0',
    discount_commission: '0',
    stamp_duty: '0',
    levy: '0',
    vat: '0',
    total_amount: policyData?.premium || '0',
    payment_terms: 'Payment due within 14 days',
    authorized_signatory: 'Authorized Signatory',
    description: `Premium for ${policyData?.cover?.name || 'Insurance Policy'}`,
    status: 'draft'
  });

  useEffect(() => {
    if (debitNote) {
      setFormData({
        issue_date: debitNote.issue_date,
        due_date: debitNote.due_date,
        gross_premium: debitNote.gross_premium,
        discount_commission: debitNote.discount_commission,
        stamp_duty: debitNote.stamp_duty,
        levy: debitNote.levy,
        vat: debitNote.vat,
        total_amount: debitNote.total_amount,
        payment_terms: debitNote.payment_terms,
        authorized_signatory: debitNote.authorized_signatory,
        description: debitNote.description,
        status: debitNote.status
      });
    }
  }, [debitNote]);

  const calculateTotal = () => {
    const gross = parseFloat(formData.gross_premium) || 0;
    const discount = parseFloat(formData.discount_commission) || 0;
    const stamp = parseFloat(formData.stamp_duty) || 0;
    const levy = parseFloat(formData.levy) || 0;
    const vat = parseFloat(formData.vat) || 0;
    
    const total = gross - discount + stamp + levy + vat;
    setFormData(prev => ({ ...prev, total_amount: total.toFixed(2) }));
  };

  useEffect(() => {
    calculateTotal();
  }, [formData.gross_premium, formData.discount_commission, formData.stamp_duty, formData.levy, formData.vat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = getAuthToken();
      const url = debitNote 
        ? `${API_BASE_URL}/debit-notes/${debitNote.id}`
        : `${API_BASE_URL}/debit-notes`;
      
      const method = debitNote ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        policy_purchase_id: policyData.id
      };

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to save debit note');
      }

      const data = await response.json();
      if (data.success) {
        alert(`Debit note ${debitNote ? 'updated' : 'created'} successfully!`);
        onSave();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Error saving debit note:', error);
      alert(`Failed to ${debitNote ? 'update' : 'create'} debit note`);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Get information from relationships
  const getInsurerInfo = () => ({
    name: 'Your Insurance Company',
    address: 'Your Company Address', 
    contact: 'Your Company Contact'
  });

  const getClientInfo = () => ({
    name: policyData?.user ? `${policyData.user.firstname} ${policyData.user.lastname}` : 'N/A',
    address: policyData?.kyc_details?.address?.address || 'N/A',
    contact: policyData?.user?.phone || policyData?.kyc_details?.personal?.phone || 'N/A'
  });

  const getBrokerInfo = () => {
    const salesAgent = policyData?.sales_agent;
    if (!salesAgent) return null;
    
    return {
      name: `${salesAgent.firstname} ${salesAgent.lastname}`,
      contact: salesAgent.email || salesAgent.phone || 'N/A'
    };
  };

  const getPolicyInfo = () => ({
    number: policyData?.policy_no || 'N/A',
    cover: policyData?.cover?.name || 'N/A',
    period: policyData?.start_date && policyData?.end_date 
      ? `${new Date(policyData.start_date).toLocaleDateString()} - ${new Date(policyData.end_date).toLocaleDateString()}`
      : 'N/A',
    insuredItem: policyData?.cover?.name || 'N/A'
  });

  const insurerInfo = getInsurerInfo();
  const clientInfo = getClientInfo();
  const brokerInfo = getBrokerInfo();
  const policyInfo = getPolicyInfo();

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {debitNote ? 'Edit Debit Note' : 'Create New Debit Note'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <form onSubmit={handleSubmit}>
              
              {/* Display Only Sections (from relationships) */}
              <div className="row g-3 mb-4">
                <div className="col-12">
                  <h6 className="section-title">Insurer Information</h6>
                  <div className="card bg-light">
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-4">
                          <strong>Name:</strong> {insurerInfo.name}
                        </div>
                        <div className="col-md-4">
                          <strong>Address:</strong> {insurerInfo.address}
                        </div>
                        <div className="col-md-4">
                          <strong>Contact:</strong> {insurerInfo.contact}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-12">
                  <h6 className="section-title">Client Information</h6>
                  <div className="card bg-light">
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-4">
                          <strong>Name:</strong> {clientInfo.name}
                        </div>
                        <div className="col-md-4">
                          <strong>Address:</strong> {clientInfo.address}
                        </div>
                        <div className="col-md-4">
                          <strong>Contact:</strong> {clientInfo.contact}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {brokerInfo && (
                  <div className="col-12">
                    <h6 className="section-title">Broker Information</h6>
                    <div className="card bg-light">
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <strong>Name:</strong> {brokerInfo.name}
                          </div>
                          <div className="col-md-6">
                            <strong>Contact:</strong> {brokerInfo.contact}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="col-12">
                  <h6 className="section-title">Policy Information</h6>
                  <div className="card bg-light">
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-3">
                          <strong>Policy No:</strong> {policyInfo.number}
                        </div>
                        <div className="col-md-3">
                          <strong>Cover Type:</strong> {policyInfo.cover}
                        </div>
                        <div className="col-md-3">
                          <strong>Insurance Period:</strong> {policyInfo.period}
                        </div>
                        <div className="col-md-3">
                          <strong>Insured Item:</strong> {policyInfo.insuredItem}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Editable Fields */}
              <div className="row g-3">
                <div className="col-12">
                  <h6 className="section-title">Debit Note Details</h6>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Issue Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.issue_date}
                    onChange={(e) => handleChange('issue_date', e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Due Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.due_date}
                    onChange={(e) => handleChange('due_date', e.target.value)}
                    required
                  />
                </div>

                <div className="col-12">
                  <h6 className="section-title">Premium Breakdown</h6>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Gross Premium *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.gross_premium}
                    onChange={(e) => handleChange('gross_premium', e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Less: Discount/Commission *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.discount_commission}
                    onChange={(e) => handleChange('discount_commission', e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Plus: Stamp Duty *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.stamp_duty}
                    onChange={(e) => handleChange('stamp_duty', e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Plus: Levy *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.levy}
                    onChange={(e) => handleChange('levy', e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Plus: VAT *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.vat}
                    onChange={(e) => handleChange('vat', e.target.value)}
                    required
                  />
                </div>

                <div className="col-12">
                  <div className="card bg-success text-white">
                    <div className="card-body text-center">
                      <h5 className="mb-0">Total Amount Payable: {formatCurrency(formData.total_amount)}</h5>
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Payment Terms</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={formData.payment_terms}
                    onChange={(e) => handleChange('payment_terms', e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Authorized Signatory *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.authorized_signatory}
                    onChange={(e) => handleChange('authorized_signatory', e.target.value)}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                  >
                    <option value="draft">Draft</option>
                    <option value="issued">Issued</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer mt-4">
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="ri-save-line me-2"></i>
                      {debitNote ? 'Update' : 'Create'} Debit Note
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReinsuranceContent = ({ policyData }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Reinsurance</h5>
      </div>
      <div className="card-body">
        <p className="text-muted">Reinsurance content will be displayed here.</p>
      </div>
    </div>
  );
};

const EndorsementsContent = ({ policyData }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Endorsements</h5>
      </div>
      <div className="card-body">
        <p className="text-muted">Endorsements content will be displayed here.</p>
      </div>
    </div>
  );
};

const ClaimsContent = ({ policyData }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Claims</h5>
      </div>
      <div className="card-body">
        <p className="text-muted">Claims content will be displayed here.</p>
      </div>
    </div>
  );
};

const RenewalsContent = ({ policyData }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">Renewals</h5>
      </div>
      <div className="card-body">
        <p className="text-muted">Renewals content will be displayed here.</p>
      </div>
    </div>
  );
};

const HistoryContent = ({ policyData }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0">History</h5>
      </div>
      <div className="card-body">
        <p className="text-muted">History content will be displayed here.</p>
      </div>
    </div>
  );
};


export default PolicyDetailsPage;