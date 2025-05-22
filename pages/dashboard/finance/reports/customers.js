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

const generatePolicyNo = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let policyNo = '';
  const length = Math.floor(Math.random() * 5) + 9;
  for (let i = 0; i < length; i++) {
    policyNo += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return policyNo;
};

const Index = () => {
  const dummyCustomers = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: generateRandomName(), // Generate real names
    customerId: `CUST${(i + 1).toString().padStart(3, '0')}`,
    state: ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Ogun'][i % 5],
    policyNo: generatePolicyNo(),
    policyName: [
      'Motor Private Corporate',
      'Motor Private Individual',
      'Oil and Energy',
      'Health Insurance',
      'Fire and Burglary',
    ][i % 5],
    date: `2024-02-${(i % 28) + 1}`,
    totalAmount: `₦${(5000 + i * 1000).toLocaleString()}`,
  }));

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const recordsPerPage = 10;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  // Function to filter customers based on search query, selected policy, and date range
  const filterCustomers = () => {
    return dummyCustomers.filter(customer => {
      const matchesSearchQuery =
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.customerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.policyNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.policyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.totalAmount.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPolicyFilter = selectedPolicy ? customer.policyName === selectedPolicy : true;

      // Date range filtering
      const customerDate = new Date(customer.date);
      const matchesDateRange =
        (!startDate || customerDate >= new Date(startDate)) && (!endDate || customerDate <= new Date(endDate));

      return matchesSearchQuery && matchesPolicyFilter && matchesDateRange;
    });
  };

  const filteredCustomers = filterCustomers();
  const currentRecords = filteredCustomers.slice(indexOfFirstRecord, indexOfLastRecord);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Customer Report', 20, 10);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Customer', 'Customer Id', 'State', 'Policy No', 'Policy Name', 'Total Amount']],
      body: filteredCustomers.map((customer, index) => [
        index + 1,
        customer.name,
        customer.customerId,
        customer.state,
        customer.policyNo,
        customer.policyName,
        customer.totalAmount,
      ]),
    });

    doc.save('customer_report.pdf');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handlePolicyChange = (event) => {
    setSelectedPolicy(event.target.value);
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
          <h2>Customer Report</h2>

          {/* Search Row with Policy Filter and Search Field */}
          <div className="mb-3 d-flex justify-content-between">
            <div className="d-flex">
              {/* Policy Filter Dropdown */}
              <select
                className="form-control"
                value={selectedPolicy}
                onChange={handlePolicyChange}
              >
                <option value="">Filter by Policy</option>
                <option value="Motor Private Corporate">Motor Private Corporate</option>
                <option value="Motor Private Individual">Motor Private Individual</option>
                <option value="Oil and Energy">Oil and Energy</option>
                <option value="Health Insurance">Health Insurance</option>
                <option value="Fire and Burglary">Fire and Burglary</option>
              </select>
            </div>

            {/* Search Input Field */}
            <input
              type="text"
              className="form-control w-50"
              placeholder="Search by any column (name, ID, policy, etc.)"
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
              data={filteredCustomers}
              filename="customer_report.csv"
              className="btn btn-outline-primary ml-2"
            >
              Export to CSV
            </CSVLink>
          </div>

          {/* Total Rows Count */}
          <div className="mb-3">
            <strong>Total Rows: {filteredCustomers.length}</strong>
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-customers table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Customer Id</th>
                    <th>State</th>
                    <th>Policy No</th>
                    <th>Policy Name</th>
                    <th>Total Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((customer, index) => (
                    <tr key={customer.id}>
                      <td>{indexOfFirstRecord + index + 1}</td>
                      <td>{customer.name}</td>
                      <td>{customer.customerId}</td>
                      <td>{customer.state}</td>
                      <td>{customer.policyNo}</td>
                      <td>{customer.policyName}</td>
                      <td>{customer.totalAmount}</td>
                      <td>
                        <Link
                          href={`/dashboard/superadmin/customers/${customer.id}`}
                          className="btn btn-sm btn-primary"
                        >
                          <FaEye /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add vertical space before pagination */}
          <div className="mt-4">
            {/* Pagination Controls */}
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentPage(currentPage > 1 ? currentPage - 1 : 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="mx-2">
              Page {currentPage} of {Math.ceil(filteredCustomers.length / recordsPerPage)}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentPage(currentPage < Math.ceil(filteredCustomers.length / recordsPerPage) ? currentPage + 1 : currentPage)}
              disabled={currentPage === Math.ceil(filteredCustomers.length / recordsPerPage)}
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
