// src/components/policies/UnderwritingPoliciesTable.jsx
import Link from 'next/link'; // Make sure Link is imported if used
import { formatAmount } from '@components/formatAmount'; // Make sure this path is correct



// This component displays the detailed list of policies for the underwriter.
const UnderwritingPoliciesTable = ({ policiesData, formatAmount }) => {
    return (
        <div className="card h-100">
            <h5 className="card-header">Underwriting Queue</h5>
            <div className="table-responsive text-nowrap">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Policy ID</th>
                            <th>Customer</th>
                            <th>Product</th>
                            <th>Type</th>
                            <th>Cover</th>
                            <th>Premium</th>
                            <th>Invoice Status</th>
                            <th>Policy Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                        {policiesData && policiesData.length > 0 ? (
                            policiesData.map((policy) => (
                                <tr key={policy.id}>
                                    <td><strong>{policy.id}</strong></td>
                                    <td>{policy.customer}</td>
                                    <td>{policy.product}</td> {/* e.g., Commercial */}
                                    <td>{policy.type}</td>     {/* e.g., Motor Insurance */}
                                    <td>{policy.cover?.name || 'N/A'}</td>
                                    <td>{formatAmount(policy.amount)}</td>
                                    <td>
                                        <span className={`badge me-1 ${
                                            policy.invoice?.status === 'N/A' ? 'bg-label-secondary' :
                                            policy.invoice?.status === 'Paid' ? 'bg-label-success' :
                                            'bg-label-warning'
                                        }`}>
                                            {policy.invoice?.status || 'N/A'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge me-1 ${
                                            policy.status === 'pending' ? 'bg-label-warning' :
                                            policy.status === 'approved' ? 'bg-label-success' :
                                            'bg-label-danger'
                                        }`}>
                                            {policy.status}
                                        </span>
                                    </td>
                                    <td>{policy.date}</td>
                                    <td>
                                        {/* Assuming an internal page for policy details */}
                                        <Link href={`/underwriter/policies/${policy.id}`} className="btn btn-sm btn-outline-primary">View</Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="10" className="text-center">No policies found for this period.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UnderwritingPoliciesTable; // <--- THIS IS CRUCIAL