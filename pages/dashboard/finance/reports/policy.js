import DashboardFinance from '@components/layoutfinance';
import Link from 'next/link';
import { useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CSVLink } from 'react-csv';

// List of Policy Types
const policyTypes = [
  "MARINE CARGO (SINGLE TRANSIT)",
  "MARINE CARGO (OPEN COVER)",
  "MARINE HULL",
  "BUSES",
  "GENERAL CARTAGE",
  "MOTOR PRIVATE CORPORATE",
  "MOTOR PRIVATE INDIVIDUAL",
  "MOTOR TRADE (COMPREHENSIVE)",
  "MOTOR TRADE (ROAD RISKS ONLY)",
  "MOTORCYCLE",
  "OWN GOODS",
  "SPECIAL TYPES",
  "OIL & ENERGY",
  "SPECIAL PRODUCT",
  "EXECUTIVE FLEXIBLE ASSURANCE SCHEME",
  "KEYMAN",
  "GROUP STANDARD LIFE ACCUMULATOR SCHEME"
];

// Function to generate random data for policies
const generatePolicyData = () => {
  return policyTypes.map((policy, index) => ({
    id: index + 1,
    name: policy,
    state: ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Ogun'][Math.floor(Math.random() * 5)],
    totalSold: Math.floor(Math.random() * 500),
    premiums: Math.floor(Math.random() * 1000000) + 10000, // Random premiums
  }));
};

const formatPremiums = (value) => {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';  // Million
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'k';  // Thousand
  } else {
    return value.toString();  // Return as is
  }
};

const Index = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicyType, setSelectedPolicyType] = useState('All');
  const [selectedState, setSelectedState] = useState('All');
  const recordsPerPage = 10;

  const dummyPolicies = generatePolicyData();
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  // Filter function for policies based on search, selected policy type, and state
  const filterPolicies = () => {
    return dummyPolicies.filter(policy => {
      const matchesSearchQuery = policy.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPolicyType = selectedPolicyType !== 'All' ? policy.name === selectedPolicyType : true;
      const matchesState = selectedState !== 'All' ? policy.state === selectedState : true;

      return matchesSearchQuery && matchesPolicyType && matchesState;
    });
  };

  const filteredPolicies = filterPolicies();
  const currentRecords = filteredPolicies.slice(indexOfFirstRecord, indexOfLastRecord);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Policy Report', 20, 10);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Policy Name', 'State', 'Total Sold', 'Premiums', 'Actions']],
      body: filteredPolicies.map((policy, index) => [
        index + 1,
        policy.name,
        policy.state,
        policy.totalSold,
        formatPremiums(policy.premiums),
      ]),
    });

    doc.save('policy_report.pdf');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handlePolicyTypeChange = (event) => {
    setSelectedPolicyType(event.target.value);
  };

  const handleStateChange = (event) => {
    setSelectedState(event.target.value);
  };

  return (
    <DashboardFinance>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2>Policy Report</h2>

          {/* Search Row with Filters for Policy Type and State */}
          <div className="mb-3 d-flex justify-content-between">
            <div className="d-flex">
              {/* Policy Type Filter Dropdown */}
              <select
                className="form-control ml-2"
                value={selectedPolicyType}
                onChange={handlePolicyTypeChange}
              >
                <option value="All">Filter by Policy Type</option>
                {policyTypes.map((policyType, index) => (
                  <option key={index} value={policyType}>{policyType}</option>
                ))}
              </select>

              {/* State Filter Dropdown */}
              <select
                className="form-control ml-2"
                value={selectedState}
                onChange={handleStateChange}
              >
                <option value="All">Filter by State</option>
                <option value="Lagos">Lagos</option>
                <option value="Abuja">Abuja</option>
                <option value="Rivers">Rivers</option>
                <option value="Kano">Kano</option>
                <option value="Ogun">Ogun</option>
              </select>
            </div>

            {/* Search Input Field */}
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by Policy Name"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          <div className="mb-3">
            <button className="btn btn-primary" onClick={exportToPDF}>Export to PDF</button>
            <CSVLink
              data={filteredPolicies}
              filename="policy_report.csv"
              className="btn btn-outline-primary ml-2"
            >
              Export to CSV
            </CSVLink>
          </div>

          {/* Total Rows Count */}
          <div className="mb-3">
            <strong>Total Rows: {filteredPolicies.length}</strong>
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-policies table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Policy Name</th>
                    <th>State</th>
                    <th>Total Sold</th>
                    <th>Premiums</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((policy, index) => (
                    <tr key={policy.id}>
                      <td>{index + 1}</td>
                      <td>{policy.name}</td>
                      <td>{policy.state}</td>
                      <td>{policy.totalSold}</td>
                      <td>{formatPremiums(policy.premiums)}</td>
                      <td>
                        <Link href={`/view-policy/${policy.id}`}>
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
    </DashboardFinance>
  );
};

export default Index;
