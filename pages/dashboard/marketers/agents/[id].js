// pages/agents/[id]/dashboard.js
import AgentDashboard from '@components/agents/agentdetails'; // Adjust the path
import DashboardAgent from '@components/layoutagents';

const AgentDashboardPage = () => {
    return (
        <DashboardAgent>
            <AgentDashboard />
        </DashboardAgent>
    );
};

export default AgentDashboardPage;