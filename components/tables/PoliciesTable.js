import React, { useState, useMemo } from 'react';
import { formatAmount } from '@components/formatAmount';
import Link from 'next/link';

const PoliciesTable = ({ policies }) => {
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
            return (
                (policy.policy_no?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (policy.grandparent_product_name?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (policy.product_name?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (policy.cover_name?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (policy.status?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (new Date(policy.start_date).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm)) ||
                (new Date(policy.end_date).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm)) ||
                (formatAmount(policy.premium).toLowerCase().includes(lowerCaseSearchTerm))
            );
        });
    }, [policies, searchTerm]);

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

    const pathParts = window.location.pathname.split('/').filter(part => part !== '');
    const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

    return (
        <>
            <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
                <input
                    type="text"
                    className="form-control me-md-2" // Added margin-right for spacing
                    placeholder="Search policies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ maxWidth: '300px' }} // Limit search input width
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
                        <option value={filteredPolicies.length}>All</option> {/* Option to show all */}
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
                                <th>Policy No.</th>
                                <th>Product</th>
                                <th>Cover</th>
                                <th>Premium</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            {currentItems.map((policy) => (
      

    
                                <tr key={policy.policy_purchase_id || policy.policy_no}>
                                    <td>
                                        <span className="fw-medium">{policy.policy_no || 'N/A'}</span>
                                    </td>
                                    <td>{policy.grandparent_product_name || policy.product_name || 'N/A'}</td>
                                    <td>{policy.cover_name || 'N/A'}</td>
                                    <td>{formatAmount(policy.premium)}</td>
                                    <td>{new Date(policy.start_date).toLocaleDateString()}</td>
                                    <td>{new Date(policy.end_date).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`badge ${
                                            policy.status === 'active' ? 'bg-label-success' :
                                            policy.status === 'expiring' ? 'bg-label-warning' :
                                            policy.status === 'expired' ? 'bg-label-danger' :
                                            'bg-label-secondary'
                                        } me-1`}>
                                            {policy.status ? policy.status.charAt(0).toUpperCase() + policy.status.slice(1) : 'N/A'}
                                        </span>
                                    </td>
                                    <td>
                                    <Link href={`${modulePath}/policies/newpolicydetails/${policy.policy_purchase_id}`} className="btn btn-sm btn-outline-primary" passHref>
                                      
                                            View
                                        </Link>
                                    </td>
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

export default PoliciesTable;