import React, { useState, useMemo } from 'react';
import { formatAmount } from '@components/formatAmount';

const CommissionsTable = ({ commissions }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const filteredCommissions = useMemo(() => {
        if (!searchTerm) {
            return commissions;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return commissions.filter(commission => {
            return (
                (commission.policy_purchase_id?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (formatAmount(commission.commission_amount).toLowerCase().includes(lowerCaseSearchTerm)) ||
                (commission.status?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (commission.commission_rate?.toString().includes(lowerCaseSearchTerm)) ||
                (commission.paid_at && new Date(commission.paid_at).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm)) ||
                (new Date(commission.created_at).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm))
            );
        });
    }, [commissions, searchTerm]);

    const totalPages = Math.ceil(filteredCommissions.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredCommissions.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const goToNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
    const goToPrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, itemsPerPage]);

    if (!commissions || commissions.length === 0) {
        return <p className="text-center text-muted p-4">No commissions earned yet.</p>;
    }

    return (
        <>
            <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
                <input
                    type="text"
                    className="form-control me-md-2"
                    placeholder="Search commissions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ maxWidth: '300px' }}
                />
                <div className="d-flex align-items-center">
                    <label htmlFor="commissionsPerPageSelect" className="form-label mb-0 me-2">Show:</label>
                    <select
                        id="commissionsPerPageSelect"
                        className="form-select w-auto"
                        value={itemsPerPage}
                        onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={filteredCommissions.length}>All</option>
                    </select>
                </div>
            </div>

            <div className="table-responsive text-nowrap">
                {filteredCommissions.length === 0 && searchTerm !== '' ? (
                    <p className="text-center text-muted p-4">No commissions match your search term.</p>
                ) : currentItems.length === 0 && searchTerm === '' ? (
                    <p className="text-center text-muted p-4">No commissions earned yet.</p>
                ) : (
                    <table className="table card-table">
                        <thead>
                            <tr>
                                <th>ID No.</th>
                                <th>Amount</th>
                                <th>Rate</th>
                                <th>Status</th>
                                <th>Paid At</th>
                                <th>Created At</th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            {currentItems.map((commission) => (
                                <tr key={commission.id}>
                                    <td><span className="fw-medium">{commission.policy_purchase_id || 'N/A'}</span></td>
                                    <td>{formatAmount(commission.commission_amount)}</td>
                                    <td>{commission.commission_rate ? `${commission.commission_rate}%` : 'N/A'}</td>
                                    <td>
                                        <span className={`badge ${
                                            commission.status === 'paid' ? 'bg-label-success' :
                                            commission.status === 'pending' ? 'bg-label-warning' :
                                            'bg-label-secondary'
                                        } me-1`}>
                                            {commission.status ? commission.status.charAt(0).toUpperCase() + commission.status.slice(1) : 'N/A'}
                                        </span>
                                    </td>
                                    <td>{commission.paid_at ? new Date(commission.paid_at).toLocaleDateString() : 'N/A'}</td>
                                    <td>{new Date(commission.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {totalPages > 1 && (
                <nav className="d-flex justify-content-end mt-3" aria-label="Commissions table navigation">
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

export default CommissionsTable;