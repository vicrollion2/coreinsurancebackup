// pages/agents/[id]/dashboard.js
import AgentClaims from '@components/agents/allclaims'; // This path should be correct
import DashboardAgent from '@components/layoutagents';

const AgentDashboardPage = () => {
    return (
        <DashboardAgent>
            {/* AgentClaims is now responsible for getting data and passing it to ClaimsTable */}
            <AgentClaims />
        </DashboardAgent>
    );
};

export default AgentDashboardPage;