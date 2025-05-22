import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const AgentPoliciesValueChart = ({ agentTransactions }) => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (!Array.isArray(agentTransactions)) return;

    const aggregatedData = {};

    const aggregateTransactionAmounts = (transactions) => {
      transactions.forEach(txn => {
        const monthYear = new Date(txn.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const transactionAmount = parseFloat(txn.amount) || 0;

        aggregatedData[monthYear] = {
          name: monthYear,
          'Policy Value': (aggregatedData[monthYear]?.['Policy Value'] || 0) + transactionAmount,
          Claims: 0, // No claim data in the provided response
        };
      });
    };

    aggregateTransactionAmounts(agentTransactions);

    const chartDataArray = Object.values(aggregatedData);
    setChartData(chartDataArray);
  }, [agentTransactions]);

  return (
    <div className="col-12 col-md-7 col-xl-6 order-md-2 order-xl-0">
      <div className="card h-100">
        <div className="card-header">
          <h5 className="mb-0">Agent Policies Value vs Claims</h5>
        </div>
        <div className="card-body pt-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `₦${value.toLocaleString()}`} />
              <Tooltip formatter={(value) => `₦${value.toLocaleString()}`} labelFormatter={(value) => `Month: ${value}`} />
              <Legend />
              <Bar dataKey="Policy Value" fill="#007bff" barSize={40} name="Total Policy Value" />
              <Bar dataKey="Claims" fill="#28a745" barSize={40} name="Total Claim Value" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};