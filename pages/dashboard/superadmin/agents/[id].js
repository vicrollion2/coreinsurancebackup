// pages/agents/[id]/dashboard.js
import AgentDashboard from '@components/agents/agentdetails'; // Adjust the path
import DashboardLayout from '@components/layout'; // Assuming you have a layout component

const AgentDashboardPage = () => {
    return (
        <DashboardLayout>
            <AgentDashboard />
        </DashboardLayout>
    );
};

export default AgentDashboardPage;