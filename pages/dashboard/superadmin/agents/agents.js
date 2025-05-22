import DashboardLayout from '@components/layout'; // Adjust the path if necessary
import Dashboard from '@components/agents/allagents';
import Link from 'next/link';

const AllAgents = () => {


    return (
        <DashboardLayout>

<Dashboard/>

</DashboardLayout>

);
};

export default AllAgents;