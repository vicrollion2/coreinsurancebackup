import React, { useMemo } from "react";
import { formatAmount } from "@components/formatAmount";
import Link from 'next/link';
import {
    PieChart,
    Pie,
    Tooltip,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
} from "recharts";
import moment from "moment";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#D32F2F", "#1976D2", "#A93226", "#28B463", "#E74C3C"];

const ProductDrilldown = ({ productData }) => {
    const product = productData?.product || {};
    const policies = productData?.policies || [];

    // --- Calculate Total Premium ---
    const totalPremium = useMemo(() => {
        let total = 0;
        policies.forEach(policy => {
            // Safely handle transactions - they come as an object, convert to array
            const transactions = policy.transactions ? Object.values(policy.transactions) : [];
            
            transactions.forEach(transaction => {
                total += parseFloat(transaction.amount || 0);
            });
        });
        return total;
    }, [policies]);

    // --- Total Premium by Agent ---
    const premiumByAgentData = useMemo(() => {
        const agentPremiums = {};
        policies.forEach(policy => {
            const agent = policy.agent;
            // Safely handle transactions - convert object to array
            const transactions = policy.transactions ? Object.values(policy.transactions) : [];
            
            if (agent && transactions && transactions.length > 0) {
                const agentName = `${agent.firstname} ${agent.lastname}`;
                const agentEmail = agent.email;
                const agentId = agent.id;
                let totalPolicyPremium = 0;
                transactions.forEach(transaction => {
                    totalPolicyPremium += parseFloat(transaction.amount || 0);
                });
                agentPremiums[agentName] = { 
                    name: agentName, 
                    email: agentEmail, 
                    totalPremium: (agentPremiums[agentName]?.totalPremium || 0) + totalPolicyPremium, 
                    id: agentId 
                };
            }
        });
        return Object.values(agentPremiums);
    }, [policies]);

    // --- Total Premium by User ---
    const premiumByUserData = useMemo(() => {
        const userPremiums = {};
        policies.forEach(policy => {
            const user = policy.user;
            // Safely handle transactions - convert object to array
            const transactions = policy.transactions ? Object.values(policy.transactions) : [];
            
            if (user && transactions && transactions.length > 0) {
                const userName = `${user.firstname} ${user.lastname}`;
                const userEmail = user.email;
                const userId = user.id;
                let totalPolicyPremium = 0;
                transactions.forEach(transaction => {
                    totalPolicyPremium += parseFloat(transaction.amount || 0);
                });
                userPremiums[userName] = { 
                    name: userName, 
                    email: userEmail, 
                    totalPremium: (userPremiums[userName]?.totalPremium || 0) + totalPolicyPremium, 
                    id: userId 
                };
            }
        });
        return Object.values(userPremiums);
    }, [policies]);

    // --- Monthly Sales by Agent ---
    const monthlySalesByAgentData = useMemo(() => {
        const monthlyData = {};
        policies.forEach(policy => {
            const agent = policy.agent;
            // Safely handle transactions - convert object to array
            const transactions = policy.transactions ? Object.values(policy.transactions) : [];
            const transaction = transactions[0]; // Get first transaction
            const monthYear = moment(policy.purchase_date).format('YYYY-MM');
            
            if (agent && transaction) {
                const agentName = `${agent.firstname} ${agent.lastname}`;
                const amount = parseFloat(transaction.amount || 0);
                if (!monthlyData[monthYear]) {
                    monthlyData[monthYear] = { month: moment(monthYear, 'YYYY-MM').format('MMMM') };
                }
                monthlyData[monthYear][agentName] = (monthlyData[monthYear][agentName] || 0) + amount;
            }
        });
        return Object.values(monthlyData);
    }, [policies]);

    const agentNames = useMemo(() => [...new Set(policies.map(p => `${p.agent?.firstname} ${p.agent?.lastname}`).filter(Boolean))], [policies]);

    // --- Monthly Sales by User ---
    const monthlySalesByUserData = useMemo(() => {
        const monthlyData = {};
        policies.forEach(policy => {
            const user = policy.user;
            // Safely handle transactions - convert object to array
            const transactions = policy.transactions ? Object.values(policy.transactions) : [];
            const transaction = transactions[0]; // Get first transaction
            const monthYear = moment(policy.purchase_date).format('YYYY-MM');
            
            if (user && transaction) {
                const userName = `${user.firstname} ${user.lastname}`;
                const amount = parseFloat(transaction.amount || 0);
                if (!monthlyData[monthYear]) {
                    monthlyData[monthYear] = { month: moment(monthYear, 'YYYY-MM').format('MMMM') };
                }
                monthlyData[monthYear][userName] = (monthlyData[monthYear][userName] || 0) + amount;
            }
        });
        return Object.values(monthlyData);
    }, [policies]);

    const userNames = useMemo(() => [...new Set(policies.map(p => `${p.user?.firstname} ${p.user?.lastname}`).filter(Boolean))], [policies]);

    const usersByStateData = useMemo(() => (
        productData?.users_by_state
            ? Object.entries(productData.users_by_state).map(([state, count], index) => ({
                name: state,
                value: count,
                color: COLORS[index % COLORS.length],
            }))
            : []
    ), [productData]);

    const usersByTypeData = useMemo(() => (
        productData?.users_by_type
            ? Object.entries(productData.users_by_type).map(([type, count], index) => ({
                name: type,
                value: count,
                color: COLORS[(index + 2) % COLORS.length],
            }))
            : []
    ), [productData]);

    const TopBox = ({ title, value, icon }) => (
        <div className="col-md-3 text-center mb-3">
            <div className="bg-white text-dark p-3 rounded shadow-sm border">
                <h5 className="mb-2">{title}</h5>
                <div className="d-flex align-items-center justify-content-center">
                    {icon && <span style={{ fontSize: '1.5em', marginRight: '0.5em' }}>{icon}</span>}
                    <p className="fw-bold mb-0" style={{ fontSize: '1.2em' }}>{value}</p>
                </div>
            </div>
        </div>
    );

    const AgentPremiumTable = ({ data }) => {
        const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
        const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

        return (
            <div className="bg-white p-3 rounded shadow-sm border mb-4">
                <h5 className="mb-3">Total Premium by Agent</h5>
                <table className="table table-striped">
                    <thead>
                        <tr>
                            <th>Agent Name</th>
                            <th>Email</th>
                            <th>Total Premium</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(({ name, email, totalPremium, id }) => (
                            <tr key={id}>
                                <td>{name}</td>
                                <td>{email}</td>
                                <td>{formatAmount(totalPremium)}</td>
                                <td>
                                    <Link href={`${modulePath}/agents/${id}?agentId=${id}`} passHref>
                                        <button className="btn btn-sm btn-outline-primary">
                                            View Agent
                                        </button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const UserPremiumTable = ({ data }) => {
        const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
        const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

        return (
            <div className="bg-white p-3 rounded shadow-sm border mb-4">
                <h5 className="mb-3">Total Premium by User</h5>
                <table className="table table-striped">
                    <thead>
                        <tr>
                            <th>User Name</th>
                            <th>Email</th>
                            <th>Total Premium</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map(({ name, email, totalPremium, id }) => (
                            <tr key={id}>
                                <td>{name}</td>
                                <td>{email}</td>
                                <td>{formatAmount(totalPremium)}</td>
                                <td>
                                    <Link href={`${modulePath}/customers/${id}?customerId=${id}`} passHref>
                                        <button className="btn btn-sm btn-outline-primary">
                                            View User
                                        </button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderAgentTooltipContent = (o) => {
        const { payload, label } = o;
        return (
            <div className="bg-white p-2 border shadow-sm">
                <p className="mb-1">{label}</p>
                {agentNames.map((agentName, index) => {
                    const value = payload.find(item => item.name === agentName)?.value;
                    if (value) {
                        return (
                            <p key={`tooltip-agent-${index}`} style={{ color: COLORS[index % COLORS.length] }} className="mb-1">
                                {agentName}: {formatAmount(value)}
                            </p>
                        );
                    }
                    return null;
                })}
                <p className="mt-2">Total: {formatAmount(payload.reduce((sum, item) => sum + (item.value || 0), 0))}</p>
            </div>
        );
    };

    const renderUserTooltipContent = (o) => {
        const { payload, label } = o;
        return (
            <div className="bg-white p-2 border shadow-sm">
                <p className="mb-1">{label}</p>
                {userNames.map((userName, index) => {
                    const value = payload.find(item => item.name === userName)?.value;
                    if (value) {
                        return (
                            <p key={`tooltip-user-${index}`} style={{ color: COLORS[(index + agentNames.length) % COLORS.length] }} className="mb-1">
                                {userName}: {formatAmount(value)}
                            </p>
                        );
                    }
                    return null;
                })}
                <p className="mt-2">Total: {formatAmount(payload.reduce((sum, item) => sum + (item.value || 0), 0))}</p>
            </div>
        );
    };

    return (
        <div>
            <h3 className="text-center mb-4">{product.name}</h3>
            <p className="text-center text-muted mb-3">{product.description}</p>

            <div className="row mb-4">
                <TopBox title="Total Policies Sold" value={productData?.total_policies_sold} icon="📄" />
                <TopBox title="Total Premium" value={formatAmount(totalPremium)} icon="💰" />
                <TopBox title="Unique Users" value={productData?.unique_users_count} icon="👤" />
                <TopBox title="Unique Agents" value={productData?.unique_agents_count} icon="💼" />
            </div>

            <div className="row">
                <div className="col-md-6">
                    <AgentPremiumTable data={premiumByAgentData} />
                </div>
                <div className="col-md-6">
                    <UserPremiumTable data={premiumByUserData} />
                </div>
            </div>

            <h4 className="mt-4">Sales by Month</h4>
            <div className="row">
                {/* Monthly Sales by Agent */}
                <div className="col-md-12 mb-4">
                    <div className="bg-white p-3 rounded shadow-sm border">
                        <h5 className="text-center mb-3">Monthly Sales by Agent</h5>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={monthlySalesByAgentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis tickFormatter={formatAmount} />
                                <Tooltip content={renderAgentTooltipContent} />
                                <Legend />
                                {agentNames.map((agent, index) => (
                                    <Bar key={agent} dataKey={agent} stackId="a" fill={COLORS[index % COLORS.length]} name={agent} />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Sales by User */}
                <div className="col-md-12 mb-4">
                    <div className="bg-white p-3 rounded shadow-sm border">
                        <h5 className="text-center mb-3">Monthly Sales by User</h5>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={monthlySalesByUserData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis tickFormatter={formatAmount} />
                                <Tooltip content={renderUserTooltipContent} />
                                <Legend />
                                {userNames.map((user, index) => (
                                    <Bar key={user} dataKey={user} stackId="u" fill={COLORS[(index + agentNames.length) % COLORS.length]} name={user} />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <h4 className="mt-4">Total Premium: {formatAmount(totalPremium)}</h4>

            <div className="row">
                {/* Users by State */}
                <div className="col-md-6 mb-4">
                    <div className="bg-white p-3 rounded shadow-sm border">
                        <h5 className="text-center mb-3">Users by State</h5>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={usersByStateData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    dataKey="value"
                                    nameKey="name"
                                    label={({ name, value }) => `${name} (${value})`}
                                >
                                    {usersByStateData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend layout="vertical" align="right" verticalAlign="middle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Users by Type */}
                <div className="col-md-6 mb-4">
                    <div className="bg-white p-3 rounded shadow-sm border">
                        <h5 className="text-center mb-3">Users by Type</h5>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={usersByTypeData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    dataKey="value"
                                    nameKey="name"
                                    label={({ name, value }) => `${name} (${value})`}
                                    innerRadius={60}
                                    paddingAngle={5}
                                >
                                    {usersByTypeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend layout="vertical" align="right" verticalAlign="middle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDrilldown;