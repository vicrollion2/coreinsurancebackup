import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FaCircle, FaFilePdf, FaImage } from 'react-icons/fa';


import { API_BASE_URL, API_DOCUMENT_URL } from '@utils/api'; // Your API base URL
import { formatAmount } from '@components/formatAmount'; // Assuming you have this utility
import PoliciesTable from '@components/tables/PoliciesTable';
import TransactionsTable from '@components/tables/TransactionsTable'; // For general transactions
import CommissionTable from '@components/tables/CommissionTable'; // For general transactions

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import moment from 'moment';

const COMMISSION_COLORS = ['#0088FE', '#FFBB28'];
const POLICY_STATUS_COLORS = ['#82ca9d', '#d9534f', '#f0ad4e']; // Active, Expired, Expiring
const TRANSACTION_STATUS_COLORS = {
    pending: '#f0ad4e',
    success: '#5cb85c',
    failed: '#d9534f',
};

// Define documentKeys here, outside the component
const documentKeys = [
    'id_card',
    'utility_bill',
    'passport_photo',
    'proof_of_education',
    'change_of_name',
    'license_file',
    'guarantor_photo',
    'work_id_card',
    'guarantor_id_document',
    'guarantor_utility_bill',
];

const AgentDashboard = () => {
    const router = useRouter();
    const { id: agentId } = router.query;
    const [agentData, setAgentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAgentDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication token not found.');
                setLoading(false);
                return;
            }

            const response = await fetch(`${API_BASE_URL}/agents/${agentId}/details`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                let errorData = { message: `Server error: ${response.status}` };
                try {
                    errorData = await response.json();
                } catch (parseError) {
                    const text = await response.text();
                    errorData.message = `Non-JSON error: ${response.status} - ${text.substring(0, 100)}...`;
                    console.error("Failed to parse error response:", parseError);
                    console.error("Raw error response:", text);
                }
                setError(`Failed to fetch agent data: ${errorData.message || response.statusText}`);
                setLoading(false);
                return;
            }

            const data = await response.json();
            console.log("Agent API Response:", data);
            setAgentData(data);
        } catch (err) {
            setError(`An unexpected network error occurred: ${err.message}`);
            console.error("Network or parsing error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (agentId) {
            fetchAgentDetails();
        }
    }, [agentId]);

    const agent = agentData?.agent || {};
    const policies = agentData?.policies || [];
    const commissionsEarned = agentData?.commissions || [];
    const agentModel = agentData?.agent_model;
    const agentDocuments = agentModel ? Object.entries(agentModel).map(([key, value]) => ({ name: key, url: value })) : [];
    const totalPoliciesSold = policies.length;
    const totalCommissionsEarned = commissionsEarned.reduce((sum, com) => sum + parseFloat(com.commission_amount || 0), 0);
    const totalPremium = policies.reduce((sum, policy) => sum + parseFloat(policy.premium || 0), 0);
    const allTransactions = useMemo(() => {
        return policies.flatMap(policy => policy.transactions ? policy.transactions.map(trans => ({ ...trans, policy_no: policy.policy_no })) : []);
    }, [policies]);

    const isApproved = agentModel?.approved === '1';
    const hasLicense = agentModel?.has_license === '1';

    const formatDocumentName = (key) => {
        return key.replace(/_/g, ' ')
            .replace(/\b\w/g, char => char.toUpperCase());
    };
    
    const renderFileIcon = (fullUrl) => {
        if (typeof fullUrl !== 'string' || !fullUrl) {
            return null;
        }
        const extension = fullUrl.split('.').pop().toLowerCase();
        if (['pdf'].includes(extension)) {
            return <FaFilePdf className="text-danger" size={24} />;
        } else if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension)) {
            return <FaImage className="text-primary" size={24} />;
        }
        return null;
    };


    const policyStatusData = useMemo(() => {
        const today = moment();
        const expiringSoonThreshold = today.clone().add(30, 'days');
    
        const activePolicies = policies.filter(p => p.status?.toLowerCase() === 'active').length;
        const expiredPolicies = policies.filter(p => moment(p.end_date).isBefore(today, 'day')).length;
        const expiringPolicies = policies.filter(p =>
            p.status?.toLowerCase() === 'active' &&
            moment(p.end_date).isSameOrBefore(expiringSoonThreshold, 'day') &&
            moment(p.end_date).isAfter(today, 'day')
        ).length;
    
        return [
            { name: 'Active', value: activePolicies },
            { name: 'Expired', value: expiredPolicies },
            { name: 'Expiring', value: expiringPolicies },
        ];
    }, [policies]);

    const commissionChartData = useMemo(() => {
        const paidCommissions = commissionsEarned.filter(c => c.status?.toLowerCase() === 'paid').reduce((sum, c) => sum + parseFloat(c.commission_amount || 0), 0);
        const pendingCommissions = commissionsEarned.filter(c => c.status?.toLowerCase() === 'pending').reduce((sum, c) => sum + parseFloat(c.commission_amount || 0), 0);
        return [
            { name: 'Paid', value: paidCommissions },
            { name: 'Pending', value: pendingCommissions },
        ];
    }, [commissionsEarned]);

    const transactionStatusData = useMemo(() => {
        const statusCounts = allTransactions.reduce((acc, trans) => {
            const status = trans.payment_status?.toLowerCase() || 'unknown';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});
    
        return [
            { name: 'Completed', value: statusCounts['completed'] || 0 },
            { name: 'Pending', value: statusCounts['pending'] || 0 },
            // You can include 'Failed' or other statuses here if needed
        ];
    }, [allTransactions]);

    const policyTableData = useMemo(() => {
        return policies.map(policy => ({
            ...policy,
            customer_name: `${policy.user?.firstname} ${policy.user?.lastname}`,
            product_name: policy.product?.name,
            policy_purchase_id: policy.id, // Assuming the 'id' in your policy object is the policy_purchase_id
        }));
    }, [policies]);

    const policyTableColumns = useMemo(() => [
        { Header: 'Policy No', accessor: 'policy_no' },
        { Header: 'Customer', accessor: 'customer_name' },
        { Header: 'Product', accessor: 'product_name' },
        { Header: 'Start Date', accessor: 'start_date' },
        { Header: 'End Date', accessor: 'end_date' },
        { Header: 'Status', accessor: 'status' },
        // Add more columns as needed
    ], []);

  

    const commissionTableColumns = useMemo(() => [
        { Header: 'Policy No', accessor: 'policy_purchase_id' },
        { Header: 'Amount', accessor: 'commission_amount', format: (value) => formatAmount(value) },
        { Header: 'Rate', accessor: 'commission_rate' },
        { Header: 'Status', accessor: 'status' },
        { Header: 'Paid At', accessor: 'paid_at' },
        // Add more columns as needed
    ], [formatAmount]);

    const transactionTableColumns = useMemo(() => [
        { Header: 'Policy No', accessor: 'policy_no' },
        { Header: 'Transaction Ref', accessor: 'transaction_ref' },
        { Header: 'Amount', accessor: 'amount', format: (value) => formatAmount(value) },
        { Header: 'Status', accessor: 'payment_status' },
        { Header: 'Method', accessor: 'method' },
        { Header: 'Created At', accessor: 'created_at' },
        // Add more columns as needed
    ], [formatAmount]);

    const commissionTableData = useMemo(() => {
        return commissionsEarned.map(com => ({
            ...com,
            policy_no: com.policy_purchase_id, // Assuming policy_purchase_id links to a policy
            amount: com.commission_amount,
        }));
    }, [commissionsEarned]);

    const commissionTableColumnsCorrected = useMemo(() => [
        { Header: 'Policy No', accessor: 'policy_no' },
        { Header: 'Amount', accessor: 'amount', format: (value) => formatAmount(value) },
        { Header: 'Rate', accessor: 'commission_rate' },
        { Header: 'Status', accessor: 'status' },
        { Header: 'Paid At', accessor: 'paid_at' },
        // Add more relevant commission details if available
    ], [formatAmount]);

    const agentDocumentsForTable = useMemo(() => {
        if (!agentData?.agent_model) {
            return [];
        }
        return Object.entries(agentData.agent_model)
            .filter(([key, value]) => documentKeys.includes(key) && value)
            .map(([key, value]) => ({
                name: formatDocumentName(key),
                url: value,
            }));
    }, [agentData?.agent_model]);
    
    
    const monthlyPremiumData = useMemo(() => {
        if (!policies) {
            return [];
        }
    
        const monthlyData = {};
        policies.forEach(policy => {
            const startDate = moment(policy.start_date);
            const monthYear = startDate.format('YYYY-MM');
            monthlyData[monthYear] = (monthlyData[monthYear] || 0) + parseFloat(policy.premium || 0);
        });
    
        // Convert the monthly data object into an array suitable for Recharts
        return Object.keys(monthlyData)
            .sort()
            .map(month => ({
                month: moment(month, 'YYYY-MM').format('MMM YYYY'),
                premium: monthlyData[month],
            }));
    }, [policies]);

    if (loading) {
        return <div className="container-xxl flex-grow-1 container-p-y">Loading agent dashboard...</div>;
    }

    if (error) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            </div>
        );
    }

    if (!agentData) {
        return null;
    }

    const formatPhoneNumber = (phone) => {
        if (!phone) return 'N/A';
        return phone;
    };

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">
                <span className="text-muted fw-light">Agent /</span>
                {agent.firstname || 'N/A'} {agent.lastname || 'N/A'} Dashboard</h4><h6>
                {!isApproved && <span className="badge bg-warning ms-2">Not Approved</span>}
                {!hasLicense && <span className="badge bg-danger ms-2">No License</span>}
                {isApproved && <span className="badge bg-success ms-2">Approved</span>}
                {hasLicense && <span className="badge bg-info ms-2">Licensed</span>}
            </h6>

            <div className="row g-6 mb-6">
                {/* Agent Personal Information Card */}
                <div className="col-lg-6 col-md-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Personal Information</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-flex align-items-center mb-3">
                                <div className="avatar me-3">
                                    <div className="avatar-initial bg-label-secondary rounded-circle">
                                        <i className="ri-user-3-line ri-24px"></i>
                                    </div>
                                </div>
                                <div>
                                    <h6 className="mb-0">{agent.firstname || 'N/A'} {agent.lastname || 'N/A'}</h6>
                                    <small className="text-muted">Agent</small>
                                </div>
                            </div>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-2">
                                    <i className="ri-mail-line ri-18px me-2 text-primary"></i>
                                    <strong>Email:</strong> {agent.email || 'N/A'}
                                </li>
                                <li className="mb-2">
                                    <i className="ri-phone-line ri-18px me-2 text-success"></i>
                                    <strong>Phone:</strong> {formatPhoneNumber(agent.phone)}
                                </li>
                                <li className="mb-2">
  <i className="ri-calendar-line ri-18px me-2 text-success"></i>
  <strong>Date of Joining:</strong> {new Date(agent.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
</li>
                                {/* Add more agent details here */}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Sales Overview Card */}
                <div className="col-lg-6 col-md-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="mb-1">Sales Overview</h5>
                        </div>
                        <div className="card-body d-flex justify-content-around flex-wrap gap-4">
                            <div className="d-flex align-items-center gap-3">
                                <div className="avatar">
                                    <div className="avatar-initial bg-label-primary rounded">
                                        <i className="ri-file-text-line ri-24px"></i>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h5 className="mb-0">{totalPoliciesSold}</h5>
                                    <p className="mb-0">Policies Sold</p>
                                </div>
                            </div>
                            <div className="d-flex align-items-center gap-3">
                                <div className="avatar">
                                    <div className="avatar-initial bg-label-success rounded">
                                        <i className="ri-money-dollar-circle-line ri-24px"></i>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h5 className="mb-0">{formatAmount(totalCommissionsEarned)}</h5>
                                    <p className="mb-0">Total Commissions</p>
                                </div>
                            </div>
                            <div className="d-flex align-items-center gap-3">
                                <div className="avatar">
                                    <div className="avatar-initial bg-label-info rounded">
                                        <i className="ri-wallet-3-line ri-24px"></i>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h5 className="mb-0">{formatAmount(totalPremium)}</h5>
                                    <p className="mb-0">Total Premium</p>
                                </div>
                            </div>
                            {/* Add more sales metrics as needed */}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-6 mb-6">
                {/* Policy Status Chart */}
                <div className="col-lg-6 col-md-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Policy Status</h5>
                        </div>
                        <div className="card-body">
                            {policyStatusData.length === 0 ? (
                                <p className="text-center text-muted">No policy status data available.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={policyStatusData}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            label
                                            dataKey="value"
                                            nameKey="name"
                                        >
                                            {policyStatusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={POLICY_STATUS_COLORS[index % POLICY_STATUS_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend layout="vertical" align="right" verticalAlign="middle" />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                        <div className="card-footer d-flex justify-content-around align-items-center">
                            {policyStatusData.map((item, index) => (
                                <div key={index}>
                                    <FaCircle color={POLICY_STATUS_COLORS[index % POLICY_STATUS_COLORS.length]} className="me-1" />
                                    {item.name}: {item.value}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                

                {/* Transaction Status Chart */}
                <div className="col-lg-6 col-md-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Transaction Status</h5>
                        </div>
                        <div className="card-body">
                            {transactionStatusData.length === 0 ? (
                                <p className="text-center text-muted">No transaction data available.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={transactionStatusData}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            label
                                            dataKey="value"
                                            nameKey="name"
                                        >
                                            {transactionStatusData.map((entry, index) => {
                                                const color = TRANSACTION_STATUS_COLORS[entry.name?.toLowerCase()] || '#8884d8';
                                                return <Cell key={`cell-${index}`} fill={color} />;
                                            })}
                                        </Pie>
                                        <Tooltip />
                                        <Legend layout="vertical" align="right" verticalAlign="middle" />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                        <div className="card-footer d-flex justify-content-around align-items-center">
                            {transactionStatusData.map((item, index) => {
                                const color = TRANSACTION_STATUS_COLORS[item.name?.toLowerCase()] || '#8884d8';
                                return (
                                    <div key={index}>
                                        <FaCircle color={color} className="me-1" />
                                        {item.name}: {item.value}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-6 mb-6">

            {/* Commission Status Chart */}
        <div className="col-lg-6 col-md-6">
            <div className="card h-100">
                <div className="card-header">
                    <h5 className="card-title mb-0">Commission Status</h5>
                </div>
                <div className="card-body">
                    {commissionChartData.every(item => item.value === 0) ? (
                        <p className="text-center text-muted">No commission data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={commissionChartData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label
                                    dataKey="value"
                                    nameKey="name"
                                >
                                    {commissionChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COMMISSION_COLORS[index % COMMISSION_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend layout="vertical" align="right" verticalAlign="middle" />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
                <div className="card-footer d-flex justify-content-around align-items-center">
                    {commissionChartData.map((item, index) => (
                        <div key={index}>
                            <FaCircle color={COMMISSION_COLORS[index % COMMISSION_COLORS.length]} className="me-1" />
                            {item.name}: {formatAmount(item.value)}
                        </div>
                    ))}
                </div>
            </div>
            </div>


            {/* Monthly Total Premium Chart */}
            <div className="col-lg-6 col-md-6">
        <div className="card h-100">
            <div className="card-header">
                <h5 className="card-title mb-0">Total Premium by Month</h5>
            </div>
            <div className="card-body">
                {monthlyPremiumData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyPremiumData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis tickFormatter={(value) => formatAmount(value)} />
                            <Tooltip formatter={(value) => [formatAmount(value), 'Premium']} labelFormatter={(value) => `Month: ${value}`} />
                            <Bar dataKey="premium" fill="#82ca9d" />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-center text-muted">No premium data available to display by month.</p>
                )}
          
       
    </div>
</div>

            
        </div>


        </div>

            <div className="row g-6 mb-6">
                {/* Policies Sold Table */}
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Policies Sold</h5>
                        </div>
                        <div className="card-body">
                            {policyTableData.length > 0 ? (
                                <PoliciesTable policies={policyTableData} columns={policyTableColumns} />
                            ) : (
                                <p className="text-muted">No policies sold yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Commissions Earned Table */}
               {/* Commissions Earned Table */}
<div className="col-12">
    <div className="card h-100">
        <div className="card-header">
            <h5 className="card-title mb-0">Commissions Earned</h5>
        </div>
        <div className="card-body">
            {commissionsEarned.length > 0 ? (
                <CommissionTable commissions={commissionsEarned} />
            ) : (
                <p className="text-muted">No commissions earned yet.</p>
            )}
        </div>
    </div>
</div>

                {/* Transactions Table */}
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Transactions</h5>
                        </div>
                        <div className="card-body">
                            {allTransactions.length > 0 ? (
                                <TransactionsTable transactions={allTransactions} columns={transactionTableColumns} />
                            ) : (
                                <p className="text-muted">No transactions available.</p>
                            )}
                        </div>
                    </div>
                </div>


                {/* Agent Documents */}
       {/* Agent Documents Table */}
{/* Agent Documents Table */}
<div className="row mt-4">
    <div className="col-12">
        <div className="card h-100">
            <div className="card-header">
                <h5 className="card-title mb-0">Agent Documents</h5>
            </div>
            <div className="card-body">
                {agentDocumentsForTable.length > 0 ? (
                    <div className="table-responsive text-nowrap">
                        <table className="table card-table">
                            <thead>
                                <tr>
                                    <th>Document</th>
                                    <th>Preview</th>
                                </tr>
                            </thead>
                            <tbody className="table-border-bottom-0">
                                {agentDocumentsForTable.map((doc, index) => {
                                    const fullDocumentUrl = doc.url ? `${API_DOCUMENT_URL}/storage/${doc.url}` : null;
                                    return (
                                        <tr key={index}>
                                            <td>{doc.name}</td>
                                            <td>
                                                {renderFileIcon(doc.url)}
                                                {fullDocumentUrl && (
                                                    <Link href={fullDocumentUrl} target="_blank" rel="noopener noreferrer" className="ms-2">
                                                        View
                                                    </Link>
                                                )}
                                                {!doc.url && (
                                                    <span className="ms-2 text-muted">Not Uploaded</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-center text-muted">No documents uploaded yet.</p>
                )}
            </div>
        </div>
    </div>


</div>
            </div>
        </div>
    );
};

export default AgentDashboard;