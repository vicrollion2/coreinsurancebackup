// pages/dashboard/agents/claims/[id].js

import React from 'react';
import { useRouter } from 'next/router';
import ClaimDetails from '@components/agents/adminclaimsdetails'; // Adjust path based on where you saved it
import DashboardLayout from '@components/layoutunderwriter';

const ClaimDetailsPage = () => {
    const router = useRouter();
    const { id } = router.query; // Get the ID from the URL

    // You can add a layout component here if you have one
    return (
        // Example: If you have a DashboardLayout component
        <DashboardLayout>
         <ClaimDetails claimId={id} />
         </DashboardLayout>
        // Otherwise, just render the component directly
        //<ClaimDetails claimId={id} />
    );
};

export default ClaimDetailsPage;