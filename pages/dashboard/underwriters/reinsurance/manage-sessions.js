// pages/dashboard/underwriters/reinsurance/manage-sessions.js
import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '@components/layoutunderwriter';
import { useRouter } from 'next/router';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';

const ReinsuranceSessionsList = () => {
  const router = useRouter();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      fetchSessions(token);
    } else {
      router.push('/login');
    }
  }, [router]);

  const fetchSessions = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/reinsurance-sessions/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setSessions(res.data.sessions || []);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (val) => {
    if (!val) return '₦0.00';
    return `₦${parseFloat(val).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString('en-GB') : 'N/A';
  };

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const matchesSearch = session.session_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.policy?.policy_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.policy?.user?.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.policy?.user?.lastname?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = filterStatus === 'all' || session.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [sessions, searchTerm, filterStatus]);

  const handleEdit = (sessionId, policyId) => {
    router.push({
      pathname: '/dashboard/underwriters/reinsurance/reinsurance-session',
      query: {
        policyId,
        sessionId,
        edit: 'true'
      }
    });
  };

  if (loading) return <DashboardLayout><div className="p-8 text-center">Loading sessions...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="mb-0">All Reinsurance Sessions</h4>
                <div className="d-flex gap-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by Session ID, Policy No, Customer..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '350px' }}
                  />
                  <select
                    className="form-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    style={{ width: '180px' }}
                  >
                    <option value="all">All Status</option>
                    <option value="initiated">Initiated</option>
                    <option value="processed">Processed</option>
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-dark">
                    <tr>
                      <th>Session ID</th>
                      <th>Policy No</th>
                      <th>Customer</th>
                      <th>Product</th>
                      <th>Cover Amount</th>
                      <th>Ceded Amount</th>
                      <th>Retention</th>
                      <th>Status</th>
                      <th>Date Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSessions.length === 0 ? (
                      <tr>
                        <td colSpan="10" className="text-center py-4">
                          {searchTerm || filterStatus !== 'all' ? 'No sessions match your search.' : 'No reinsurance sessions created yet.'}
                        </td>
                      </tr>
                    ) : (
                      filteredSessions.map(session => (
                        <tr key={session.id}>
                          <td><strong>{session.session_id || 'N/A'}</strong></td>
                          <td>{session.policy?.policy_no || 'N/A'}</td>
                          <td>
                            {session.policy?.user
                              ? `${session.policy.user.firstname} ${session.policy.user.lastname}`
                              : 'N/A'}
                          </td>
                          <td>{session.policy?.product?.name || 'N/A'}</td>
                          <td>{formatAmount(session.coverage_amount)}</td>
                          <td>{formatAmount(session.ceded_amount)}</td>
                          <td>{formatAmount(session.retained_amount)}</td>
                          <td>
                            <span className={`badge ${session.status === 'processed' ? 'bg-success' : 'bg-warning'}`}>
                              {session.status?.toUpperCase()}
                            </span>
                          </td>
                          <td>{formatDate(session.created_at)}</td>
                          <td>
                            <button
                              onClick={() => handleEdit(session.id, session.policy_id)}
                              className="btn btn-sm btn-primary"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReinsuranceSessionsList;