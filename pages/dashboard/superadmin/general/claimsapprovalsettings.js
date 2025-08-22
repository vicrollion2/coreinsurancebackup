import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const ClaimsApprovalSettings = () => {
  const [activeTab, setActiveTab] = useState('thresholds');
  const [isCreatingThreshold, setIsCreatingThreshold] = useState(false);
  const [isCreatingWorkflow, setIsCreatingWorkflow] = useState(false);
  const [thresholdData, setThresholdData] = useState({
    approval_steps: [],
    requires_multiple_approvals: false
  });
  const [workflowData, setWorkflowData] = useState({
    product_id: '',
    approval_steps: []
  });
  const [approvalThresholds, setApprovalThresholds] = useState([]);
  const [approvalWorkflows, setApprovalWorkflows] = useState([]);
  const [products, setProducts] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [currentThresholdId, setCurrentThresholdId] = useState(null);
  const [currentWorkflowId, setCurrentWorkflowId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const [thresholdsRes, workflowsRes, productsRes, rolesRes, deptsRes] = await Promise.all([
        fetchData('claims/approval-settings/thresholds', token),
        fetchData('claims/approval-settings/workflows', token),
        fetchData('products', token),
        fetchData('roles', token),
        fetchData('departments', token)
      ]);
      
      setApprovalThresholds(thresholdsRes);
      setApprovalWorkflows(workflowsRes.map(workflow => ({
        ...workflow,
        approval_steps: workflow.approval_steps || []
      })));
      setProducts(productsRes);
      setRoles(rolesRes);
      setDepartments(deptsRes);
    } catch (error) {
      console.error("Error fetching initial data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Threshold Functions
  const handleToggleCreateThreshold = () => {
    setIsCreatingThreshold(!isCreatingThreshold);
    setThresholdData({
      approval_steps: [],
      requires_multiple_approvals: false
    });
    setCurrentThresholdId(null);
  };

  const handleEditThreshold = (threshold) => {
    setIsCreatingThreshold(true);
    setCurrentThresholdId(threshold.id);
    setThresholdData({
      approval_steps: (threshold.approval_steps || []).map(step => ({
        role_id: step.role_id,
        department_id: step.department_id || '',
        min_amount: step.min_amount,
        max_amount: step.max_amount || '',
        order: step.order || (threshold.approval_steps.indexOf(step) + 1)
      })),
      requires_multiple_approvals: threshold.requires_multiple_approvals
    });
  };

  const addThresholdStep = () => {
    const newOrder = thresholdData.approval_steps.length > 0 
      ? Math.max(...thresholdData.approval_steps.map(step => step.order)) + 1
      : 1;

    setThresholdData({
      ...thresholdData,
      approval_steps: [
        ...thresholdData.approval_steps,
        { 
          role_id: '', 
          department_id: '', 
          min_amount: '', 
          max_amount: '',
          order: newOrder
        }
      ]
    });
  };

  const removeThresholdStep = (index) => {
    const newSteps = [...thresholdData.approval_steps];
    newSteps.splice(index, 1);
    
    // Reassign order values after removal
    const reorderedSteps = newSteps.map((step, i) => ({ 
      ...step, 
      order: i + 1 
    }));

    setThresholdData({
      ...thresholdData,
      approval_steps: reorderedSteps
    });
  };

  const updateThresholdStep = (index, field, value) => {
    const newSteps = [...thresholdData.approval_steps];
    newSteps[index] = { 
      ...newSteps[index], 
      [field]: value,
      order: newSteps[index].order || index + 1
    };
    
    setThresholdData({
      ...thresholdData,
      approval_steps: newSteps
    });
  };

  const handleSaveThreshold = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('token');

    try {
      // Prepare the data to send
      const thresholdDataToSend = {
        approval_steps: thresholdData.approval_steps.map((step, index) => ({
          role_id: step.role_id,
          department_id: step.department_id || null,
          min_amount: step.min_amount,
          max_amount: step.max_amount || null,
          order: step.order || index + 1
        })),
        requires_multiple_approvals: thresholdData.requires_multiple_approvals
      };

      if (currentThresholdId) {
        const response = await axios.put(
          `${API_BASE_URL}/claims/approval-settings/thresholds/${currentThresholdId}`,
          thresholdDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        setApprovalThresholds(approvalThresholds.map(t => 
          t.id === currentThresholdId ? { 
            ...response.data, 
            approval_steps: response.data.approval_steps || [] 
          } : t
        ));
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/claims/approval-settings/thresholds`,
          thresholdDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        setApprovalThresholds([...approvalThresholds, { 
          ...response.data, 
          approval_steps: response.data.approval_steps || [] 
        }]);
      }
      handleToggleCreateThreshold();
    } catch (error) {
      console.error("Error saving threshold:", error);
      if (error.response && error.response.data.errors) {
        alert(Object.values(error.response.data.errors).join('\n'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Workflow Functions
  const handleToggleCreateWorkflow = () => {
    setIsCreatingWorkflow(!isCreatingWorkflow);
    setWorkflowData({
      product_id: '',
      approval_steps: []
    });
    setCurrentWorkflowId(null);
  };

  const handleEditWorkflow = (workflow) => {
    setIsCreatingWorkflow(true);
    setCurrentWorkflowId(workflow.id);
    setWorkflowData({
      product_id: workflow.product_id,
      approval_steps: (workflow.approval_steps || []).map(step => ({
        role_id: step.role_id,
        department_id: step.department_id || '',
        min_amount: step.min_amount,
        max_amount: step.max_amount || '',
        order: step.order || (workflow.approval_steps.indexOf(step) + 1)
      }))
    });
  };

  const addWorkflowStep = () => {
    const newOrder = workflowData.approval_steps.length > 0 
      ? Math.max(...workflowData.approval_steps.map(step => step.order)) + 1
      : 1;

    setWorkflowData({
      ...workflowData,
      approval_steps: [
        ...workflowData.approval_steps,
        { 
          role_id: '', 
          department_id: '', 
          min_amount: '', 
          max_amount: '',
          order: newOrder
        }
      ]
    });
  };

  const removeWorkflowStep = (index) => {
    const newSteps = [...workflowData.approval_steps];
    newSteps.splice(index, 1);
    
    // Reassign order values after removal
    const reorderedSteps = newSteps.map((step, i) => ({ 
      ...step, 
      order: i + 1 
    }));

    setWorkflowData({
      ...workflowData,
      approval_steps: reorderedSteps
    });
  };

  const updateWorkflowStep = (index, field, value) => {
    const newSteps = [...workflowData.approval_steps];
    newSteps[index] = { 
      ...newSteps[index], 
      [field]: value,
      order: newSteps[index].order || index + 1
    };
    
    setWorkflowData({
      ...workflowData,
      approval_steps: newSteps
    });
  };

  const handleSaveWorkflow = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('token');

    try {
      // Prepare the data to send
      const workflowDataToSend = {
        product_id: workflowData.product_id,
        approval_steps: workflowData.approval_steps.map((step, index) => ({
          role_id: step.role_id,
          department_id: step.department_id || null,
          min_amount: step.min_amount,
          max_amount: step.max_amount || null,
          order: step.order || index + 1
        }))
      };

      if (currentWorkflowId) {
        const response = await axios.put(
          `${API_BASE_URL}/claims/approval-settings/workflows/${currentWorkflowId}`,
          workflowDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        setApprovalWorkflows(approvalWorkflows.map(w => 
          w.id === currentWorkflowId ? { 
            ...response.data, 
            approval_steps: response.data.approval_steps || [] 
          } : w
        ));
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/claims/approval-settings/workflows`,
          workflowDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        setApprovalWorkflows([...approvalWorkflows, { 
          ...response.data, 
          approval_steps: response.data.approval_steps || [] 
        }]);
      }
      handleToggleCreateWorkflow();
    } catch (error) {
      console.error("Error saving workflow:", error);
      if (error.response && error.response.data.errors) {
        alert(Object.values(error.response.data.errors).join('\n'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteThreshold = async (id) => {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(
        `${API_BASE_URL}/claims/approval-settings/thresholds/${id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      setApprovalThresholds(approvalThresholds.filter(t => t.id !== id));
    } catch (error) {
      console.error("Error deleting threshold:", error);
    }
  };

  const handleDeleteWorkflow = async (id) => {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(
        `${API_BASE_URL}/claims/approval-settings/workflows/${id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      setApprovalWorkflows(approvalWorkflows.filter(w => w.id !== id));
    } catch (error) {
      console.error("Error deleting workflow:", error);
    }
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                <div className="d-flex justify-content-between mb-4">
                  <h5 className="card-title">Claims Approval Settings</h5>
                </div>
  
                <ul className="nav nav-tabs mb-4">
                  <li className="nav-item">
                    <button
                      className={`nav-link ${activeTab === 'thresholds' ? 'active' : ''}`}
                      onClick={() => setActiveTab('thresholds')}
                    >
                      Approval Thresholds
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link ${activeTab === 'workflows' ? 'active' : ''}`}
                      onClick={() => setActiveTab('workflows')}
                    >
                      Product Workflows
                    </button>
                  </li>
                </ul>
  
                {isLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : activeTab === 'thresholds' ? (
                  !isCreatingThreshold ? (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h6 className="section-title">Approval Thresholds</h6>
                        <button className="btn btn-primary" onClick={handleToggleCreateThreshold}>
                          Add Threshold
                        </button>
                      </div>
                      <div className="table-responsive border rounded-4">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Approval Steps</th>
                              <th>Multiple Approvals</th>
                              <th className="text-center">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {approvalThresholds.length > 0 ? (
                              approvalThresholds.map((threshold) => (
                                <tr key={threshold.id}>
                                  <td>
                                    <ul className="list-unstyled mb-0">
                                      {(threshold.approval_steps || []).map((step, idx) => (
                                        <li key={idx}>
                                          Step {step.order || idx + 1}: {step.min_amount || '0'} - {step.max_amount || 'No limit'} → 
                                          {step.role_name}{step.department_name ? ` (${step.department_name})` : ''}
                                        </li>
                                      ))}
                                    </ul>
                                  </td>
                                  <td>{threshold.requires_multiple_approvals ? 'Yes' : 'No'}</td>
                                  <td className="actions-btns text-center">
                                    <button
                                      className="btn btn-sm btn-outline-primary me-2"
                                      onClick={() => handleEditThreshold(threshold)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => {
                                        if (window.confirm('Are you sure you want to delete this threshold?')) {
                                          handleDeleteThreshold(threshold.id);
                                        }
                                      }}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="3" className="text-center">No approval thresholds found</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h6 className="section-title">
                          {currentThresholdId ? 'Edit Approval Threshold' : 'Create Approval Threshold'}
                        </h6>
                        <button className="btn btn-outline-secondary" onClick={handleToggleCreateThreshold}>
                          View Thresholds
                        </button>
                      </div>
                      <form onSubmit={handleSaveThreshold}>
                        <h6 className="section-title mb-3">Approval Steps</h6>
                        
                        {thresholdData.approval_steps.length === 0 && (
                          <div className="alert alert-info mb-3">
                            No approval steps defined yet. Add at least one step.
                          </div>
                        )}
  
                        {thresholdData.approval_steps.map((step, index) => (
                          <div key={index} className="card mb-3">
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0">Step {step.order}</h6>
                                <input
                                  type="hidden"
                                  name={`approval_steps[${index}][order]`}
                                  value={step.order}
                                />
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => removeThresholdStep(index)}
                                  disabled={thresholdData.approval_steps.length <= 1}
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="row g-3">
                                <div className="col-md-6">
                                  <label htmlFor={`min_amount_${index}`} className="form-label">Min Amount</label>
                                  <input
                                    type="number"
                                    className="form-control"
                                    id={`min_amount_${index}`}
                                    value={step.min_amount}
                                    onChange={(e) => updateThresholdStep(index, 'min_amount', e.target.value)}
                                    required
                                    min="0"
                                    step="0.01"
                                  />
                                </div>
                                <div className="col-md-6">
                                  <label htmlFor={`max_amount_${index}`} className="form-label">Max Amount (leave blank for no limit)</label>
                                  <input
                                    type="number"
                                    className="form-control"
                                    id={`max_amount_${index}`}
                                    value={step.max_amount || ''}
                                    onChange={(e) => updateThresholdStep(index, 'max_amount', e.target.value || null)}
                                    min="0"
                                    step="0.01"
                                  />
                                </div>
                                <div className="col-md-6">
                                  <label htmlFor={`role_id_${index}`} className="form-label">Approver Role</label>
                                  <select
                                    className="form-select"
                                    id={`role_id_${index}`}
                                    value={step.role_id}
                                    onChange={(e) => updateThresholdStep(index, 'role_id', e.target.value)}
                                    required
                                  >
                                    <option value="">Select Role</option>
                                    {roles.map((role) => (
                                      <option key={role.id} value={role.id}>{role.name}</option>
                                    ))}
                                  </select>
                                </div>
                                <div className="col-md-6">
                                  <label htmlFor={`department_id_${index}`} className="form-label">Department (Optional)</label>
                                  <select
                                    className="form-select"
                                    id={`department_id_${index}`}
                                    value={step.department_id || ''}
                                    onChange={(e) => updateThresholdStep(index, 'department_id', e.target.value || null)}
                                  >
                                    <option value="">Select Department</option>
                                    {departments.map((dept) => (
                                      <option key={dept.id} value={dept.id}>{dept.department_name}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
  
                        <div className="mb-3">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={addThresholdStep}
                          >
                            Add Approval Step
                          </button>
                        </div>
  
                        <div className="mb-3 form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            id="requires_multiple_approvals"
                            checked={thresholdData.requires_multiple_approvals}
                            onChange={(e) => setThresholdData({ 
                              ...thresholdData, 
                              requires_multiple_approvals: e.target.checked 
                            })}
                          />
                          <label className="form-check-label" htmlFor="requires_multiple_approvals">
                            Requires multiple approvals
                          </label>
                        </div>
  
                        <div className="text-end">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSaving || thresholdData.approval_steps.length === 0}
                          >
                            {isSaving ? 'Saving...' : (currentThresholdId ? 'Update Threshold' : 'Save Threshold')}
                          </button>
                        </div>
                      </form>
                    </>
                  )
                ) : (
                  !isCreatingWorkflow ? (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h6 className="section-title">Product Approval Workflows</h6>
                        <button className="btn btn-primary" onClick={handleToggleCreateWorkflow}>
                          Add Workflow
                        </button>
                      </div>
                      <div className="table-responsive border rounded-4">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Approval Steps</th>
                              <th className="text-center">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {approvalWorkflows.length > 0 ? (
                              approvalWorkflows.map((workflow) => (
                                <tr key={workflow.id}>
                                  <td>
                                    {workflow.product ? (
                                      <>
                                        <strong>{workflow.product.name}</strong>
                                        <br />
                                        <small className="text-muted">ID: {workflow.product_id}</small>
                                      </>
                                    ) : (
                                      <>
                                        Unknown Product
                                        <br />
                                        <small className="text-muted">ID: {workflow.product_id}</small>
                                      </>
                                    )}
                                  </td>
                                  <td>
                                    <ul className="list-unstyled mb-0">
                                      {(workflow.approval_steps || []).map((step, idx) => (
                                        <li key={idx}>
                                          <strong>Step {step.order || idx + 1}:</strong> {step.min_amount || '0'} - {step.max_amount || 'No limit'} → 
                                          {step.role_name}{step.department_name ? ` (${step.department_name})` : ''}
                                        </li>
                                      ))}
                                    </ul>
                                  </td>
                                  <td className="actions-btns text-center">
                                    <button
                                      className="btn btn-sm btn-outline-primary me-2"
                                      onClick={() => handleEditWorkflow(workflow)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => {
                                        if (window.confirm('Are you sure you want to delete this workflow?')) {
                                          handleDeleteWorkflow(workflow.id);
                                        }
                                      }}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="3" className="text-center">No approval workflows found</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h6 className="section-title">
                          {currentWorkflowId ? 'Edit Approval Workflow' : 'Create Approval Workflow'}
                        </h6>
                        <button className="btn btn-outline-secondary" onClick={handleToggleCreateWorkflow}>
                          View Workflows
                        </button>
                      </div>
                      <form onSubmit={handleSaveWorkflow}>
                        <div className="mb-3">
                          <label htmlFor="product_id" className="form-label">Product</label>
                          <select
                            className="form-select"
                            id="product_id"
                            value={workflowData.product_id}
                            onChange={(e) => setWorkflowData({ ...workflowData, product_id: e.target.value })}
                            required
                            disabled={!!currentWorkflowId}
                          >
                            <option value="">Select Product</option>
                            {products.map((product) => (
                              <option key={product.id} value={product.id}>{product.name}</option>
                            ))}
                          </select>
                        </div>
  
                        <h6 className="section-title mb-3">Approval Steps</h6>
                        
                        {workflowData.approval_steps.length === 0 && (
                          <div className="alert alert-info mb-3">
                            No approval steps defined yet. Add at least one step.
                          </div>
                        )}
  
                        {workflowData.approval_steps.map((step, index) => (
                          <div key={index} className="card mb-3">
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0">Step {step.order}</h6>
                                <input
                                  type="hidden"
                                  name={`approval_steps[${index}][order]`}
                                  value={step.order}
                                />
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => removeWorkflowStep(index)}
                                  disabled={workflowData.approval_steps.length <= 1}
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="row g-3">
                                <div className="col-md-6">
                                  <label htmlFor={`min_amount_${index}`} className="form-label">Min Amount</label>
                                  <input
                                    type="number"
                                    className="form-control"
                                    id={`min_amount_${index}`}
                                    value={step.min_amount}
                                    onChange={(e) => updateWorkflowStep(index, 'min_amount', e.target.value)}
                                    required
                                    min="0"
                                    step="0.01"
                                  />
                                </div>
                                <div className="col-md-6">
                                  <label htmlFor={`max_amount_${index}`} className="form-label">Max Amount (leave blank for no limit)</label>
                                  <input
                                    type="number"
                                    className="form-control"
                                    id={`max_amount_${index}`}
                                    value={step.max_amount || ''}
                                    onChange={(e) => updateWorkflowStep(index, 'max_amount', e.target.value || null)}
                                    min="0"
                                    step="0.01"
                                  />
                                </div>
                                <div className="col-md-6">
                                  <label htmlFor={`role_id_${index}`} className="form-label">Approver Role</label>
                                  <select
                                    className="form-select"
                                    id={`role_id_${index}`}
                                    value={step.role_id}
                                    onChange={(e) => updateWorkflowStep(index, 'role_id', e.target.value)}
                                    required
                                  >
                                    <option value="">Select Role</option>
                                    {roles.map((role) => (
                                      <option key={role.id} value={role.id}>{role.name}</option>
                                    ))}
                                  </select>
                                </div>
                                <div className="col-md-6">
                                  <label htmlFor={`department_id_${index}`} className="form-label">Department (Optional)</label>
                                  <select
                                    className="form-select"
                                    id={`department_id_${index}`}
                                    value={step.department_id || ''}
                                    onChange={(e) => updateWorkflowStep(index, 'department_id', e.target.value || null)}
                                  >
                                    <option value="">Select Department</option>
                                    {departments.map((dept) => (
                                      <option key={dept.id} value={dept.id}>{dept.department_name}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
  
                        <div className="mb-4">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={addWorkflowStep}
                          >
                            Add Approval Step
                          </button>
                        </div>
  
                        <div className="text-end">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSaving || workflowData.approval_steps.length === 0}
                          >
                            {isSaving ? 'Saving...' : (currentWorkflowId ? 'Update Workflow' : 'Save Workflow')}
                          </button>
                        </div>
                      </form>
                    </>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
        </div>
      </DashboardLayout>
    );
  };

export default ClaimsApprovalSettings;