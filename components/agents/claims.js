import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

// Only essential imports for policies and API
import { API_BASE_URL } from '@utils/api';
import ClaimsTable from '@components/tables/ClaimsTable'; // This component will need modification
import { formatAmount } from '@components/formatAmount'; // Still useful for premium display if needed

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

    // Filter policies to only include active ones for display
    const activePolicies = useMemo(() => {
        return (agentData?.policies || []).filter(policy => policy.status?.toLowerCase() === 'active');
    }, [agentData?.policies]);

    const policyTableData = useMemo(() => {
        return activePolicies.map(policy => ({
            ...policy,
            customer_name: `${policy.user?.firstname} ${policy.user?.lastname}`,
            product_name: policy.product?.name,
            policy_purchase_id: policy.id,
        }));
    }, [activePolicies]);

    const policyTableColumns = useMemo(() => [
        { Header: 'Policy No', accessor: 'policy_no' },
        { Header: 'Customer', accessor: 'customer_name' },
        { Header: 'Product', accessor: 'product_name' },
        { Header: 'Start Date', accessor: 'start_date' },
        { Header: 'End Date', accessor: 'end_date' },
        { Header: 'Status', accessor: 'status' },
        {
            Header: 'Actions',
            accessor: 'actions',
            Cell: ({ row }) => {
                const policy = row.original;
                // Construct the dynamic route path
                const insuranceTypeParam = policy.product?.insurance_type?.toLowerCase() || 'motor'; // Default to 'general' if type is missing
                const claimUrl = `/dashboard/agents/claims/create-claim/${insuranceTypeParam}?policyId=${policy.id}`;
                
                return (
                    <Link href={claimUrl} passHref>
                        <button className="btn btn-sm btn-primary">Initiate Claim</button>
                    </Link>
                );
            },
        },
    ], []);

    if (loading) {
        return <div className="container-xxl flex-grow-1 container-p-y">Loading active policies...</div>;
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

    const agent = agentData?.agent || {}; // Still useful for the title

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">
                Active Policies for {agent.firstname || 'N/A'} {agent.lastname || 'N/A'}
            </h4>

            <div className="row g-6 mb-6">
                {/* Policies Sold Table (Now only Active Policies) */}
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Active Policies</h5>
                        </div>
                        <div className="card-body">
                            {policyTableData.length > 0 ? (
                                <ClaimsTable policies={policyTableData} columns={policyTableColumns} />
                            ) : (
                                <p className="text-muted">No active policies found for this agent.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgentDashboard;