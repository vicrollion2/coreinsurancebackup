// src/components/policies/UnderwritingPoliciesTable.jsx
import Link from 'next/link'; // Make sure Link is imported
import { formatAmount } from '@components/formatAmount'; // Make sure this path is correct

// This component displays the detailed list of policies for the underwriter.
const UnderwritingPoliciesTable = ({ policiesData, formatAmount }) => {
    return (
        <div className="card h-100">
            <h5 className="card-header">Policy Queue</h5> {/* Changed title to be more general */}
            <div className="table-responsive text-nowrap">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Policy ID</th>
                            <th>Customer</th>
                            <th>Product</th>
                            <th>Policy Type</th> {/* NEW: Column to differentiate policy types */}
                            <th>Cover Details</th> {/* Consolidated for better readability */}
                        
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
                                    <td>
                                        {policy.product} <br />
                                        <small className="text-muted">{policy.type}</small> {/* e.g., Motor Insurance */}
                                    </td>
                                    <td>
                                        {/* Badge to clearly indicate policy type */}
                                        <span className={`badge me-1 ${
                                            policy.type_of_policy === 'underwriting' ? 'bg-label-primary' : 'bg-label-info'
                                        }`}>
                                            {policy.type_of_policy === 'underwriting' ? 'Underwriting' : 'Extended'}
                                        </span>
                                    </td>
                                    <td>
                                        {/* Common Cover Details for all policy types */}
                                        {policy.cover ? (
                                            <>
                                                <strong>Name:</strong> {policy.cover.name || 'N/A'} <br />
                                                <strong>Price:</strong> {formatAmount(policy.cover.price_from_cover || 0)} <br />
                                                <strong>Premium:</strong> {formatAmount(policy.cover.premium_from_cover || 0)}
                                            </>
                                        ) : (
                                            'N/A'
                                        )}

                                        {/* Extended Policy Specific Details (only if type_of_policy is 'extended') */}
                                        {policy.type_of_policy === 'extended' && (
                                            <>
                                                {policy.extended_pricing_details && (
                                                    <>
                                                        <br />
                                                        <strong>Extended Price:</strong> {formatAmount(policy.extended_pricing_details)}
                                                    </>
                                                )}
                                                {policy.cover?.extended_cover_details && (
                                                    <>
                                                        <br />
                                                        <strong>Extended Cover:</strong> {policy.cover.extended_cover_details}
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </td>
                                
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
                                        {/* Conditional Link based on policy type */}
                                        <Link 
                                            href={policy.type_of_policy === 'extended' ? 
                                                `underwriters/underwriting/extended/${policy.id}` : 
                                                `underwriters/underwriting/policies/${policy.id}`
                                            } 
                                            className="btn btn-sm btn-outline-primary"
                                        >
                                            View
                                        </Link>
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

export default UnderwritingPoliciesTable;