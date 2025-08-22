import React, { useState, useMemo } from 'react';
import { formatAmount } from '@components/formatAmount';
import Link from 'next/link';

// PoliciesTable component now accepts 'columns' as a prop
const ClaimsTable = ({ policies, columns }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

    // Filter policies based on the search term
    const filteredPolicies = useMemo(() => {
        if (!searchTerm) {
            return policies;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return policies.filter(policy => {
            // Check if any of the string-based accessors match the search term
            const matchesAccessor = columns.some(column => {
                if (column.accessor && typeof policy[column.accessor] === 'string') {
                    return policy[column.accessor].toLowerCase().includes(lowerCaseSearchTerm);
                }
                // Special handling for nested properties or formatted values if needed for search
                if (column.accessor === 'customer_name' && policy.user) {
                    const customerName = `${policy.user.firstname} ${policy.user.lastname}`.toLowerCase();
                    return customerName.includes(lowerCaseSearchTerm);
                }
                if (column.accessor === 'product_name' && policy.product) {
                    return policy.product.name.toLowerCase().includes(lowerCaseSearchTerm);
                }
                // Add more specific search logic for other complex fields if necessary
                return false;
            });

            // Add back your specific date/amount formatting for search if they were crucial
            const matchesFormatted = (
                (new Date(policy.start_date).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm)) ||
                (new Date(policy.end_date).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm)) ||
                (formatAmount(policy.premium).toLowerCase().includes(lowerCaseSearchTerm))
            );

            return matchesAccessor || matchesFormatted;
        });
    }, [policies, searchTerm, columns]); // Added 'columns' to dependencies for the search logic

    // Pagination Logic
    const totalPages = Math.ceil(filteredPolicies.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredPolicies.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
        }
    };

    const goToPrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    // If search term changes, reset to first page
    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, itemsPerPage]); // Also reset if items per page changes

    if (!policies || policies.length === 0) {
        return <p className="text-center text-muted p-4">No policies found for this customer.</p>;
    }

    // This part is for the "View" button in the old structure, keeping it for now
    // If your "View" button is replaced by "Initiate Claim", this `modulePath` might become redundant
    // The `Link` in AgentDashboard now handles the "Initiate Claim" button
    const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
    const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');


    return (
        <>
            <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
                <input
                    type="text"
                    className="form-control me-md-2"
                    placeholder="Search policies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ maxWidth: '300px' }}
                />
                <div className="d-flex align-items-center">
                    <label htmlFor="itemsPerPageSelect" className="form-label mb-0 me-2">Show:</label>
                    <select
                        id="itemsPerPageSelect"
                        className="form-select w-auto"
                        value={itemsPerPage}
                        onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={filteredPolicies.length}>All</option>
                    </select>
                </div>
            </div>

            <div className="table-responsive text-nowrap">
                {filteredPolicies.length === 0 && searchTerm !== '' ? (
                    <p className="text-center text-muted p-4">No policies match your search term.</p>
                ) : currentItems.length === 0 && searchTerm === '' ? (
                    <p className="text-center text-muted p-4">No policies found for this customer.</p>
                ) : (
                    <table className="table card-table">
                        <thead>
                            <tr>
                                {/* Dynamically render headers from the 'columns' prop */}
                                {columns.map((column, index) => (
                                    <th key={index}>{column.Header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            {currentItems.map((policy, rowIndex) => (
                                <tr key={policy.id || policy.policy_no || rowIndex}> {/* Using policy.id as a more robust key */}
                                    {/* Dynamically render cells based on 'columns' prop */}
                                    {columns.map((column, colIndex) => (
                                        <td key={`${policy.id || policy.policy_no}-${colIndex}`}>
                                            {column.Cell ? (
                                                // If a custom Cell renderer is provided, call it
                                                // Pass the row data in a format the Cell function expects
                                                <column.Cell row={{ original: policy }} />
                                            ) : (
                                                // Otherwise, render the value based on the accessor
                                                // Handle potential undefined accessors or complex data formatting here
                                                column.accessor === 'customer_name' && policy.user ?
                                                    `${policy.user.firstname || ''} ${policy.user.lastname || ''}` :
                                                column.accessor === 'product_name' && policy.product ?
                                                    policy.product.name :
                                                column.accessor === 'premium' ?
                                                    formatAmount(policy.premium) :
                                                column.accessor === 'start_date' || column.accessor === 'end_date' ?
                                                    policy[column.accessor] ? new Date(policy[column.accessor]).toLocaleDateString() : 'N/A' :
                                                column.accessor === 'status' ? (
                                                    <span className={`badge ${
                                                        policy.status === 'active' ? 'bg-label-success' :
                                                        policy.status === 'expiring' ? 'bg-label-warning' :
                                                        policy.status === 'expired' ? 'bg-label-danger' :
                                                        'bg-label-secondary'
                                                    } me-1`}>
                                                        {policy.status ? policy.status.charAt(0).toUpperCase() + policy.status.slice(1) : 'N/A'}
                                                    </span>
                                                ) :
                                                // Default rendering for simple accessors
                                                policy[column.accessor] || 'N/A'
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {totalPages > 1 && ( // Only show pagination if there's more than one page
                <nav className="d-flex justify-content-end mt-3" aria-label="Table navigation">
                    <ul className="pagination">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={goToPrevPage} aria-label="Previous">
                                <span aria-hidden="true">&laquo;</span>
                            </button>
                        </li>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNumber => (
                            <li key={pageNumber} className={`page-item ${pageNumber === currentPage ? 'active' : ''}`}>
                                <button className="page-link" onClick={() => paginate(pageNumber)}>
                                    {pageNumber}
                                </button>
                            </li>
                        ))}
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={goToNextPage} aria-label="Next">
                                <span aria-hidden="true">&raquo;</span>
                            </button>
                        </li>
                    </ul>
                </nav>
            )}
        </>
    );
};

export default ClaimsTable;