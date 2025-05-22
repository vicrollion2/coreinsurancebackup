import DashboardFinance from '@components/layoutfinance';
import Link from 'next/link';
import { useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CSVLink } from 'react-csv';

// Sample claim data with 20 records
const claimTypes = ["Disbursed", "Pending"];
const claimStatuses = ["Approved", "Rejected", "Pending"];

const generateClaimData = () => {
  return Array.from({ length: 20 }, (_, index) => ({
    id: index + 1,
    dvn: `DVN${12345 + index}`,
    claimType: claimTypes[index % 2],
    claimAmount: Math.floor(Math.random() * 5000000) + 100000,
    status: claimStatuses[index % 3],
  }));
};

const formatClaimAmount = (value) => {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';  // Million
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'k';  // Thousand
  } else {
    return value.toString();  // Return as is
  }
};

const ClaimsReport = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClaimType, setSelectedClaimType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const recordsPerPage = 20;  // Display 20 records per page

  const dummyClaims = generateClaimData();
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  // Filter function for claims based on search, claim type, and status
  const filterClaims = () => {
    return dummyClaims.filter(claim => {
      const matchesSearchQuery = claim.dvn.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesClaimType = selectedClaimType !== 'All' ? claim.claimType === selectedClaimType : true;
      const matchesStatus = selectedStatus !== 'All' ? claim.status === selectedStatus : true;

      return matchesSearchQuery && matchesClaimType && matchesStatus;
    });
  };

  const filteredClaims = filterClaims();
  const currentRecords = filteredClaims.slice(indexOfFirstRecord, indexOfLastRecord);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Claims Report', 20, 10);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'DVN', 'Claim Type', 'Claim Amount', 'Status', 'Actions']],
      body: filteredClaims.map((claim, index) => [
        index + 1,
        claim.dvn,
        claim.claimType,
        formatClaimAmount(claim.claimAmount),
        claim.status,
      ]),
    });

    doc.save('claims_report.pdf');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleClaimTypeChange = (event) => {
    setSelectedClaimType(event.target.value);
  };

  const handleStatusChange = (event) => {
    setSelectedStatus(event.target.value);
  };

  return (
    <DashboardFinance>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2>Claims Report</h2>

          {/* Search Row with Filters for Claim Type and Status */}
          <div className="mb-3 d-flex justify-content-between">
            <div className="d-flex">
              {/* Claim Type Filter Dropdown */}
              <select
                className="form-control ml-2"
                value={selectedClaimType}
                onChange={handleClaimTypeChange}
              >
                <option value="All">Filter by Claim Type</option>
                {claimTypes.map((claimType, index) => (
                  <option key={index} value={claimType}>{claimType}</option>
                ))}
              </select>

              {/* Status Filter Dropdown */}
              <select
                className="form-control ml-2"
                value={selectedStatus}
                onChange={handleStatusChange}
              >
                <option value="All">Filter by Status</option>
                {claimStatuses.map((status, index) => (
                  <option key={index} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {/* Search Input Field */}
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by DVN"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          <div className="mb-3">
            <button className="btn btn-primary" onClick={exportToPDF}>Export to PDF</button>
            <CSVLink
              data={filteredClaims}
              filename="claims_report.csv"
              className="btn btn-outline-primary ml-2"
            >
              Export to CSV
            </CSVLink>
          </div>

          {/* Total Rows Count */}
          <div className="mb-3">
            <strong>Total Rows: {filteredClaims.length}</strong>
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-claims table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>DVN</th>
                    <th>Claim Type</th>
                    <th>Claim Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((claim, index) => (
                    <tr key={claim.id}>
                      <td>{index + 1}</td>
                      <td>{claim.dvn}</td>
                      <td>{claim.claimType}</td>
                      <td>{formatClaimAmount(claim.claimAmount)}</td>
                      <td>{claim.status}</td>
                      <td>
                        <Link href={`/view-claim/${claim.id}`}>
                          <FaEye className="text-primary" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="pagination-container d-flex justify-content-center mt-3">
            <button
              className="btn btn-secondary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </button>
            <span className="mx-2">
              Page {currentPage} of {Math.ceil(filteredClaims.length / recordsPerPage)}
            </span>
            <button
              className="btn btn-secondary"
              disabled={currentPage === Math.ceil(filteredClaims.length / recordsPerPage)}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </DashboardFinance>
  );
};

export default ClaimsReport;
