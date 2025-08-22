import { useMemo } from 'react';
import Image from 'next/image';
import { format } from 'date-fns';

const formatDateSafe = (dateStr, pattern = 'yyyy-MM-dd') => {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return !isNaN(date) ? format(date, pattern) : 'N/A';
};

const PolicyMetaViewer = ({ policy }) => {
  const parsedPolicyDetails = useMemo(() => {
    if (policy?.policy_details) {
      try {
        return JSON.parse(policy.policy_details);
      } catch (e) {
        console.error('Error parsing policy details:', e);
        return [];
      }
    }
    return [];
  }, [policy?.policy_details]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
  };

  const userNameOrCompany = useMemo(() => {
    if (policy?.user?.firstname) {
      return `${policy.user.firstname} ${policy.user.lastname || ''}`.trim();
    }
    return policy?.user?.company_name || 'Policy Holder';
  }, [policy?.user]);

  if (!policy) return <div className="p-3 text-gray-500">Policy not found.</div>;

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-md rounded-md p-4 font-sans leading-relaxed">
      <div className="flex flex-col items-center mb-2">
        <div className="w-full flex justify-start">
          <button
            onClick={() => history.back()}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-3 rounded text-sm focus:outline-none focus:shadow-outline"
          >
            Back
          </button>
        </div>
        <div className="mt-1">
          <Image src="/assets/img/FGI_Logo.jpg" alt="Company Logo" width={80} height={50} />
        </div>
      </div>

      <div className="text-right text-xs text-gray-600 mb-2">
        Issued by: <strong className="font-semibold">Fortiz Global</strong>
        <br />
        Victoria Island, Lagos.
      </div>

      <div className="mb-6 text-center">
        <div className="text-lg font-semibold text-gray-800 mb-1">{policy?.policy_no}</div>
        <h1 className="text-2xl font-bold text-indigo-700">{userNameOrCompany}</h1>
      </div>

      <div className="mb-4">
        <h3 className="text-md font-semibold text-gray-800 mb-1">Product Information</h3>
        <p className="text-xs text-gray-700">{policy?.product?.description || 'No description available.'}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs text-gray-700 mb-6">
        <div>
          <strong className="text-gray-800">Product:</strong> {policy?.product?.name}
        </div>
        <div>
          <strong className="text-gray-800">Cover:</strong> {policy?.cover?.cover_type}
        </div>
        <div>
          <strong className="text-gray-800">Start:</strong> {formatDateSafe(policy.start_date)}
        </div>
        <div>
          <strong className="text-gray-800">End:</strong> {formatDateSafe(policy.end_date)}
        </div>
        {policy.total_price && (
          <div>
            <strong className="text-gray-800">Amount:</strong> {formatCurrency(parseFloat(policy.total_price))}
          </div>
        )}
        {policy.extended_pricing && (
          <div>
            <strong className="text-gray-800">Cover Amount:</strong> {formatCurrency(parseFloat(policy.extended_cover))}
          </div>
        )}
        {policy.extended_pricing && (
          <div>
            <strong className="text-gray-800">Initial Amount:</strong> {formatCurrency(parseFloat(policy.extended_pricing))}
          </div>
        )}
        {policy.invoices && policy.invoices[0]?.suggested_price_rate && (
          <div>
            <strong className="text-gray-800">Amount to Pay:</strong>{' '}
            {formatCurrency(parseFloat(policy.invoices[0].suggested_price_rate))}
          </div>
        )}
        {policy.invoices && policy.invoices[0]?.new_price_rate && (
          <div>
            <strong className="text-gray-800">New Price:</strong>{' '}
            {formatCurrency(parseFloat(policy.invoices[0].new_price_rate))}
          </div>
        )}
        <div>
          <strong className="text-gray-800">Status:</strong>{' '}
          <span
            className={`font-semibold ${
              policy.status === 'active'
                ? 'text-green-500'
                : policy.status === 'expired'
                ? 'text-red-500'
                : 'text-yellow-500'
            }`}
          >
            {policy.status?.toUpperCase()}
          </span>
        </div>
      </div>

      {parsedPolicyDetails.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold border-b pb-1 mb-3 text-gray-800">Vehicle Details</h4>
          <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <table className="table table-sm table-bordered table-hover">
              <thead className="bg-gray-100">
                <tr>
                  {Object.keys(parsedPolicyDetails[0])
                    .filter((key) => key !== 'id' && key !== 'policyNumber' && key !== 'insurer')
                    .map((key) => (
                      <th key={key} className="text-xs" style={{ whiteSpace: 'nowrap' }}>
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {parsedPolicyDetails.map((detail, index) => (
                  <tr key={index}>
                    {Object.keys(detail)
                      .filter((key) => key !== 'id' && key !== 'policyNumber' && key !== 'insurer')
                      .map((key, vIndex) => (
                        <td key={vIndex} className="text-xs" style={{ whiteSpace: 'nowrap' }}>
                          {detail[key] || 'N/A'}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {policy?.transactions && policy.transactions.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold border-b pb-1 mb-3 text-gray-800">Transaction Details</h4>
          <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <table className="table table-sm table-bordered table-hover">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-xs">Reference</th>
                  <th className="text-xs">Amount</th>
                  <th className="text-xs">Status</th>
                  <th className="text-xs">Method</th>
                  <th className="text-xs">Date</th>
                </tr>
              </thead>
              <tbody>
                {policy.transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="text-xs">{transaction.transaction_ref}</td>
                    <td className="text-xs">{formatCurrency(parseFloat(transaction.amount))}</td>
                    <td className="text-xs">{transaction.payment_status?.toUpperCase()}</td>
                    <td className="text-xs">{transaction.method?.toUpperCase()}</td>
                    <td className="text-xs">{formatDateSafe(transaction.created_at, 'yyyy-MM-dd HH:mm')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-gray-500 mt-6">Powered by Fortiz Global</div>
    </div>
  );
};

export default PolicyMetaViewer;

