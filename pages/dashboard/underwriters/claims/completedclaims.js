import DashboardLayout from '@components/layoutunderwriter';
import Link from 'next/link';
import { useState } from 'react';
import { FaEye } from 'react-icons/fa';

// Sample completed claim data
const claimStatuses = ["Completed"];
const claimTypes = ["Approved", "Settled"];

const names = [
  { firstName: 'John', lastName: 'Doe' },
  { firstName: 'Jane', lastName: 'Smith' },
  { firstName: 'Michael', lastName: 'Johnson' },
  { firstName: 'Emily', lastName: 'Davis' },
  { firstName: 'David', lastName: 'Brown' },
  { firstName: 'Sarah', lastName: 'Wilson' },
  { firstName: 'James', lastName: 'Taylor' },
  { firstName: 'Laura', lastName: 'Anderson' },
  { firstName: 'Robert', lastName: 'Thomas' },
  { firstName: 'Linda', lastName: 'Jackson' },
  { firstName: 'Charles', lastName: 'White' },
  { firstName: 'Mary', lastName: 'Harris' },
  { firstName: 'William', lastName: 'Martin' },
  { firstName: 'Patricia', lastName: 'Lee' },
  { firstName: 'Joseph', lastName: 'Perez' },
  { firstName: 'Elizabeth', lastName: 'Garcia' },
  { firstName: 'Daniel', lastName: 'Martinez' },
  { firstName: 'Dorothy', lastName: 'Roberts' },
  { firstName: 'Thomas', lastName: 'Walker' },
  { firstName: 'Helen', lastName: 'Allen' }
];

const generateCompletedClaims = () => {
  return Array.from({ length: 20 }, (_, index) => ({
    id: index + 1,
    dvn: `DVN${67890 + index}`,
    claimType: claimTypes[index % 2],
    claimAmount: Math.floor(Math.random() * 5000000) + 100000,
    status: "Completed",
    customerFirstName: names[index % names.length].firstName,
    customerLastName: names[index % names.length].lastName,
  }));
};

const formatClaimAmount = (value) => {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'k';
  } else {
    return value.toString();
  }
};

const CompletedClaims = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const recordsPerPage = 20;

  const completedClaims = generateCompletedClaims();
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  const filterClaims = () => {
    return completedClaims.filter(claim => {
      const query = searchQuery.toLowerCase();
      return (
        claim.dvn.toLowerCase().includes(query) ||
        claim.customerFirstName.toLowerCase().includes(query) ||
        claim.customerLastName.toLowerCase().includes(query) ||
        claim.claimType.toLowerCase().includes(query) ||
        claim.status.toLowerCase().includes(query) ||
        claim.claimAmount.toString().includes(query)
      );
    });
  };

  const filteredClaims = filterClaims();
  const currentRecords = filteredClaims.slice(indexOfFirstRecord, indexOfLastRecord);

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2>Completed Claims</h2>

          {/* Search Field */}
          <div className="mb-3">
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by any field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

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
                    <th>Customer</th>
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
                      <td>{claim.customerFirstName} {claim.customerLastName}</td>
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
    </DashboardLayout>
  );
};

export default CompletedClaims;
