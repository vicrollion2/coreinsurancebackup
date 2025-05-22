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

const generateAgentId = () => {
  return `AGENT${Math.floor(Math.random() * 1000)}`;
};

const generateDepartment = () => {
  const departments = ['Oil and Gas', 'Education', 'Finance', 'Healthcare', 'Technology'];
  return departments[Math.floor(Math.random() * departments.length)];
};

const generateStatus = () => {
  const statuses = ['Pending', 'Disbursed', 'Processing'];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

const generatePremium = () => {
  return Math.floor(Math.random() * 1000000) + 10000; // Random premium values (e.g., 200k, 500k, etc.)
};

// Function to format numbers into readable values with suffixes (e.g., 1M, 200k)
const formatPremium = (value) => {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';  // Million
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'k';  // Thousand
  } else {
    return value.toString();  // Return as is
  }
};

const Index = () => {
  const dummyAgents = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: generateRandomName(), // Generate real names
    agentId: generateAgentId(),
    state: ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Ogun'][i % 5],
    department: generateDepartment(),
    totalCustomers: Math.floor(Math.random() * 50), // Random number of customers they brought
    premium: generatePremium(),
    status: generateStatus(),
    policyNo: `POLICY${i + 100}`,
    date: `2024-02-${(i % 28) + 1}`,
  }));

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const recordsPerPage = 10;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  // Function to filter agents based on search query, selected department, status, and date range
  const filterAgents = () => {
    return dummyAgents.filter(agent => {
      const matchesSearchQuery =
        agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.agentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.policyNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.premium.toString().includes(searchQuery);

      const matchesDepartmentFilter = selectedDepartment ? agent.department === selectedDepartment : true;
      const matchesStatusFilter = selectedStatus !== 'All' ? agent.status === selectedStatus : true;

      // Date range filtering
      const agentDate = new Date(agent.date);
      const matchesDateRange =
        (!startDate || agentDate >= new Date(startDate)) && (!endDate || agentDate <= new Date(endDate));

      return matchesSearchQuery && matchesDepartmentFilter && matchesStatusFilter && matchesDateRange;
    });
  };

  const filteredAgents = filterAgents();
  const currentRecords = filteredAgents.slice(indexOfFirstRecord, indexOfLastRecord);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Agent Report', 20, 10);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Agent', 'Agent Id', 'State',  'Total Policies','Premium', 'Status',  'Actions']],
      body: filteredAgents.map((agent, index) => [
        index + 1,
        agent.name,
        agent.agentId,
        agent.state,
        marketer.totalCustomers,
        formatPremium(agent.premium), // Apply the formatPremium function
        agent.status,
    
      ]),
    });

    doc.save('agent_report.pdf');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleDepartmentChange = (event) => {
    setSelectedDepartment(event.target.value);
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
          <h2>Agent Report</h2>

          {/* Search Row with Department Filter, Status Filter, and Search Field */}
          <div className="mb-3 d-flex justify-content-between">
            <div className="d-flex">
              {/* Department Filter Dropdown */}
             
              {/* Status Filter Dropdown */}
              <select
                className="form-control ml-2"
                value={selectedStatus}
                onChange={handleStatusChange}
              >
                <option value="All">Filter by Status</option>
                <option value="Pending">Pending</option>
                <option value="Disbursed">Disbursed</option>
                <option value="Processing">Processing</option>
              </select>
            </div>

            {/* Search Input Field */}
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by any column (agent, ID, department, etc.)"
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
              data={filteredAgents}
              filename="agent_report.csv"
              className="btn btn-outline-primary ml-2"
            >
              Export to CSV
            </CSVLink>
          </div>

          {/* Total Rows Count */}
          <div className="mb-3">
            <strong>Total Rows: {filteredAgents.length}</strong>
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-agents table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Agent</th>
                    <th>Agent Id</th>
                    <th>State</th>
                    <th>Policies</th>
                    <th>Premium</th>
                    <th>Status</th>
              
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((agent, index) => (
                    <tr key={agent.id}>
                      <td>{index + 1}</td>
                      <td>{agent.name}</td>
                      <td>{agent.agentId}</td>
                      <td>{agent.state}</td>
                      <td>{agent.totalCustomers}</td>
                      <td>{formatPremium(agent.premium)}</td>
                      <td>{agent.status}</td>
                  
                      <td>
                        <Link href={`/view-agent/${agent.id}`}>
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
              Page {currentPage} of {Math.ceil(filteredAgents.length / recordsPerPage)}
            </span>
            <button
              className="btn btn-secondary"
              disabled={currentPage === Math.ceil(filteredAgents.length / recordsPerPage)}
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
