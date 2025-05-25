import React, { useState, useMemo } from 'react';
import { formatAmount } from '@components/formatAmount';

const TransactionsTable = ({ transactions }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

    // Filter transactions based on the search term
    const filteredTransactions = useMemo(() => {
        if (!searchTerm) {
            return transactions;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return transactions.filter(transaction => {
            return (
                (transaction.transaction_ref?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (transaction.payment_status?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (transaction.method?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (transaction.policy_no?.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (new Date(transaction.created_at).toLocaleDateString().toLowerCase().includes(lowerCaseSearchTerm)) ||
                (formatAmount(transaction.amount).toLowerCase().includes(lowerCaseSearchTerm))
            );
        });
    }, [transactions, searchTerm]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);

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

    if (!transactions || transactions.length === 0) {
        return <p className="text-center text-muted p-4">No transactions found for this customer.</p>;
    }

    return (
        <>
            <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
                <input
                    type="text"
                    className="form-control me-md-2"
                    placeholder="Search transactions..."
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
                        <option value={filteredTransactions.length}>All</option>
                    </select>
                </div>
            </div>

            <div className="table-responsive text-nowrap">
                {filteredTransactions.length === 0 && searchTerm !== '' ? (
                    <p className="text-center text-muted p-4">No transactions match your search term.</p>
                ) : currentItems.length === 0 && searchTerm === '' ? (
                    <p className="text-center text-muted p-4">No transactions found for this customer.</p>
                ) : (
                    <table className="table card-table">
                        <thead>
                            <tr>
                                <th>Transaction ID</th>
                                <th>Amount</th>
                                <th>Payment Status</th>
                                <th>Method</th>
                                <th>Date</th>
                                <th>Policy No.</th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            {currentItems.map((transaction) => (
                                <tr key={transaction.id || transaction.transaction_ref}>
                                    <td>
                                        <span className="fw-medium">{transaction.transaction_ref || 'N/A'}</span>
                                    </td>
                                    <td>{formatAmount(transaction.amount)}</td>
                                    <td>
                                        <span className={`badge ${
                                            transaction.payment_status === 'completed' ? 'bg-label-success' :
                                            transaction.payment_status === 'pending' ? 'bg-label-warning' :
                                            transaction.payment_status === 'failed' ? 'bg-label-danger' :
                                            'bg-label-secondary'
                                        } me-1`}>
                                            {transaction.payment_status ? transaction.payment_status.charAt(0).toUpperCase() + transaction.payment_status.slice(1) : 'N/A'}
                                        </span>
                                    </td>
                                    <td>{transaction.method || 'N/A'}</td>
                                    <td>{new Date(transaction.created_at).toLocaleDateString()}</td>
                                    <td>{transaction.policy_no || 'N/A'}</td>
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

export default TransactionsTable;