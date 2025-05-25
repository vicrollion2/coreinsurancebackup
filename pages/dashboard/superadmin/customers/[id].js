// pages/customers/[customerId].jsx
import { useRouter } from 'next/router';
import DashboardLayout from '@components/layout'; // Assuming you have a general dashboard layout
import CustomerIdPassedPoliciesOverview from '@components/customers/customersdetails'; // Adjust path

const CustomerDetailsPage = () => {
    const router = useRouter();
    const { customerId } = router.query; // Get customerId from the URL

    // Ensure customerId is available before rendering the component
    if (!customerId) {
        return (
            <DashboardLayout>
                <div className="container-xxl flex-grow-1 container-p-y">
                    <p>Loading customer ID...</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <CustomerIdPassedPoliciesOverview customerId={customerId} />
        </DashboardLayout>
    );
};

export default CustomerDetailsPage;