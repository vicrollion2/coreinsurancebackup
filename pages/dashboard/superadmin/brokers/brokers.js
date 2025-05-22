import DashboardLayout from '@components/layout'; // Adjust the path if necessary
import Dashboard from '@components/brokers/allbrokers';
import Link from 'next/link';

const AllBrokers = () => {


    return (
        <DashboardLayout>

<Dashboard/>

</DashboardLayout>

);
};

export default AllBrokers;