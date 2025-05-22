import DashboardFinance from '@components/layoutfinance'; 

import { useRouter } from 'next/router';

import AgentCommissionDetailsCard from '@components/agents/agentcommissioncard';

const AgentCommissionDetailsPage = () => {
    const router = useRouter();
    const { agent_id } = router.query;

    if (!agent_id) {
        return <div>Loading...</div>; // Or handle the case where agent_id is not yet available
    }

    return (
        <DashboardFinance> {/* Or your agent layout */}
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <AgentCommissionDetailsCard agentId={agent_id} />
                </div>
            </div>
        </DashboardFinance>
    );
};

export default AgentCommissionDetailsPage;