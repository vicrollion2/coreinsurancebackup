import DashboardLayout from '@components/layoutunderwriter'; 
import Link from 'next/link';
import { useState } from 'react';
import { FaEye } from 'react-icons/fa';

// Sample reinsurers
const reinsurers = ["Swiss Re", "Munich Re", "Hannover Re", "Lloyd's Re", "Berkshire Hathaway Re"];

// Function to generate sample reinsurance policies
const generatePolicies = () => {
  return Array.from({ length: 20 }, (_, index) => {
    const coverageAmount = Math.floor(Math.random() * 100000000) + 5000000;
    const initialTransferPercentage = Math.floor(Math.random() * 10) + 10; // 10% - 19%
    const actualTransferPercentage = initialTransferPercentage - Math.floor(Math.random() * 5); // Slight reduction
    const transferredAmount = Math.floor((actualTransferPercentage / 100) * coverageAmount);
    const retainedAmount = coverageAmount - transferredAmount;
    const difference = initialTransferPercentage - actualTransferPercentage;
    const premiumAmount = Math.floor(Math.random() * 5000000) + 500000;

    return {
      id: index + 1,
      policyNo: `RE-${Math.floor(Math.random() * 90000) + 10000}`,
      reinsurer: reinsurers[index % reinsurers.length],
      coverageAmount,
      premiumAmount,
      initialTransferPercentage,
      actualTransferPercentage,
      transferredAmount,
      retainedAmount,
      difference,
      startDate: new Date(2023, index % 12, (index % 28) + 1),
      expiryDate: new Date(2025, index % 12, (index % 28) + 1)
    };
  });
};

const formatAmount = (value) => {
  return value >= 1_000_000 ? (value / 1_000_000).toFixed(1) + 'M' : (value / 1_000).toFixed(1) + 'k';
};

const formatDate = (date) => {
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

const ManageReinsurance = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const recordsPerPage = 10;

  const policies = generatePolicies();
  const filteredPolicies = policies.filter(policy =>
    policy.policyNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    policy.reinsurer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredPolicies.slice(indexOfFirstRecord, indexOfLastRecord);

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2>Manage Reinsurance Policies</h2>
          
          <div className="d-flex mb-3">
            <input
              type="text"
              className="form-control w-50 me-3"
              placeholder="Search by Policy No or Reinsurer"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-policies table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Policy No</th>
                    <th>Reinsurer</th>
                    <th>Coverage Amount</th>
                    <th>Premium Amount</th>
                    <th>Initial Transfer %</th>
                    <th>Actual Transfer %</th>
                    <th>Transferred Amount</th>
                    <th>Retained Amount</th>
                    <th>Difference (%)</th>
                    <th>Start Date</th>
                    <th>Expiry Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((policy, index) => (
                    <tr key={policy.id}>
                      <td>{index + 1}</td>
                      <td>{policy.policyNo}</td>
                      <td>{policy.reinsurer}</td>
                      <td>{formatAmount(policy.coverageAmount)}</td>
                      <td>{formatAmount(policy.premiumAmount)}</td>
                      <td>{policy.initialTransferPercentage}%</td>
                      <td>{policy.actualTransferPercentage}%</td>
                      <td>{formatAmount(policy.transferredAmount)}</td>
                      <td>{formatAmount(policy.retainedAmount)}</td>
                      <td>{policy.difference}%</td>
                      <td>{formatDate(policy.startDate)}</td>
                      <td>{formatDate(policy.expiryDate)}</td>
                      <td>
                        <Link href={`/dashboard/superadmin/reinsurance/view-reinsurance/${policy.id}`}>
                          <FaEye className="text-primary" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="pagination-container d-flex justify-content-center mt-3">
            <button
              className="btn btn-secondary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </button>
            <span className="mx-2">
              Page {currentPage} of {Math.ceil(filteredPolicies.length / recordsPerPage)}
            </span>
            <button
              className="btn btn-secondary"
              disabled={currentPage === Math.ceil(filteredPolicies.length / recordsPerPage)}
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

export default ManageReinsurance;
