import React, { useState, useEffect } from 'react';
import { FaEye } from 'react-icons/fa';
import DashboardLayout from '@components/layout';
import { formatAmount } from '@components/formatAmount';
import Link from 'next/link';
import { fetchData, API_BASE_URL } from "@utils/api";



const Index = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const recordsPerPage = 10;

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        // Get the token from local storage
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Authentication token not found');
        }

        const response = await fetch(`${API_BASE_URL}/customers/all`, {
          headers: {
            Authorization: `Bearer ${token}`, // Include the token in the Authorization header
          },
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch data: ${response.status}`);
        }
        const data = await response.json();
        setCustomers(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);



  // Filtered Data based on search
  const filteredCustomers = customers.filter(customer => {
    return (
      customer &&
      (customer.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.user_type?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (customer.policy_purchases && customer.policy_purchases.length > 0 &&
          customer.policy_purchases[0].policy_no?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (customer.policy_purchases && customer.policy_purchases.length > 0 &&
          customer.policy_purchases[0].total_price?.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    );
  });

  // Paginated Data after filtering
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredCustomers.slice(indexOfFirstRecord, indexOfLastRecord);

  // Page Count
  const totalPages = Math.ceil(filteredCustomers.length / recordsPerPage);

  // Function to generate CSV data
  const generateCsvData = () => {
    if (!customers || customers.length === 0) return '';
    const header = 'Customer ID,Name,User Type,Location,Policy No,Total Amount\n';
    const rows = customers.map(customer => {
      const customerName = customer.first_name && customer.last_name
        ? `${customer.first_name} ${customer.last_name}`
        : customer.company_name || 'N/A';
      const policyNo = customer.policy_purchases && customer.policy_purchases.length > 0
        ? customer.policy_purchases[0].policy_no || 'N/A'
        : 'N/A';
      const totalAmount = customer.policy_purchases && customer.policy_purchases.length > 0
        ? customer.policy_purchases[0].total_price || 'N/A'
        : 'N/A';

      return `${customer.customer_id},${customerName},${customer.user_type},${customer.location},${policyNo},${formatAmount(totalAmount)}`;
    }).join('\n');
    return header + rows;
  };

  // Function to trigger CSV download
  const exportToCsv = () => {
    const csvData = generateCsvData();
    if (!csvData) {
      alert('No data to export.');
      return;
    }
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const fileName = 'customers.csv';
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  if (loading) {
    return (
      <DashboardLayout>
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <p>Loading customers...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <p>Error: {error}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          {/* Title and Export Button */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>All Customers</h2>
            <button onClick={exportToCsv} className="btn btn-primary">Export to CSV</button>
          </div>

          {/* Search Bar */}
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, ID, state, policy number, or amount"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="card">
            <div className="card-datatable table-responsive">
              <table className="datatables-customers table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>User Type</th>
                    <th>State</th>
                    <th>Policy No</th>
                    <th>Total Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((customer, index) => {
                    const policyNo = customer.policy_purchases && customer.policy_purchases.length > 0
                      ? customer.policy_purchases[0].policy_no
                      : 'N/A';
                    const totalAmount = customer.policy_purchases && customer.policy_purchases.length > 0
                      ? customer.policy_purchases[0].total_price
                      : 'N/A';

                    let customerName = '';
                    if (customer.first_name && customer.last_name) {
                      customerName = `${customer.first_name} ${customer.last_name}`;
                    }
                    else if (customer.company_name) {
                      customerName = customer.company_name
                    }
                    else {
                      customerName = "N/A"
                    }
                    return (
                      <tr key={customer.customer_id}>
                        <td>{indexOfFirstRecord + index + 1}</td>
                        <td>{customerName}</td>
                        <td>{customer.user_type}</td>
                        <td>{customer.location}</td>
                        <td>{policyNo}</td>
                        <td>{formatAmount(totalAmount)}</td>
                        <td>
                          <Link
                            href={{
                              pathname: `/dashboard/superadmin/customers/${customer.customer_id}`,
                              query: { customerId: customer.customer_id }, // Pass customer ID
                            }}
                            className="btn btn-sm btn-primary"
                          >
                            <FaEye /> View
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination d-flex justify-content-center pb-5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`btn ${currentPage === page ? 'btn-primary' : 'btn-outline-primary'} mx-1`}
                >
                  {page}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Index;
