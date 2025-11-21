import AgentClaims from '@components/agents/adminclaims'; // This path should be correct
import DashboardLayout from '@components/layoutunderwriter';

const AdminDashboardPage = () => {
    return (
        <DashboardLayout>
            {/* AgentClaims is now responsible for getting data and passing it to ClaimsTable */}
            <AgentClaims />
        </DashboardLayout>
    );
};

export default AdminDashboardPage;