// pages/agents/[id]/dashboard.js
import AgentClaims from '@components/agents/claims'; // Adjust the path
import DashboardAgent from '@components/layoutagents';

const AgentDashboardPage = () => {
    return (
        <DashboardAgent>
            <AgentClaims />
        </DashboardAgent>
    );
};

export default AgentDashboardPage;