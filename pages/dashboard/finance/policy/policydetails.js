import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router'; // ✅ Correct import
import PolicyDetailsPage from '@components/policies/policy_details_page';
import DashboardFinance from '@components/layoutfinance';

const PolicyDetails = () => {
    const router = useRouter();
    const [policyNo, setPolicyNo] = useState(null); // JavaScript does not support <string | null>


    useEffect(() => {
        if (router.isReady) {
            setPolicyNo(router.query.policyNo);

        }
    }, [router.isReady, router.query]);


    return (
        <DashboardFinance>
            <PolicyDetailsPage policyNo={policyNo} />
        </DashboardFinance>
    );
};

export default PolicyDetails;
