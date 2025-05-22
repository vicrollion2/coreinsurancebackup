import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router'; // ✅ Correct import
import PolicyDetailsPage from '@components/policies/policy_details_page';
import DashboardLayout from "@components/layout";

const PolicyDetails = () => {
    const router = useRouter();
    const [policyNo, setPolicyNo] = useState(null); // JavaScript does not support <string | null>


    useEffect(() => {
        if (router.isReady) {
            setPolicyNo(router.query.policyNo);

        }
    }, [router.isReady, router.query]);


    return (
        <DashboardLayout>
            <PolicyDetailsPage policyNo={policyNo} />
        </DashboardLayout>
    );
};

export default PolicyDetails;
