import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';
import { useRouter } from 'next/router';
import FinanceClaimsTable from '@components/finance/FinanceClaimsTable';
import DashboardFinance from "@components/layoutfinance"

const FinancePaidClaims = () => {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const router = useRouter();
    const { claimId } = router.query;

    useEffect(() => {
        const fetchClaims = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${API_BASE_URL}/finance/paid-claims`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setClaims(response.data.data);
            } catch (err) {
                setError(err.response?.data?.message || err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchClaims();
    }, []);

    return (
        <div className="container-xxl flex-grow-1 container-p-y">
            <h4 className="py-3 mb-4">Paid Claims</h4>
            
            {loading ? (
                <div className="text-center p-4">Loading claims...</div>
            ) : error ? (
                <div className="alert alert-danger">{error}</div>
            ) : claims.length === 0 ? (
                <div className="alert alert-info">No paid claims</div>
            ) : (
                <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Paid Claims</h5>
                        <span className="badge bg-primary">{claims.length} claims</span>
                    </div>
                    <div className="card-body">
                        <FinanceClaimsTable claims={claims} showPendingInvoices={true} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancePaidClaims;