import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const PoliciesVsClaimsChart = ({ filteredTransactions }) => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (!Array.isArray(filteredTransactions)) return;
  
    const aggregatedData = {};
  
    const aggregatePoliciesByAmount = (transactions) => {
      transactions.forEach(txn => {
        const monthYear = new Date(txn.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const policyAmount = parseFloat(txn.amount) || 0;
  
        aggregatedData[monthYear] = {
          name: monthYear,
          Policies: (aggregatedData[monthYear]?.Policies || 0) + policyAmount,
          Claims: 0,
        };
      });
    };
  
    aggregatePoliciesByAmount(filteredTransactions);
  
    const chartDataArray = Object.values(aggregatedData);
    setChartData(chartDataArray);
  }, [filteredTransactions]);
  
  return (
    <div className="col-12 col-md-7 col-xl-6 order-md-2 order-xl-0">
      <div className="card h-100">
        <div className="card-header">
          <h5 className="mb-0">Policies Value vs Claims</h5> {/* Updated title */}
        </div>
        <div className="card-body pt-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `₦${value.toLocaleString()}`} /> {/* Format Y-axis as currency */}
              <Tooltip formatter={(value) => `₦${value.toLocaleString()}`} labelFormatter={(value) => `Month: ${value}`} /> {/* Format tooltip */}
              <Legend />
              <Bar dataKey="Policies" fill="#007bff" barSize={40} name="Total Policy Value" /> {/* Updated legend name */}
              <Bar dataKey="Claims" fill="#28a745" barSize={40} name="Total Claim Value" /> {/* Updated legend name */}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};