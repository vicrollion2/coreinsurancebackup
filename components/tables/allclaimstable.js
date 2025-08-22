import React, { useState, useMemo, useEffect } from 'react';
import { formatAmount } from '@components/formatAmount'; // Ensure this utility is correct
import Link from 'next/link';

// ClaimsTable component designed to display searchable and paginated claim data.
// It now consistently uses 'claims' as the prop name and internal data variable.
const ClaimsTable = ({ claims }) => { // Correct: Receives 'claims' prop
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

    // Memoize the filtering logic
    const filteredClaims = useMemo(() => {
        if (!searchTerm) {
            return claims;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return claims.filter(claim => {
            // Safely access nested properties for search
            const formData = claim.form_data || {};
            const policyPurchase = claim.policy_purchase || {};

            // Determine values for search
            // >>> CHANGED: Prioritize claim.claim_no for search
            const claimNumberForSearch = claim.claim_no || String(claim.id); 
            const policyNoForSearch = claim.policy_no || policyPurchase.policy_no || '';
            const claimTypeForSearch = claim.claim_type || '';
            const statusForSearch = claim.status || '';
            const dateOfLossForSearch = formData.accidentDate || ''; // From form_data
            
            let claimAmountForSearch = '';
            if (claim.claim_amount !== null && claim.claim_amount !== undefined) {
                claimAmountForSearch = String(claim.claim_amount);
            } else if (formData.estimatedCostOfRepairs !== null && formData.estimatedCostOfRepairs !== undefined) {
                claimAmountForSearch = String(formData.estimatedCostOfRepairs);
            }

            // Adjust these fields to match your claims data structure for searching
            return (
                claimNumberForSearch.toLowerCase().includes(lowerCaseSearchTerm) ||
                policyNoForSearch.toLowerCase().includes(lowerCaseSearchTerm) ||
                claimTypeForSearch.toLowerCase().includes(lowerCaseSearchTerm) ||
                statusForSearch.toLowerCase().includes(lowerCaseSearchTerm) ||
                dateOfLossForSearch.toLowerCase().includes(lowerCaseSearchTerm) ||
                claimAmountForSearch.toLowerCase().includes(lowerCaseSearchTerm)
            );
        });
    }, [claims, searchTerm]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredClaims.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredClaims.slice(indexOfFirstItem, indexOfLastItem);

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

    // If search term or items per page changes, reset to the first page
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, itemsPerPage]);

    // Display message if no claims are provided to the component initially
    if (!claims || claims.length === 0) {
        return <p className="text-center text-muted p-4">No claims found for this customer.</p>;
    }

    // Determine the base path for claim details links dynamically
    const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
    const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 && pathParts[1] !== 'claims'
        ? `/${pathParts[0]}/${pathParts[1]}`
        : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');


    return (
        <>
            {/* Search and Items per Page controls */}
            <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
                <input
                    type="text"
                    className="form-control me-md-2"
                    placeholder="Search claims..."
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
                        <option value={filteredClaims.length}>All</option>
                    </select>
                </div>
            </div>

            {/* Table Display Area */}
            <div className="table-responsive text-nowrap">
                {/* Conditional rendering for empty states */}
                {filteredClaims.length === 0 && searchTerm !== '' ? (
                    <p className="text-center text-muted p-4">No claims match your search term.</p>
                ) : currentItems.length === 0 && searchTerm === '' ? (
                    <p className="text-center text-muted p-4">No claims found for this customer.</p>
                ) : (
                    <table className="table card-table">
                        <thead>
                            <tr>
                                <th>Claim No.</th>
                                <th>Policy No.</th>
                                <th>Claim Type</th>
                                <th>Date of Loss</th>
                                <th>Claim Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            {currentItems.map((claim) => {
                                // Safely access nested properties
                                const formData = claim.form_data || {};
                                const policyPurchase = claim.policy_purchase || {};

                                // --- Determine Display Claim Number ---
                                // >>> CHANGED: Now directly uses claim.claim_no
                                const displayClaimNumber = claim.claim_no || `CLAIM-${claim.id}`;

                                // --- Determine Display Policy No. ---
                                const displayPolicyNo = claim.policy_no || policyPurchase.policy_no || 'N/A';

                                // --- Determine Display Date of Loss ---
                                const dateOfLossRaw = formData.accidentDate;
                                let displayDateOfLoss = 'N/A';
                                if (dateOfLossRaw) {
                                  try {
                                    displayDateOfLoss = new Date(dateOfLossRaw).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric',
                                    });
                                  } catch (e) {
                                    console.error("Error formatting dateOfLoss for table:", e);
                                    displayDateOfLoss = dateOfLossRaw; // Fallback to raw date
                                  }
                                }

                                // --- Determine Display Claim Amount ---
                                let displayClaimAmount = 'N/A';
                                if (claim.claim_amount !== null && claim.claim_amount !== undefined) {
                                    // Use formatAmount utility if it expects a number or string number
                                    displayClaimAmount = formatAmount(parseFloat(claim.claim_amount));
                                } else {
                                    const estimatedCost = parseFloat(formData.estimatedCostOfRepairs);
                                    if (!isNaN(estimatedCost) && estimatedCost > 0) {
                                        // Use formatAmount utility
                                        displayClaimAmount = formatAmount(estimatedCost);
                                    }
                                }
                                
                                // --- Use claim.id for the unique key, it's always reliable ---
                                return (
                                    <tr key={claim.id}>
                                        <td>
                                            <span className="fw-medium">{displayClaimNumber}</span>
                                        </td>
                                        <td>{displayPolicyNo}</td>
                                        <td>{claim.claim_type ? claim.claim_type.toUpperCase() : 'N/A'}</td>
                                        <td>{displayDateOfLoss}</td>
                                        <td>{displayClaimAmount}</td>
                                        <td>
                                            <span className={`badge ${
                                                claim.status === 'approved' ? 'bg-label-success' :
                                                claim.status === 'pending' ? 'bg-label-warning' :
                                                claim.status === 'rejected' ? 'bg-label-danger' :
                                                'bg-label-secondary'
                                            } me-1`}>
                                                {claim.status ? claim.status.charAt(0).toUpperCase() + claim.status.slice(1) : 'N/A'}
                                            </span>
                                        </td>
                                        <td>
                                            {/* Link to individual claim details page */}
                                            <Link href={`${modulePath}/claims/details/${claim.id}`} className="btn btn-sm btn-outline-primary" passHref>
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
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