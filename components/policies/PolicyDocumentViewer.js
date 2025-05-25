import { useState, useEffect, useMemo } from 'react';
import { API_BASE_URL } from "@utils/api";
import { format } from 'date-fns';
import { useRouter } from 'next/router';
import Image from 'next/image';

const PolicyDocumentViewer = ({ policyId }) => {
    const [policyData, setPolicyData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const router = useRouter();

    useEffect(() => {
        if (policyId) fetchPolicyDetails(policyId);
    }, [policyId]);

    const fetchPolicyDetails = async (id) => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication token not found.');
                setLoading(false);
                return;
            }

            const response = await fetch(`${API_BASE_URL}/policy-purchases/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                setError(`Failed to fetch policy details: ${errorData.message || response.statusText}`);
                setLoading(false);
                return;
            }

            const data = await response.json();
            setPolicyData(data);
            setLoading(false);
        } catch (err) {
            setError(`An unexpected error occurred: ${err.message}`);
            setLoading(false);
        }
    };

    const parsedPolicyDetails = useMemo(() => {
        if (policyData?.policy_details) {
            try {
                return JSON.parse(policyData.policy_details);
            } catch (e) {
                console.error("Error parsing policy details:", e);
                return [];
            }
        }
        return [];
    }, [policyData?.policy_details]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
    };

    const userNameOrCompany = useMemo(() => {
        if (policyData?.user?.firstname) {
            return `${policyData.user.firstname} ${policyData.user.lastname || ''}`.trim();
        }
        return policyData?.user?.company_name || 'Policy Holder';
    }, [policyData?.user]);

    if (loading) return <div className="p-3 text-center">Loading...</div>;
    if (error) return <div className="p-3 bg-red-100 text-red-700 rounded">{error}</div>;
    if (!policyData) return <div className="p-3 text-gray-500">Policy not found.</div>;

    return (
       
        <div className="max-w-4xl mx-auto bg-white shadow-md rounded-md p-4 font-sans leading-relaxed">
            {/* Back Button and Logo */}
            <div className="flex flex-col items-center mb-2">
                <div className="w-full flex justify-start">
                    <button onClick={() => router.back()} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-3 rounded text-sm focus:outline-none focus:shadow-outline">
                        Back
                    </button>
                </div>
                <div className="mt-1">
                    <Image src="/assets/img/FGI_Logo.jpg" alt="Company Logo" width={80} height={50} /> {/* Replace with your actual logo path */}
                </div>
            </div>

          

            {/* Company Details */}
            <div className="text-right text-xs text-gray-600 mb-2">
                Issued by: <strong className="font-semibold">Fortiz Global</strong><br />
                Victoria Island, Lagos.
            </div>

            {/* Header Section */}
            <div className="mb-6 text-center">
                <div className="text-lg font-semibold text-gray-800 mb-1">{policyData?.policy_no}</div>
                <h1 className="text-2xl font-bold text-indigo-700">{userNameOrCompany}</h1>
            </div>

            {/* Product Description */}
            <div className="mb-4">
                <h3 className="text-md font-semibold text-gray-800 mb-1">Product Information</h3>
                <p className="text-xs text-gray-700">{policyData?.product?.description || 'No description available.'}</p>
            </div>

            {/* Policy Overview */}
            <div className="grid grid-cols-2 gap-4 text-xs text-gray-700 mb-6">
                <div><strong className="text-gray-800">Product:</strong> {policyData?.product?.name}</div>
                <div><strong className="text-gray-800">Cover:</strong> {policyData?.cover?.cover_type}</div>
                <div><strong className="text-gray-800">Start:</strong> {format(new Date(policyData.start_date), 'yyyy-MM-dd')}</div>
                <div><strong className="text-gray-800">End:</strong> {format(new Date(policyData.end_date), 'yyyy-MM-dd')}</div>
                <div><strong className="text-gray-800">Premium:</strong> {formatCurrency(parseFloat(policyData.premium))}</div>
                <div><strong className="text-gray-800">Cover Price:</strong> {formatCurrency(parseFloat(policyData.cover_price))}</div>
                <div><strong className="text-gray-800">Status:</strong> <span className={`font-semibold ${policyData.status === 'active' ? 'text-green-500' : policyData.status === 'expired' ? 'text-red-500' : 'text-yellow-500'}`}>{policyData.status?.toUpperCase()}</span></div>
            </div>

            {/* Vehicle Details */}
            {parsedPolicyDetails.length > 0 && (
                <div className="mb-6">
                    <h4 className="text-lg font-semibold border-b pb-1 mb-3 text-gray-800">Vehicle Details</h4>
                    <div className="overflow-x-auto rounded-md shadow-sm">
                        <table className="table table-sm table-bordered">
                            <thead className="thead-light">
                                <tr>
                                    {Object.keys(parsedPolicyDetails[0])
                                        .filter(key => key !== 'id' && key !== 'policyNumber' && key !== 'insurer')
                                        .map(key => (
                                            <th key={key} className="text-xs">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</th>
                                        ))}
                                </tr>
                            </thead>
                            <tbody>
                                {parsedPolicyDetails.map((detail, index) => (
                                    <tr key={index}>
                                        {Object.keys(detail)
                                            .filter(key => key !== 'id' && key !== 'policyNumber' && key !== 'insurer')
                                            .map((key, vIndex) => (
                                                <td key={vIndex} className="text-xs">{detail[key]}</td>
                                            ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Transaction Details */}
            {policyData?.transactions && policyData.transactions.length > 0 && (
                <div className="mb-6">
                    <h4 className="text-lg font-semibold border-b pb-1 mb-3 text-gray-800">Transaction Details</h4>
                    <div className="overflow-x-auto rounded-md shadow-sm">
                        <table className="table table-sm table-bordered">
                            <thead className="thead-light">
                                <tr>
                                    <th className="text-xs">Reference</th>
                                    <th className="text-xs">Amount</th>
                                    <th className="text-xs">Status</th>
                                    <th className="text-xs">Method</th>
                                    <th className="text-xs">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {policyData.transactions.map(transaction => (
                                    <tr key={transaction.id}>
                                        <td className="text-xs">{transaction.transaction_ref}</td>
                                        <td className="text-xs">{formatCurrency(parseFloat(transaction.amount))}</td>
                                        <td className="text-xs">{transaction.payment_status?.toUpperCase()}</td>
                                        <td className="text-xs">{transaction.method?.toUpperCase()}</td>
                                        <td className="text-xs">{format(new Date(transaction.created_at), 'yyyy-MM-dd HH:mm')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 mt-6">
                Powered by Fortiz Global
            </div>
        </div>
      
    );
};

export default PolicyDocumentViewer;