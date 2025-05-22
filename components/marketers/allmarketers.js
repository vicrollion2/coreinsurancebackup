import { useState } from "react";
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FaEye } from 'react-icons/fa'; 

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const router = useRouter();

  const marketers = [
    {id: 1, fullName: "John Doe", email: "john@example.com", department: "Banking", customers: 3, status: "Active" },
    { id: 2,fullName: "Jane Smith", email: "jane@example.com", department: "Oil and Gas", customers: 98, status: "Inactive" },
    { id: 3,fullName: "Michael Brown", email: "michael@example.com", department: "Education", customers: 76, status: "Active" },
    { id: 4,fullName: "Emily Davis", email: "emily@example.com", department: "Corporate", customers: 54, status: "Inactive" },
    { id: 5,fullName: "David Wilson", email: "david@example.com", department: "Banking", customers: 134, status: "Active" },
    { id: 6,fullName: "Sarah Miller", email: "sarah@example.com", department: "Oil and Gas", customers: 87, status: "Inactive" },
    { id: 7,fullName: "James Moore", email: "james@example.com", department: "Education", customers: 65, status: "Active" },
    { id: 8,fullName: "Mary Taylor", email: "mary@example.com", department: "Corporate", customers: 45, status: "Inactive" },
    { id: 9,fullName: "Robert Anderson", email: "robert@example.com", department: "Banking", customers: 150, status: "Active" },
    { id: 10,fullName: "Patricia Thomas", email: "patricia@example.com", department: "Oil and Gas", customers: 92, status: "Inactive" },
    { id: 11,fullName: "Linda Jackson", email: "linda@example.com", department: "Education", customers: 81, status: "Active" },
    { id: 12,fullName: "Daniel White", email: "daniel@example.com", department: "Corporate", customers: 56, status: "Inactive" },
    { id: 13,fullName: "Jennifer Harris", email: "jennifer@example.com", department: "Banking", customers: 123, status: "Active" },
    { id: 14,fullName: "George Martin", email: "george@example.com", department: "Oil and Gas", customers: 89, status: "Inactive" },
    { id: 15,fullName: "Elizabeth Thompson", email: "elizabeth@example.com", department: "Education", customers: 78, status: "Active" },
  ];

   // Paginated Data after filtering
   const indexOfLastRecord = currentPage * recordsPerPage;
   const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  const filteredMarketers = marketers.filter((marketer) =>
    marketer.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

 

  const totalPages = Math.ceil(filteredMarketers.length / recordsPerPage);
  const displayedRecords = filteredMarketers.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const handlePagination = (direction) => {
    if (direction === "prev" && currentPage > 1) setCurrentPage(currentPage - 1);
    if (direction === "next" && currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="content-wrapper">
      {/* Top Cards */}
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row g-6 mb-6">
          {[
            { title: "Total Users", value: "21,459", percentage: "+29%", subtext: "Total Users", iconClass: "ri-group-line", iconBg: "bg-label-primary" },
            { title: "Active Users", value: "4,567", percentage: "+18%", subtext: "Last week analytics", iconClass: "ri-user-add-line", iconBg: "bg-label-danger" },
            { title: "Total Marketers", value: "19,860", percentage: "-14%", subtext: "Last week analytics", iconClass: "ri-user-follow-line", iconBg: "bg-label-success" },
            { title: "Inactive Marketers", value: "237", percentage: "+42%", subtext: "Last week analytics", iconClass: "ri-user-search-line", iconBg: "bg-label-warning" },
          ].map((card, index) => (
            <div className="col-sm-6 col-xl-3" key={index}>
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <div>
                      <p className="text-heading mb-1">{card.title}</p>
                      <div className="d-flex align-items-center">
                        <h4 className="mb-1 me-2">{card.value}</h4>
                        <p className={`mb-1 ${card.percentage.startsWith("+") ? "text-success" : "text-danger"}`}>
                          ({card.percentage})
                        </p>
                      </div>
                      <small className="mb-0">{card.subtext}</small>
                    </div>
                    <div className="avatar">
                      <div className={`avatar-initial ${card.iconBg} rounded-3`}>
                        <i className={`${card.iconClass} ri-26px`}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Marketers List */}
        <div className="card">
          <div className="card-header border-bottom">
            <div className="row align-items-center">
              <div className="col">
                <h5 className="card-title mb-0">Marketers</h5>
              </div>
              <div className="col-auto">
                <input
                  type="text"
                  placeholder="Search marketers"
                  className="form-control"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="card-datatable table-responsive">
            <table className="table">
              <thead>
                <tr>
                <th>#</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Customers</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedRecords.map((marketer, index) => (
                  <tr key={marketer.id}>
                  <td>{indexOfFirstRecord + index + 1}</td>
                    <td>{marketer.fullName}</td>
                    <td>{marketer.email}</td>
                    <td>{marketer.department}</td>
                    <td>{marketer.customers}</td>
                    <td>
                      <span className={`badge ${marketer.status === "Active" ? "bg-success" : "bg-danger"}`}>
                        {marketer.status}
                      </span>
                    </td>
                    <td>
                    <Link
                          href={{
                            pathname: `/dashboard/superadmin/marketers/${marketer.id}`,
                            query: { ...marketer }, // Pass customer details to the next page
                          }}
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
          <div className="card-footer d-flex justify-content-between">
            <button className="btn btn-sm btn-outline-secondary" onClick={() => handlePagination("prev")} disabled={currentPage === 1}>
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => handlePagination("next")} disabled={currentPage === totalPages}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
