import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "@utils/api";
import { useRouter } from 'next/navigation';

const formatAmount = (value) => {
    if (!value) return "N/A";
    const num = parseFloat(value);
    if (isNaN(num)) return "N/A";
    return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (date) => {
    if (!date) return "N/A";
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const AgentCommissionDetailsCard = ({ agentId }) => {

    const [paidCommissions, setPaidCommissions] = useState([]);
    const [pendingCommissions, setPendingCommissions] = useState([]);
    const [agentName, setAgentName] = useState('');
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const router = useRouter();
    const [showPaymentModal, setShowPaymentModal] = useState(false); // Add state for modal visibility
    const [selectedCommissionId, setSelectedCommissionId] = useState(null); // To store the selected commission ID
    const [paymentMethod, setPaymentMethod] = useState('');
    const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
        console.log("Token set:", storedToken);
    }, []);

    useEffect(() => {
        if (!agentId || !token) {
            console.log("agentId or token is missing. agentId:", agentId, "token:", token);
            if (!agentId) {
                setError("Agent ID is missing");
            }
            if (!token) {
                setError("Token is missing");
            }
            setLoading(false);
            return;
        }

        const fetchAgentCommissionDetails = async () => {
            setLoading(true);
            setError(null);
            console.log("Fetching commission details for agent:", agentId);
            try {
                const response = await fetch(`${API_BASE_URL}/allagent/commissions`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    const message = `HTTP error! status: ${response.status}`;
                    setError(message);
                    console.error(message);
                    setLoading(false);
                    console.log("Fetch failed:", message);
                    return;
                }

                const data = await response.json();
                console.log("API response:", data);

                if (data && Array.isArray(data.agent_commissions)) {
                    const agentData = data.agent_commissions.find(agent => String(agent.agent_id) === agentId);
                    if (agentData) {
                        setAgentName(`${agentData.agent_firstname} ${agentData.agent_lastname}`);
                        setPaidCommissions(agentData.paid_commissions || []);
                        setPendingCommissions(agentData.pending_commissions || []);
                        console.log("Agent data found:", agentData);
                    } else {
                        setError("Agent details not found.");
                        setLoading(false);
                        console.log("Agent details not found");
                    }
                } else {
                    setError("Invalid API response format.");
                    setLoading(false);
                    console.log("Invalid API response format");
                }
            } catch (error) {
                console.error("Error fetching agent commission details:", error);
                setError("Failed to fetch agent commission details.");
                setLoading(false);
                console.log("Error fetching data:", error);
            } finally {
                setLoading(false);
                console.log("Fetch completed");
            }
        };

        fetchAgentCommissionDetails();
    }, [agentId, token]);

    const handlePayCommission = (commissionId) => {
        console.log("handlePayCommission called with commissionId:", commissionId);
        setSelectedCommissionId(commissionId); // Store the commission ID
        setShowPaymentModal(true); // Show the modal
    };

    const confirmPayment = async () => {
      if (!token || !selectedCommissionId || !paymentMethod) {
          setError("Token, Commission ID, and Payment Method are required.");
          return;
      }
        console.log("confirmPayment with commissionId:", selectedCommissionId, "paymentMethod:", paymentMethod, "paymentDate", paymentDate);

      try {
          const response = await fetch(`${API_BASE_URL}/agent/commissions/${selectedCommissionId}/pay`, {
              method: 'POST',
              headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                  payment_method: paymentMethod,
                  payment_date: paymentDate
              }),
          });

          if (response.ok) {
              // Refresh the commission data after successful payment
                const fetchAgentCommissionDetails = async () => {
                    setLoading(true);
                    setError(null);
                    console.log("Fetching commission details for agent:", agentId);
                    try {
                        const response = await fetch(`${API_BASE_URL}/allagent/commissions`, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        });

                        if (!response.ok) {
                            const message = `HTTP error! status: ${response.status}`;
                            setError(message);
                            console.error(message);
                            setLoading(false);
                            console.log("Fetch failed:", message);
                            return;
                        }

                        const data = await response.json();
                        console.log("API response:", data);

                        if (data && Array.isArray(data.agent_commissions)) {
                            const agentData = data.agent_commissions.find(agent => String(agent.agent_id) === agentId);
                            if (agentData) {
                                setAgentName(`${agentData.agent_firstname} ${agentData.agent_lastname}`);
                                setPaidCommissions(agentData.paid_commissions || []);
                                setPendingCommissions(agentData.pending_commissions || []);
                                console.log("Agent data found:", agentData);
                            } else {
                                setError("Agent details not found.");
                                setLoading(false);
                                console.log("Agent details not found");
                            }
                        } else {
                            setError("Invalid API response format.");
                            setLoading(false);
                            console.log("Invalid API response format");
                        }
                    } catch (error) {
                        console.error("Error fetching agent commission details:", error);
                        setError("Failed to fetch agent commission details.");
                        setLoading(false);
                        console.log("Error fetching data:", error);
                    } finally {
                        setLoading(false);
                        console.log("Fetch completed");
                    }
                };
              fetchAgentCommissionDetails();
              setShowPaymentModal(false); // Close the modal after successful payment.
              setSelectedCommissionId(null);
              setPaymentMethod('');
              setPaymentDate(new Date().toISOString().split('T')[0]);
              alert('Payment successful!');
          } else {
              const errorData = await response.json();
              console.error("Error paying commission:", errorData);
              setError(`Error paying commission: ${errorData.message || 'Something went wrong'}`);
              alert(`Error paying commission: ${errorData.message || 'Something went wrong'}`);
          }
      } catch (error) {
          console.error("Error paying commission:", error);
          setError('Failed to pay commission.');
          alert('Failed to pay commission.');
      }
  };

    const handlePolicyClick = (policyNo) => {

     if (typeof window !== 'undefined') {
    const segments = window.location.pathname.split('/');
    // Get first 3 segments: ['', 'admin', 'dashboard'] → '/admin/dashboard'
    const basePath = `/${segments[1]}/${segments[2]}`;
    
    router.push(`${basePath}/policy/policydetails?policyNo=${policyNo}`);
  }

    };

    if (loading) {
        return <div>Loading commission details...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    if (!paidCommissions && !pendingCommissions) {
        return <div>No commissions to display.</div>;
    }

    return (
        <div className="mt-4">
            <h3 className="mb-3 font-semibold text-lg">{agentName} Commission Details</h3>

            {<div className="card shadow-lg rounded-lg mb-4">
                <h5 className="card-header">Paid Commissions</h5>
                <div className="card-body">
                    {paidCommissions && paidCommissions.length > 0 ? (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Policy No</th>
                                        <th>Commission Amount</th>
                                        <th>Paid At</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paidCommissions.map((commission) => (
                                        <tr key={commission.policy_no}>
                                            <td
                                                className="cursor-pointer text-blue-600 hover:text-blue-800"
                                                onClick={() => handlePolicyClick(commission.policy_no)}
                                            >
                                                {commission.policy_no}
                                            </td>
                                            <td>{formatAmount(commission.commission_amount)}</td>
                                            <td>{formatDate(commission.paid_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p>No paid commissions yet.</p>
                    )}
                </div>
            </div>}

            {<div className="card shadow-lg rounded-lg">
                <h5 className="card-header">Pending Commissions</h5>
                <div className="card-body">
                    {pendingCommissions && pendingCommissions.length > 0 ? (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Policy No</th>
                                        <th>Commission Amount</th>
                                        <th>Pending Since</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingCommissions.map((commission) => (
                                        <tr key={commission.policy_no}>
                                            <td className="cursor-pointer text-blue-600 hover:text-blue-800"
                                                onClick={() => handlePolicyClick(commission.policy_no)}>
                                                {commission.policy_no}
                                            </td>
                                            <td>{formatAmount(commission.commission_amount)}</td>
                                            <td>{formatDate(commission.transaction_date)}</td>
                                            <td>
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    onClick={() => handlePayCommission(commission.id)} // Pass commission.id
                                                >
                                                    Pay
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p>No pending commissions.</p>
                    )}
                </div>
            </div>}
            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="modal" style={{ display: 'block' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Process Payment</h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setShowPaymentModal(false)}
                                    style={{
                                        position: 'absolute',
                                        top: '0.5rem',
                                        right: '1rem',
                                        padding: 0,
                                        cursor: 'pointer',
                                        border: 'none',
                                        fontSize: '1.5rem',
                                        lineHeight: 1,
                                    }}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <div className="modal-body">
                                <form>
                                    <div className="form-group mt-4">
                                        <label htmlFor="paymentMethod">Method of Payment</label>
                                        <select
                                            className="form-control"
                                            id="paymentMethod"
                                            value={paymentMethod}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            required
                                        >
                                            <option value="">Select Method</option>
                                            <option value="Cash">Cash</option>
                                            <option value="Transfer">Transfer</option>
                                             <option value="Others">Others</option>
                                        </select>
                                    </div>
                                     <div className="form-group mt-4">
                                        <label htmlFor="paymentDate">Payment Date</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            id="paymentDate"
                                            value={paymentDate}
                                            onChange={(e) => setPaymentDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                </form>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>
                                    Cancel
                                </button>
                                <button type="button" className="btn btn-primary" onClick={confirmPayment}>
                                    Process Payment
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AgentCommissionDetailsCard;
