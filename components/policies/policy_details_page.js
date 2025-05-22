import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "@utils/api";
import { useRouter } from 'next/navigation'; // Import useRouter

const PolicyDetailsPage = ({ policyNo }) => {
    const [policyData, setPolicyData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [token, setToken] = useState(null);
    const router = useRouter(); // Initialize router

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
    }, []);

    useEffect(() => {
        if (!policyNo || !token) {
            const errorMessage = !policyNo ? "Policy number is missing." : "Authentication token is missing.";
            setError(errorMessage);
            setLoading(false);
            return;
        }

        const fetchPolicyDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`${API_BASE_URL}/policies/${policyNo}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    const message = `HTTP error! status: ${response.status}`;
                    setError(message);
                    console.error(message);
                    setLoading(false);
                    return;
                }

                const data = await response.json();
                setPolicyData(data?.policy || null); // Handle null or undefined policy
            } catch (error) {
                console.error("Error fetching policy details:", error);
                setError("Failed to fetch policy details.");
            } finally {
                setLoading(false);
            }
        };

        if (policyNo) {
            fetchPolicyDetails();
        }
    }, [policyNo, token]);

    if (!policyNo) {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger">Policy number is missing.</div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="container mt-5">
                <p>Loading policy information...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger">Error: {error}</div>
            </div>
        );
    }

    if (!policyData) {
        return (
            <div className="container mt-5">
                <p>No policy data found.</p>
            </div>
        );
    }

    const renderPolicyDetails = () => (
        <div className="card mb-4">
            <div className="card-header bg-primary text-white">
                <h4 className="card-title h5 text-white">Policy Information</h4>
            </div>
            <div className="card-body">
                <p className="card-text small mb-4 mt-4" style={{ fontSize: '1.1rem' }}>General details about the policy.</p>
                <div className="row">
                    <div className="col-md-6">
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Policy Number:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.policy_no}</span></p>
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Status:</span>
                            <span className={`badge ${policyData.status === "active" ? "bg-success" :
                                policyData.status === "pending" ? "bg-warning" : "bg-danger"} ml-2`} style={{fontSize: '1rem'}}>
                                {policyData.status}
                            </span>
                        </p>
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Start Date:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.start_date}</span></p>
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Cover Price:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.cover_price}</span></p>
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Total Price:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.total_price}</span></p>
                    </div>
                    <div className="col-md-6">
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>NAICOM Number:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.naicom_no || "N/A"}</span></p>
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>End Date:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.end_date}</span></p>
                        <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Premium:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.premium}</span></p>
                         <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Is Renewal:</span>  <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.is_renewal ? "Yes" : "No"}</span></p>
                    </div>
                    <div className="col-12 mt-3 border-top pt-3">
                         <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Policy Details:</span></p>
                        {typeof policyData.policy_details === 'string' ? (
                            <p className="text-muted small" style={{fontSize: '1rem'}}>{policyData.policy_details || "N/A"}</p>
                        ) : (
                            Array.isArray(policyData.policy_details) && policyData.policy_details.length > 0 ? (
                                <ul className="list-unstyled">
                                    {policyData.policy_details.map((detail, index) => (
                                        <li key={index} className="mb-2 border-bottom pb-2">
                                            {Object.entries(detail).map(([key, value]) => (
                                                <p key={key} className="mb-1"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>{key}:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{value || "N/A"}</span></p>
                                            ))}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-muted small" style={{fontSize: '1rem'}}>N/A</p>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderProductInformation = () =>
        policyData.product && (
            <div className="card mb-4">
                <div className="card-header bg-primary text-white">
                    <h4 className="card-title h5 text-white">Product Information</h4>
                </div>
                <div className="card-body">
                 <p className="card-text small mb-4 mt-4" style={{ fontSize: '1.1rem' }}>Details about the product associated with this policy.</p>
                    <div className="row">
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Product ID:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.product.id}</span></p>
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Category:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.product.category_name || "N/A"}</span></p>
                             <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Insurance Product:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.product.grandparent_name || "N/A"}</span></p>
                        </div>
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Name:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.product.name}</span></p>
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Insurance Type:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.product.parent_name || "N/A"}</span></p>
                        </div>
                    </div>
                </div>
            </div>
        );

    const renderCoverInformation = () =>
        policyData.cover && (
            <div className="card mb-4">
                <div className="card-header bg-primary text-white">
                    <h4 className="card-title h5 text-white">Cover Information</h4>
                </div>
                <div className="card-body">
                 <p className="card-text small mb-4 mt-4" style={{ fontSize: '1.1rem' }}>Details about the coverage for this policy.</p>
                    <div className="row">
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Cover ID:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.cover.id}</span></p>
                        </div>
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Cover Name:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.cover.name || "N/A"}</span></p>
                        </div>
                    </div>
                </div>
            </div>
        );

    const renderUserInformation = () =>
        policyData.user && (
            <div className="card mb-4">
                <div className="card-header bg-primary text-white">
                    <h4 className="card-title h5 text-white">User Information</h4>
                </div>
                <div className="card-body">
                 <p className="card-text small mb-4 mt-4" style={{ fontSize: '1.1rem' }}>Details about the policy holder.</p>
                    <div className="row">
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>User ID:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.user.id}</span></p>
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Email:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.user.email}</span></p>
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>User Type:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.user.user_type || "N/A"}</span></p>
                        </div>
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Name:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.user.name}</span></p>
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Phone:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.user.phone || "N/A"}</span></p>
                        </div>
                    </div>
                </div>
            </div>
        );

    const renderAgentInformation = () =>
        policyData.agent && (
            <div className="card mb-4">
                <div className="card-header bg-primary text-white">
                    <h4 className="card-title h5 text-white">Agent Information</h4>
                </div>
                <div className="card-body">
                 <p className="card-text small mb-4 mt-4" style={{ fontSize: '1.1rem' }}>Details about the agent associated with this policy.</p>
                    <div className="row">
                        <div className="col-md-6">
                            <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Agent ID:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.agent.id}</span></p>
                             <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>First Name:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.agent.firstname}</span></p>
                        </div>
                        <div className="col-md-6">
                           <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Last Name:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{policyData.agent.lastname}</span></p>
                        </div>
                    </div>
                </div>
            </div>
        );

    const renderTransactionInformation = () =>
        policyData.transactions && policyData.transactions.length > 0 && (
            <div className="card">
                <div className="card-header bg-primary text-white">
                    <h4 className="card-title h5 text-white">Transaction Information</h4>
                </div>
                <div className="card-body">
                 <p className="card-text small mb-4 mt-4" style={{ fontSize: '1.1rem' }}>Details about the transactions for this policy.</p>
                    {policyData.transactions.map((transaction) => (
                        <div key={transaction.id} className="mb-3 border-bottom pb-3 last:border-bottom-0">
                            <div className="row">
                                <div className="col-md-6">
                                    <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Transaction ID:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{transaction.id}</span></p>
                                    <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Payment Status:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{transaction.payment_status || "N/A"}</span></p>
                                    <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Reference:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{transaction.reference || "N/A"}</span></p>
                                </div>
                                <div className="col-md-6">
                                     <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Amount:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{transaction.amount}</span></p>
                                    <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Method:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{transaction.method || "N/A"}</span></p>
                                    <p className="mb-2"><span className="font-weight-bold small" style={{fontSize: '1rem'}}>Transaction Reference:</span> <span className="text-muted small" style={{fontSize: '1rem'}}>{transaction.transaction_reference || "N/A"}</span></p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );

    return (
        <div className="container mt-5">
         <button type="button" className="btn btn-secondary mt-4 mb-4" onClick={() =>  router.back()}>Back</button>
            <h2 className="mb-4">Policy Details for: {policyNo}</h2>
            <div className="row">
                <div className="col-md-6">
                    {renderPolicyDetails()}
                    {renderUserInformation()}
                    {renderAgentInformation()}
                </div>
                <div className="col-md-6">
                    {renderProductInformation()}
                    {renderCoverInformation()}
                    {renderTransactionInformation()}
                </div>
            </div>
           
        </div>
    );
};

export default PolicyDetailsPage;
