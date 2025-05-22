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

const generateMarketerId = () => {
  return `MARK${Math.floor(Math.random() * 1000)}`;
};

const generateDepartment = () => {
  const departments = ['Oil and Gas', 'Education', 'Finance', 'Healthcare', 'Technology'];
  return departments[Math.floor(Math.random() * departments.length)];
};

const generatePolicyNo = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let policyNo = '';
  const length = Math.floor(Math.random() * 5) + 9;
  for (let i = 0; i < length; i++) {
    policyNo += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return policyNo;
};

// Function to format numbers into readable values with suffixes (e.g., 1M, 200k)
const formatTotalSold = (value) => {
  if (value >= 1_000_000) {
    return (value / 1_000_000).toFixed(1) + 'M';  // Million
  } else if (value >= 1_000) {
    return (value / 1_000).toFixed(1) + 'k';  // Thousand
  } else {
    return value.toString();  // Return as is
  }
};

const Index = () => {
  const dummyMarketers = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: generateRandomName(), // Generate real names
    marketerId: generateMarketerId(),
    state: ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Ogun'][i % 5],
    department: generateDepartment(),
    totalCustomers: Math.floor(Math.random() * 50), // Random number of customers they brought
    totalPolicies: Math.floor(Math.random() * 10), // Random number of policies
    totalSold: Math.floor(Math.random() * 1000000) + 100000, // Random total sold value
    policyNo: generatePolicyNo(),
    date: `2024-02-${(i % 28) + 1}`,
  }));

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const recordsPerPage = 10;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  // Function to filter marketers based on search query, selected department, and date range
  const filterMarketers = () => {
    return dummyMarketers.filter(marketer => {
      const matchesSearchQuery =
        marketer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        marketer.marketerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        marketer.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        marketer.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        marketer.policyNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        marketer.totalCustomers.toString().includes(searchQuery) ||
        marketer.totalPolicies.toString().includes(searchQuery);

      const matchesDepartmentFilter = selectedDepartment ? marketer.department === selectedDepartment : true;

      // Date range filtering
      const marketerDate = new Date(marketer.date);
      const matchesDateRange =
        (!startDate || marketerDate >= new Date(startDate)) && (!endDate || marketerDate <= new Date(endDate));

      return matchesSearchQuery && matchesDepartmentFilter && matchesDateRange;
    });
  };

  const filteredMarketers = filterMarketers();
  const currentRecords = filteredMarketers.slice(indexOfFirstRecord, indexOfLastRecord);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Marketer Report', 20, 10);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Marketer', 'Marketer Id', 'State', 'Department', 'Total Policies', 'Total Sold']],
      body: filteredMarketers.map((marketer, index) => [
        index + 1,
        marketer.name,
        marketer.marketerId,
        marketer.state,
        marketer.department,
        marketer.totalCustomers,
        formatTotalSold(marketer.totalSold), // Apply the formatTotalSold function
     
      ]),
    });

    doc.save('marketer_report.pdf');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleDepartmentChange = (event) => {
    setSelectedDepartment(event.target.value);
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
          <h2>Marketer Report</h2>

          {/* Search Row with Department Filter and Search Field */}
          <div className="mb-3 d-flex justify-content-between">
            <div className="d-flex">
              {/* Department Filter Dropdown */}
              <select
                className="form-control"
                value={selectedDepartment}
                onChange={handleDepartmentChange}
              >
                <option value="">Filter by Department</option>
                <option value="Oil and Gas">Oil and Gas</option>
                <option value="Education">Education</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Technology">Technology</option>
              </select>
            </div>

            {/* Search Input Field */}
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by any column (marketer, ID, department, etc.)"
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
              data={filteredMarketers}
              filename="marketer_report.csv"
              className="btn btn-outline-primary ml-2"
            >
              Export to CSV
            </CSVLink>
          </div>

          {/* Total Rows Count */}
          <div className="mb-3">
            <strong>Total Rows: {filteredMarketers.length}</strong>
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-marketers table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Marketer</th>
                    <th>Marketer Id</th>
                    <th>State</th>
                    <th>Department</th>
                    <th>Policies Sold</th>
               
                    <th>Total</th>
                 
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((marketer, index) => (
                    <tr key={marketer.id}>
                      <td>{indexOfFirstRecord + index + 1}</td>
                      <td>{marketer.name}</td>
                      <td>{marketer.marketerId}</td>
                      <td>{marketer.state}</td>
                      <td>{marketer.department}</td>
                      <td>{marketer.totalCustomers}</td>
                    
                      <td>{formatTotalSold(marketer.totalSold)}</td>
                  
                      <td>
                        <Link href={`/view-marketer/${marketer.id}`}>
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
              Page {currentPage} of {Math.ceil(filteredMarketers.length / recordsPerPage)}
            </span>
            <button
              className="btn btn-secondary"
              disabled={currentPage === Math.ceil(filteredMarketers.length / recordsPerPage)}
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
