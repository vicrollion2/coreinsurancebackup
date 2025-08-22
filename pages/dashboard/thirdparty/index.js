import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layoutthirdparty';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { API_BASE_URL } from '@utils/api'; // Adjust path if necessary
import { format } from 'date-fns'; // For date formatting
// import { formatAmount } from '@components/formatAmount'; // Your utility for currency formatting, if needed

const AdjusterDashboard = () => {
    const router = useRouter();
    const [summary, setSummary] = useState(null);
    const [assignedClaims, setAssignedClaims] = useState([]);
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [loadingClaims, setLoadingClaims] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('role'); // Assuming you store user role here

        if (!token) {
            router.push('/auth/login'); // Redirect to login if no token
            return;
        }

        // Basic client-side role check for UI/UX. Server-side check is authoritative.
        if (userRole !== 'Loss Assessors' && userRole !== 'Loss Adjusters') {
            setError("You are not authorized to view this page. Please log in with an appropriate role.");
            setLoadingSummary(false);
            setLoadingClaims(false);
            // Optionally, redirect to a different dashboard or home
            // router.push('/dashboard');
            return;
        }

        const fetchDashboardData = async () => {
            setError(null);

            // Fetch Summary
            try {
                setLoadingSummary(true);
                const summaryResponse = await fetch(`${API_BASE_URL}/my-assigned-claims-summary`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!summaryResponse.ok) {
                    throw new Error(`Failed to fetch summary: ${summaryResponse.status} ${summaryResponse.statusText}`);
                }
                const summaryData = await summaryResponse.json();
                setSummary(summaryData);
            } catch (err) {
                console.error("Error fetching summary:", err);
                setError(err.message || "Could not load summary data.");
            } finally {
                setLoadingSummary(false);
            }

            // Fetch Detailed Claims
            try {
                setLoadingClaims(true);
                const claimsResponse = await fetch(`${API_BASE_URL}/my-assigned-claims`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (claimsResponse.status === 401) { router.push('/auth/login'); return; }
                if (claimsResponse.status === 403) { setError("You are not authorized to view these claims."); setLoadingClaims(false); return; }

                if (!claimsResponse.ok) {
                    const errorData = await claimsResponse.json();
                    throw new Error(errorData.message || `Failed to fetch assigned claims: ${claimsResponse.status} ${claimsResponse.statusText}`);
                }
                const claimsData = await claimsResponse.json();
                setAssignedClaims(claimsData); // No 'data' field because we removed pagination
            } catch (err) {
                console.error("Error fetching assigned claims:", err);
                setError(err.message || "Could not load your assigned claims.");
            } finally {
                setLoadingClaims(false);
            }
        };

        fetchDashboardData();
    }, [router]); // Re-run effect if router object changes (unlikely, but good practice)


    if (loadingSummary || loadingClaims) {
        return (
            <div className="container mt-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    if (error) {
        return <div className="container mt-5 alert alert-danger">{error}</div>;
    }

    // Determine the role for display purposes
    const userRoleDisplay = localStorage.getItem('user_role')?.replace('s', ''); // Removes 's' from 'Assessors'/'Adjusters' for display


    return (
        <DashboardLayout>
        <div className="container mt-5">
            <h2 className="mb-4">My {userRoleDisplay} Dashboard</h2>

            {/* Dashboard Summary Section */}
            {summary && (
                <div className="row mb-5">
                    <div className="col-md-3">
                        <div className="card text-white bg-primary mb-3">
                            <div className="card-header">Total Assigned Claims</div>
                            <div className="card-body">
                                <h5 className="card-title">{summary.total_assigned}</h5>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-white bg-warning mb-3">
                            <div className="card-header">Pending Claims</div>
                            <div className="card-body">
                                <h5 className="card-title">{summary.status_counts.pending}</h5>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-white bg-info mb-3">
                            <div className="card-header">In Progress Claims</div>
                            <div className="card-body">
                                <h5 className="card-title">{summary.status_counts.in_progress}</h5>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-white bg-success mb-3">
                            <div className="card-header">Completed Claims</div>
                            <div className="card-body">
                                <h5 className="card-title">{summary.status_counts.completed}</h5>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Assigned Claims List Section */}
            <h3 className="mb-4">{userRoleDisplay} Assignments Details</h3>

            {assignedClaims.length === 0 ? (
                <div className="alert alert-info" role="alert">
                    You currently have no claims assigned to you as a {userRoleDisplay}.
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Claim #</th>
                                <th>Client</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Assigned At</th>
                                <th>Assigned By</th> {/* Added who assigned it */}
                                <th>Notes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignedClaims.map((assignment) => (
                                <tr key={assignment.id}>
                                    <td>{assignment.claim?.claim_number || 'N/A'}</td>
                                    {/* CORRECTED: Client name comes from assignment.claim.user */}
                                    <td>{assignment.claim?.user?.firstname} {assignment.claim?.user?.lastname}</td>
                                    <td>{assignment.assignment_type}</td>
                                    <td>
                                        <span className={`badge bg-${
                                            assignment.status === 'pending' ? 'warning' :
                                            assignment.status === 'in_progress' ? 'info' :
                                            assignment.status === 'completed' ? 'success' : 'secondary'
                                        }`}>
                                            {assignment.status.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td>{assignment.assigned_at ? format(new Date(assignment.assigned_at), 'PPP') : 'N/A'}</td>
                                    {/* CORRECTED: Assigned By comes from assignment.assignedBy */}
                                    <td>
                                        {assignment.assignedBy ?
                                            `${assignment.assignedBy.firstname} ${assignment.assignedBy.lastname}` :
                                            'N/A'}
                                    </td>
                                    <td>{assignment.notes || 'No notes'}</td>
                                    <td>
                                        <Link href={`/dashboard/thirdparty/claims/${assignment.claim_id}`} className="btn btn-sm btn-info">
                                            View Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
        </DashboardLayout>
    );
};

export default AdjusterDashboard;