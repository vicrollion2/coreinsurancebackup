import { useRouter } from 'next/router';
import PolicyDocumentViewer from '@components/policies/PolicyDocumentViewer'; // Adjust the import path
import { useEffect } from 'react';

const NewPolicyDetailsPage = () => {
    const router = useRouter();
    const { id } = router.query;

    useEffect(() => {
        console.log("Router Query in NewPolicyDetailsPage:", router.query);
        console.log("Policy ID from router.query:", id);
    }, [router.query, id]);

    if (!id) {
        return <div>Loading... (waiting for policy ID)</div>;
    }

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">
                <span className="text-muted fw-light">Policy /</span> Details
            </h4>
            <div className="row">
                {/* Policy Document Section (Left) */}
                <div className="col-md-8">
                    <PolicyDocumentViewer policyId={id} />
                </div>

                {/* Action Buttons Section (Right) */}
                <div className="col-md-4">
                    <div className="card mb-4">
                        <h5 className="card-header">Actions</h5>
                        <div className="card-body">
                            <div className="d-grid gap-2">
                                <button className="btn btn-primary" onClick={() => alert('Print Policy Certificate')}>
                                    Print Policy Certificate
                                </button>
                                <button className="btn btn-outline-primary" onClick={() => alert('Generate Policy Documents')}>
                                    Generate Policy Documents
                                </button>
                                {/* Add more buttons as needed */}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewPolicyDetailsPage;