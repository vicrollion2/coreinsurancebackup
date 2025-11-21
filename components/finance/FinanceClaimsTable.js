import React from 'react';
import Link from 'next/link';
import { formatAmount } from '@components/formatAmount';

const FinanceClaimsTable = ({ claims, compact = false }) => {
    if (compact) {
        return (
            <div className="table-responsive">
                <table className="table table-sm table-hover">
                    <thead>
                        <tr>
                            <th>Claim No</th>
                            <th>Client</th>
                            <th>Amount</th>
                            <th>Status</th>
                            {!compact && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {claims.map(claim => (
                            <tr key={claim.id}>
                                <td>{claim.claim_no}</td>
                                <td>{claim.user?.firstname} {claim.user?.lastname}</td>
                                <td>{formatAmount(claim.claim_amount)}</td>
                                <td>
                                    <span className={`badge ${
                                        claim.status === 'paid' ? 'bg-success' : 
                                        claim.status === 'voucher_sent' ? 'bg-success' : 'bg-warning'
                                    }`}>
                                        {claim.status.replace(/_/g, ' ')}
                                    </span>
                                </td>
                                {!compact && (
                                    <td>
                                        <Link href={`/dashboard/finance/claims/${claim.id}`} passHref>
                                            <button className="btn btn-sm btn-primary">View & Pay</button>
                                        </Link>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {compact && (
                    <Link href="/dashboard/finance/claims" passHref>
                        <button className="btn btn-sm btn-link mt-2">View All Claims</button>
                    </Link>
                )}
            </div>
        );
    }

    return (
        <div className="table-responsive">
            <table className="table table-hover">
                <thead>
                    <tr>
                        <th>Claim No</th>
                        <th>Policy No</th>
                        <th>Client</th>
                        <th>Claim Amount</th>
                        <th>Voucher Sent</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {claims.map(claim => (
                        <tr key={claim.id}>
                            <td>{claim.claim_no}</td>
                            <td>{claim.policy_purchase?.policy_no || 'N/A'}</td>
                            <td>{claim.user?.firstname} {claim.user?.lastname}</td>
                            <td>{formatAmount(claim.claim_amount)}</td>
                            <td>{claim.discharge_voucher_sent_at ? new Date(claim.discharge_voucher_sent_at).toLocaleDateString() : 'N/A'}</td>
                            <td>
                                <span className={`badge ${
                                    claim.status === 'paid' ? 'bg-success' : 
                                    claim.status === 'voucher_sent' ? 'bg-info' : 'bg-warning'
                                }`}>
                                    {claim.status.replace(/_/g, ' ')}
                                </span>
                            </td>
                            <td>
                                <Link href={`/dashboard/finance/claims/${claim.id}`} passHref>
                                    <button className="btn btn-sm btn-primary">View & Pay</button>
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default FinanceClaimsTable;