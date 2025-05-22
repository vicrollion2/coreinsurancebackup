import React from 'react';

// Reusable Table Component
const ClaimsTable = ({ data }) => {
  const generateDVN = () => {
    return `DVN-${Math.floor(1000 + Math.random() * 9000)}`;
  };

  return (
    <div className="card h-100">
      <div className="table-responsive rounded-3">
        <table className="datatables-ecommerce table table-sm table-border-bottom-0">
          <thead>
            <tr>
              <th>DVN</th> {/* New column for DVN */}
              <th>Full Name</th>
              <th>Email</th>
              <th>Claim Type</th>
              <th>Claim Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((claim, index) => (
              <tr key={index}>
                <td>{generateDVN()}</td> {/* Generate and display DVN here */}
                <td>{claim.fullName}</td>
                <td>{claim.email}</td>
                <td>{claim.claimType}</td>
                <td>{claim.claimAmount}</td>
                <td>{claim.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClaimsTable ;
