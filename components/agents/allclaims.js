// components/agents/claims.js
import React, { useState, useEffect } from 'react';
// We no longer need useRouter if the backend fetches claims based on the token
// import { useRouter } from 'next/router';
import ClaimsTable from '@components/tables/allclaimstable'; // Ensure this path is correct
import { API_BASE_URL } from '@utils/api'; // Ensure this path is correct for your API base URL

const MyClaims = () => { // Renamed component to reflect it's for the logged-in user
    // const router = useRouter(); // No longer needed
    // const { id: agentId } = router.query; // No longer needed
    const [myClaims, setMyClaims] = useState([]); // Renamed state to myClaims for clarity
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMyClaims = async () => {
            // No need for `if (!agentId)` check here as we're not using it

            // --- Authentication Token Check ---
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication token not found. Please log in.');
                setLoading(false);
                // Optionally, redirect to login page: router.push('/login');
                return;
            }

            try {
                setLoading(true);
                setError(null);

                // API endpoint for fetching claims for the authenticated user
                // Based on your backend's index method, it expects no ID in the URL,
                // and authenticates via the token.
                const response = await fetch(`${API_BASE_URL}/claims`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (response.status === 401) {
                    setError('Unauthorized: Please log in again.');
                    // Optionally, redirect to login page if token is invalid or expired
                    // router.push('/login');
                    return;
                }

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `Failed to fetch claims: ${response.status} ${response.statusText}`);
                }

                const data = await response.json();
                setMyClaims(data.data || data); // Laravel's paginate wraps data in a 'data' key, handle both cases
            } catch (err) {
                console.error("Error fetching my claims:", err);
                setError(err.message || "An unexpected error occurred while loading claims.");
            } finally {
                setLoading(false);
            }
        };

        fetchMyClaims();
    }, []); // Empty dependency array because it doesn't depend on an external ID

    if (loading) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <p className="text-center p-4">Loading your claims...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">
                My Claims {/* Updated heading as it's for the logged-in user */}
            </h4>

            <div className="row">
                <div className="col-12">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">My Submitted Claims Overview</h5> {/* Updated card title */}
                        </div>
                        <div className="card-body">
                            {myClaims.length > 0 ? (
                                <ClaimsTable claims={myClaims} />
                            ) : (
                                <p className="text-muted text-center p-4">You have not submitted any claims yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyClaims; // Export the renamed component