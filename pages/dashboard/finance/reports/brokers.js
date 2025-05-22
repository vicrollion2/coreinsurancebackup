import DashboardFinance from '@components/layoutfinance';
import Link from 'next/link';
import { useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CSVLink } from 'react-csv';

// Function to generate random full names (realistic names)
const generateRandomName = () => {
  const firstNames = ['John', 'Jane', 'Michael', 'Emma', 'Chris', 'Olivia', 'James', 'Sophia', 'William', 'Isabella'];
  const lastNames = ['Smith', 'Johnson', 'Brown', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin'];
  const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${randomFirstName} ${randomLastName}`;
};

const generateBrokerId = () => {
  return `BROKER${Math.floor(Math.random() * 1000)}`;
};

const generateState = () => {
  const states = ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Ogun'];
  return states[Math.floor(Math.random() * states.length)];
};

const generateStatus = () => {
  const statuses = ['Active', 'Inactive'];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

const generateCommission = () => {
  return Math.floor(Math.random() * 500000) + 10000; // Random commission values
};

// Function to format numbers into readable values with suffixes (e.g., 1M, 200k)
const formatCommission = (value) => {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';  // Million
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'k';  // Thousand
  } else {
    return value.toString();  // Return as is
  }
};

const Index = () => {
  const dummyBrokers = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: generateRandomName(), // Generate real names
    brokerId: generateBrokerId(),
    state: generateState(),
    totalPolicies: Math.floor(Math.random() * 50), // Random number of policies
    commission: generateCommission(),
    status: generateStatus(),
    date: `2024-02-${(i % 28) + 1}`,
  }));

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const recordsPerPage = 10;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  // Function to filter brokers based on search query, selected status, and date range
  const filterBrokers = () => {
    return dummyBrokers.filter(broker => {
      const matchesSearchQuery =
        broker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        broker.brokerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        broker.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        broker.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
        broker.commission.toString().includes(searchQuery);

      const matchesStatusFilter = selectedStatus !== 'All' ? broker.status === selectedStatus : true;

      // Date range filtering
      const brokerDate = new Date(broker.date);
      const matchesDateRange =
        (!startDate || brokerDate >= new Date(startDate)) && (!endDate || brokerDate <= new Date(endDate));

      return matchesSearchQuery && matchesStatusFilter && matchesDateRange;
    });
  };

  const filteredBrokers = filterBrokers();
  const currentRecords = filteredBrokers.slice(indexOfFirstRecord, indexOfLastRecord);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Broker Report', 20, 10);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Broker', 'Broker Id', 'State', 'Total Policies', 'Commission', 'Status', 'Actions']],
      body: filteredBrokers.map((broker, index) => [
        index + 1,
        broker.name,
        broker.brokerId,
        broker.state,
        broker.totalPolicies,
        formatCommission(broker.commission), // Apply the formatCommission function
        broker.status,
      ]),
    });

    doc.save('broker_report.pdf');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleStatusChange = (event) => {
    setSelectedStatus(event.target.value);
  };

  const handleDateChange = (event) => {
    const { name, value } = event.target;
    if (name === 'startDate') setStartDate(value);
    else if (name === 'endDate') setEndDate(value);
  };

  return (
    <DashboardFinance>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <h2>Broker Report</h2>

          {/* Search Row with Status Filter and Search Field */}
          <div className="mb-3 d-flex justify-content-between">
            <div className="d-flex">
              {/* Status Filter Dropdown */}
              <select
                className="form-control ml-2"
                value={selectedStatus}
                onChange={handleStatusChange}
              >
                <option value="All">Filter by Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            {/* Search Input Field */}
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by any column (broker, ID, state, etc.)"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          {/* Date Range Filter */}
          <div className="mb-3">
            <label>Start Date:</label>
            <input
              type="date"
              name="startDate"
              value={startDate}
              onChange={handleDateChange}
              className="form-control mb-2"
            />
            <label>End Date:</label>
            <input
              type="date"
              name="endDate"
              value={endDate}
              onChange={handleDateChange}
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <button className="btn btn-primary" onClick={exportToPDF}>Export to PDF</button>
            <CSVLink
              data={filteredBrokers}
              filename="broker_report.csv"
              className="btn btn-outline-primary ml-2"
            >
              Export to CSV
            </CSVLink>
          </div>

          {/* Total Rows Count */}
          <div className="mb-3">
            <strong>Total Rows: {filteredBrokers.length}</strong>
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-brokers table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Broker</th>
                    <th>Broker Id</th>
                    <th>State</th>
                    <th>Policies</th>
                    <th>Commission</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((broker, index) => (
                    <tr key={broker.id}>
                      <td>{index + 1}</td>
                      <td>{broker.name}</td>
                      <td>{broker.brokerId}</td>
                      <td>{broker.state}</td>
                      <td>{broker.totalPolicies}</td>
                      <td>{formatCommission(broker.commission)}</td>
                      <td>{broker.status}</td>
                      <td>
                        <Link href={`/view-broker/${broker.id}`}>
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
              Page {currentPage} of {Math.ceil(filteredBrokers.length / recordsPerPage)}
            </span>
            <button
              className="btn btn-secondary"
              disabled={currentPage === Math.ceil(filteredBrokers.length / recordsPerPage)}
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
