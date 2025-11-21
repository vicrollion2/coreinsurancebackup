// pages/customers/[customerId].jsx
import { useRouter } from 'next/router';
import DashboardAgent from '@components/layoutagents';
import CustomerIdPassedPoliciesOverview from '@components/customers/customersdetails'; // Adjust path

const CustomerDetailsPage = () => {
    const router = useRouter();
    const { customerId } = router.query; // Get customerId from the URL

    // Ensure customerId is available before rendering the component
    if (!customerId) {
        return (
            <DashboardAgent>
                <div className="container-xxl flex-grow-1 container-p-y">
                    <p>Loading customer ID...</p>
                </div>
            </DashboardAgent>
        );
    }

    return (
        <DashboardAgent>
            <CustomerIdPassedPoliciesOverview customerId={customerId} />
        </DashboardAgent>
    );
};

export default CustomerDetailsPage;