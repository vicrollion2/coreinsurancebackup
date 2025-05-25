import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaCircle } from 'react-icons/fa';

import { API_BASE_URL } from "@utils/api";
import { formatAmount } from '@components/formatAmount';
import PoliciesTable from '@components/tables/PoliciesTable';
import TransactionsTable from '@components/tables/TransactionsTable';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#0088FE', '#FFBB28']; // Colors for Transactions: Completed, Pending
const POLICY_COLORS = ['#82ca9d', '#ffc658', '#ff7300']; // Colors for Policies: Active, Expiring, Expired

const CustomerIdPassedPoliciesOverview = ({ customerId }) => {
    const [customerData, setCustomerData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState('Jan'); // Initialize with a default

    const fetchCustomerData = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');

            if (!token) {
                setError('Authentication token not found.');
                setLoading(false);
                return;
            }

            const response = await fetch(`${API_BASE_URL}/customers/${customerId}`, {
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
                    errorData.message = `Non-JSON error response from server: ${response.status} - ${text.substring(0, 100)}...`;
                    console.error("Failed to parse error response as JSON:", parseError);
                    console.error("Raw non-JSON error response:", text);
                }

                setError(`Failed to fetch customer data: ${errorData.message || response.statusText}`);
                setLoading(false);
                return;
            }

            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                const data = await response.json();
                console.log("Customer API Response:", data); // Log the response for debugging
                setCustomerData(data);

                // Find the month of the latest transaction
                let latestTransactionDate = null;
                data.policy_purchases?.forEach(policy => {
                    policy.transactions?.forEach(transaction => {
                        const transactionDate = new Date(transaction.created_at);
                        if (!latestTransactionDate || transactionDate > latestTransactionDate) {
                            latestTransactionDate = transactionDate;
                        }
                    });
                });

                if (latestTransactionDate) {
                    setSelectedMonth(latestTransactionDate.toLocaleString('en-US', { month: 'short' }));
                }

            } else {
                const textResponse = await response.text();
                if (textResponse.trim() === '' || textResponse.trim() === 'null') {
                    setCustomerData({});
                    console.warn("API returned empty/null response for customer ID:", customerId);
                } else {
                    setError(`Unexpected non-JSON response: ${textResponse.substring(0, 100)}...`);
                    setCustomerData(null);
                    console.error("API returned non-JSON data for customer ID:", customerId, textResponse);
                }
            }

        } catch (err) {
            setError(`An unexpected network error occurred: ${err.message}`);
            console.error("Network or parsing error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (customerId) {
            fetchCustomerData();
        }
    }, [customerId]);

    const customer = customerData || {};
    const totalPolicies = customer.total_policies || 0;
    const totalTransactions = customer.total_transactions || 0;
    const totalPremium = customer.total_premium || 0;
    const activePoliciesCount = customer.active_policies?.length || 0;
    const expiringPoliciesCount = customer.expiring_policies?.length || 0;
    const expiredPoliciesCount = customer.expired_policies?.length || 0;
    const otherPoliciesCount = customer.other_policies?.length || 0;
    const customerAgents = customer.agents || [];

    const allCustomerPolicies = useMemo(() => {
        if (!customerData) return [];
        return [
            ...(customerData.active_policies || []),
            ...(customerData.expiring_policies || []),
            ...(customerData.expired_policies || []),
            ...(customerData.other_policies || []),
        ].map(policy => ({
            ...policy,
            status: policy.status || (
                (customerData.active_policies && customerData.active_policies.some(p => p.policy_purchase_id === policy.policy_purchase_id)) ? 'active' :
                (customerData.expiring_policies && customerData.expiring_policies.some(p => p.policy_purchase_id === policy.policy_purchase_id)) ? 'expiring' :
                (customerData.expired_policies && customerData.expired_policies.some(p => p.policy_purchase_id === policy.policy_purchase_id)) ? 'expired' :
                'other'
            )
        }));
    }, [customerData]);

    const allCustomerTransactions = useMemo(() => {
        if (!customerData || !customerData.policy_purchases) return [];
        const transactions = [];
        customerData.policy_purchases.forEach(policy => {
            if (policy.transactions && Array.isArray(policy.transactions)) {
                policy.transactions.forEach(transaction => {
                    transactions.push({
                        ...transaction,
                        policy_no: policy.policy_no,
                    });
                });
            }
        });
        return transactions;
    }, [customerData]);

    const policyChartData = useMemo(() => {
        return [
            { name: 'Active', value: activePoliciesCount },
            { name: 'Expiring', value: expiringPoliciesCount },
            { name: 'Expired', value: expiredPoliciesCount },
        ];
    }, [activePoliciesCount, expiringPoliciesCount, expiredPoliciesCount]);


    const getClaimsDataForMonth = (month) => {
        if (!allCustomerTransactions) return { disbursed: 0, pending: 0 };

        let totalDisbursed = 0;
        let totalPending = 0;

        allCustomerTransactions.forEach(transaction => {
            const transactionDate = new Date(transaction.created_at);
            if (isNaN(transactionDate)) return; // Skip invalid dates
            const transactionMonth = transactionDate.toLocaleString('en-US', { month: 'short' });
            if (transactionMonth === month) {
                if (transaction.payment_status === 'completed') {
                    totalDisbursed += parseFloat(transaction.amount || 0);
                } else if (transaction.payment_status === 'pending') {
                    totalPending += parseFloat(transaction.amount || 0);
                }
            }
        });
        return { disbursed: totalDisbursed, pending: totalPending };
    };

    const claimsAggregatedData = getClaimsDataForMonth(selectedMonth);
    const pieChartData = [
        { name: 'Completed', value: claimsAggregatedData.disbursed },
        { name: 'Pending', value: claimsAggregatedData.pending },
    ];


    if (loading) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <p>Loading customer data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="alert alert-danger" role="alert">
                    {error} <br/> Please ensure the API returns valid JSON for all customer IDs, even if records are empty (e.g., `{}`).
                </div>
            </div>
        );
    }


  
    

    const formatPhoneNumber = (phone) => {
        if (!phone) return 'N/A';
        return phone;
    };

    // Data for Policy Overview Chart
  
    

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">
                <span className="text-muted fw-light">Customer /</span> {customer.firstname || 'N/A'} {customer.lastname || 'N/A'} Dashboard
            </h4>

            <div className="row g-6 mb-6">
                {/* Customer Personal Information Card */}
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
                                    <h6 className="mb-0">{customer.firstname || 'N/A'} {customer.lastname || 'N/A'}</h6>
                                    <small className="text-muted">{customer.user_type || 'N/A'}</small>
                                </div>
                            </div>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-2">
                                    <i className="ri-mail-line ri-18px me-2 text-primary"></i>
                                    <strong>Email:</strong> {customer.email || 'N/A'}
                                </li>
                                <li className="mb-2">
                                    <i className="ri-phone-line ri-18px me-2 text-success"></i>
                                    <strong>Phone:</strong> {formatPhoneNumber(customer.phone)}
                                </li>
                                <li className="mb-2">
                                    <i className="ri-map-pin-line ri-18px me-2 text-info"></i>
                                    <strong>Address:</strong> {customer.address || 'N/A'}, {customer.location || 'N/A'}, {customer.state || 'N/A'}, {customer.country || 'N/A'}
                                </li>
                                {customer.company_name && (
                                    <li className="mb-2">
                                        <i className="ri-building-line ri-18px me-2 text-warning"></i>
                                        <strong>Company:</strong> {customer.company_name} ({customer.company_registration_number || 'N/A'})
                                    </li>
                                )}
                                {customer.dob && (
                                    <li className="mb-2">
                                        <i className="ri-calendar-line ri-18px me-2 text-danger"></i>
                                        <strong>DOB:</strong> {new Date(customer.dob).toLocaleDateString()}
                                    </li>
                                )}
                                {customer.next_of_kin && (
                                    <li className="mb-2">
                                        <i className="ri-group-line ri-18px me-2 text-dark"></i>
                                        <strong>Next of Kin:</strong> {customer.next_of_kin || 'N/A'} ({formatPhoneNumber(customer.next_of_kin_phone)})
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Customer Agent Details Card */}
                <div className="col-lg-6 col-md-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Agent Details</h5>
                        </div>
                        <div className="card-body">
                            {customerAgents.length > 0 ? (
                                <ul className="list-unstyled mb-0">
                                    {customerAgents.map((agent, index) => (
                                        <li key={index} className="mb-3">
                                            <div className="d-flex align-items-center mb-2">
                                                <div className="avatar me-3">
                                                    <div className="avatar-initial bg-label-primary rounded-circle">
                                                        <i className="ri-user-2-line ri-24px"></i>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h6 className="mb-0">{agent.firstname || 'N/A'} {agent.lastname || 'N/A'}</h6>
                                                    <small className="text-muted">Agent ID: {agent.id}</small>
                                                </div>
                                            </div>
                                            <ul className="list-unstyled ms-5">
                                                <li className="mb-1">
                                                    <i className="ri-mail-line ri-18px me-2 text-primary"></i>
                                                    <strong>Email:</strong> {agent.email || 'N/A'}
                                                </li>
                                                <li className="mb-1">
                                                    <i className="ri-phone-line ri-18px me-2 text-success"></i>
                                                    <strong>Phone:</strong> {formatPhoneNumber(agent.phone)}
                                                </li>
                                                <li className="mb-1">
                                                    <i className="ri-briefcase-line ri-18px me-2 text-info"></i>
                                                    <strong>Department:</strong> {agent.department || 'N/A'}
                                                </li>
                                            </ul>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-muted">No agent details available for this customer.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Total Policies Sold Card */}
                <div className="col-lg-6 col-md-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="mb-1">Policies Summary</h5>
                            <div className="d-flex align-items-center card-subtitle">
                                <div className="me-2">Total {totalTransactions} Transactions</div>
                                <div className="d-flex align-items-center text-success">
                                    <p className="mb-0 fw-medium">{totalPolicies}</p>
                                    <i className="ri-arrow-up-s-line ri-20px"></i>
                                </div>
                            </div>
                        </div>
                        <div className="card-body d-flex justify-content-between flex-wrap gap-4">
                            <div className="d-flex align-items-center gap-3">
                                <div className="avatar">
                                    <div className="avatar-initial bg-label-primary rounded">
                                        <i className="ri-user-star-line ri-24px"></i>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h5 className="mb-0">{totalPolicies}</h5>
                                    <p className="mb-0">Total Policies</p>
                                </div>
                            </div>
                            <div className="d-flex align-items-center gap-3">
                                <div className="avatar">
                                    <div className="avatar-initial bg-label-warning rounded">
                                        <i className="ri-pie-chart-2-line ri-24px"></i>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h5 className="mb-0">{formatAmount(totalPremium)}</h5>
                                    <p className="mb-0">Total Premium</p>
                                </div>
                            </div>
                            <div className="d-flex align-items-center gap-3">
                                <div className="avatar">
                                    <div className="avatar-initial bg-label-info rounded">
                                        <i className="ri-arrow-left-right-line ri-24px"></i>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h5 className="mb-0">{totalTransactions}</h5>
                                    <p className="mb-0">Total Transactions</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Policy Status Overview Card */}
                <div className="col-lg-6 col-md-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-1">Policy Status Overview</h5>
                            <p className="card-subtitle mb-0">Total policies: {totalPolicies}</p>
                        </div>
                        <div className="card-body">
                            <ul className="p-0 m-0">
                                <li className="d-flex mb-4 pb-1">
                                    <div className="avatar flex-shrink-0 me-3">
                                        <span className="avatar-initial rounded-3 bg-label-success">
                                            <i className="ri-checkbox-circle-line ri-24px"></i>
                                        </span>
                                    </div>
                                    <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                                        <div className="me-2">
                                            <small className="mb-0 fw-normal">Active Policies</small>
                                        </div>
                                        <div className="user-progress">
                                            <h6 className="mb-0">{activePoliciesCount}</h6>
                                        </div>
                                    </div>
                                </li>
                                <li className="d-flex mb-4 pb-1">
                                    <div className="avatar flex-shrink-0 me-3">
                                        <span className="avatar-initial rounded-3 bg-label-warning">
                                            <i className="ri-time-line ri-24px"></i>
                                        </span>
                                    </div>
                                    <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                                        <div className="me-2">
                                            <small className="mb-0 fw-normal">Expiring Policies</small>
                                        </div>
                                        <div className="user-progress">
                                            <h6 className="mb-0">{expiringPoliciesCount}</h6>
                                        </div>
                                    </div>
                                </li>
                                <li className="d-flex mb-4 pb-1">
                                    <div className="avatar flex-shrink-0 me-3">
                                        <span className="avatar-initial rounded-3 bg-label-danger">
                                            <i className="ri-close-circle-line ri-24px"></i>
                                        </span>
                                    </div>
                                    <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                                        <div className="me-2">
                                            <small className="mb-0 fw-normal">Expired Policies</small>
                                        </div>
                                        <div className="user-progress">
                                            <h6 className="mb-0">{expiredPoliciesCount}</h6>
                                        </div>
                                    </div>
                                </li>
                                <li className="d-flex pb-1">
                                    <div className="avatar flex-shrink-0 me-3">
                                        <span className="avatar-initial rounded-3 bg-label-info">
                                            <i className="ri-file-text-line ri-24px"></i>
                                        </span>
                                    </div>
                                    <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                                        <div className="me-2">
                                            <small className="mb-0 fw-normal">Other Policies</small>
                                        </div>
                                        <div className="user-progress">
                                            <h6 className="mb-0">{otherPoliciesCount}</h6>
                                        </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Transactions Overview Chart */}
                  {/* Policy Overview Chart (NEW ADDITION) */}
                  <div className="col-lg-6 col-md-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Policy Overview</h5>
                        </div>
                        <div className="card-body">
                            {totalPolicies === 0 ? (
                                <p className="text-center text-muted">No policy data available to display chart.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={policyChartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {policyChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={POLICY_COLORS[index % POLICY_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        {/* Tooltip to show value and name on hover */}
                                        <Tooltip formatter={(value, name) => [`${value} policies`, name]} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                        <div className="card-footer d-flex justify-content-between align-items-center">
                            <div>
                                <FaCircle color={POLICY_COLORS[0]} /> Active: {activePoliciesCount}
                            </div>
                            <div>
                                <FaCircle color={POLICY_COLORS[1]} /> Expiring: {expiringPoliciesCount}
                            </div>
                            <div>
                                <FaCircle color={POLICY_COLORS[2]} /> Expired: {expiredPoliciesCount}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Transactions Overview Chart (EXISTING) */}
                {/* Transactions Overview Chart */}
                <div className="col-lg-6 col-md-6">
                    <div className="card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5 className="card-title mb-0">Transactions Overview</h5>
                            <div className="dropdown">
                                <button
                                    className="btn btn-secondary dropdown-toggle"
                                    type="button"
                                    id="monthSelector"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                >
                                    {selectedMonth}
                                </button>
                                <div className="dropdown-menu dropdown-menu-end" aria-labelledby="monthSelector">
                                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
                                        <button className="dropdown-item" onClick={() => setSelectedMonth(month)} key={month}>
                                            {month}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="card-body">
                            {pieChartData[0]?.value === 0 && pieChartData[1]?.value === 0 ? (
                                <p className="text-center text-muted">No transaction data for {selectedMonth}.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={250}>
                                    <PieChart>
                                        <Pie
                                            data={pieChartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {pieChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => formatAmount(value)} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        <div className="card-footer d-flex justify-content-between align-items-center">
                            <div>
                                <FaCircle color={COLORS[0]} /> Completed: {formatAmount(claimsAggregatedData.disbursed)}
                            </div>
                            <div>
                                <FaCircle color={COLORS[1]} /> Pending: {formatAmount(claimsAggregatedData.pending)}
                            </div>
                        </div>
                    </div>
                </div>
   

            </div>

            <div className="row g-6 mb-6">
                {/* All Policies Table */}
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0"> {customer.firstname || 'N/A'}{customer.firstname && customer.lastname ? ' ' : ''}&apos;s Policies</h5>
                        </div>
                        <div className="card-body">
                            <PoliciesTable policies={allCustomerPolicies} />
                        </div>
                    </div>
                </div>

                {/* All Transactions Table */}
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">{customer.firstname || 'N/A'}{customer.firstname && customer.lastname ? ' ' : ''}&apos;s Transactions</h5>
                        </div>
                        <div className="card-body">
                            <TransactionsTable transactions={allCustomerTransactions} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerIdPassedPoliciesOverview;