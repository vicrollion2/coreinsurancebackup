
import DashboardLayout from '@components/layoutunderwriter';
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { API_BASE_URL } from '@utils/api';
import axios from 'axios';
import ReactPaginate from "react-paginate";
import { useRouter } from 'next/router';

// --- Utility Functions ---
const formatAmount = (value) => {
    if (value === null || value === undefined) return "N/A";
    const num = parseFloat(value);
    if (isNaN(num)) return "N/A";
    return `₦${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (date) => {
    if (!date) return "N/A";
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        return "Invalid Date";
    }
    return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// --- ManagePolicies Component ---
const ManagePolicies = () => {
    const router = useRouter();
    const [policies, setPolicies] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const itemsPerPage = 10;
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [authToken, setAuthToken] = useState(null);
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setAuthToken(storedToken);
        }
    }, []);

    useEffect(() => {
        const loadPolicies = async () => {
            if (!authToken) {
                setLoading(false);
                setError("Authentication token not found. Please log in.");
                return;
            }

            setLoading(true);
            setError(null);
            try {
                const response = await axios.get(`${API_BASE_URL}/underwriter/dashboard/paid-policies`, {
                    headers: {
                        'Authorization': `Bearer ${authToken}`,
                        'Accept': 'application/json',
                    }
                });

                if (
                    response.data &&
                    response.data.success &&
                    Array.isArray(response.data.active_policies_data)
                ) {
                    setPolicies(response.data.active_policies_data);
                } else {
                    console.error("Invalid API response format:", response.data);
                    setPolicies([]);
                    setError("Failed to load policies: Invalid data format.");
                }
            } catch (err) {
                console.error("Error fetching policies:", err);
                setError(err.response?.data?.message || "Error fetching policies. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        loadPolicies();
    }, [authToken]);

    const handleStartReinsuranceSession = async (policy) => {
        setLoading(true);
        setNotification(null);

        try {
            const requestBody = {
                policy_id: policy.policy_id,
            };

            const response = await axios.post(
                `${API_BASE_URL}/reinsurance-sessions/initial-create`,
                requestBody,
                {
                    headers: {
                        'Authorization': `Bearer ${authToken}`,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                }
            );

            const responseData = response.data;

            if (responseData.success) {
                setNotification({ type: "success", message: responseData.message || "Reinsurance session initiated successfully!" });

                setPolicies(prevPolicies =>
                    prevPolicies.map(p =>
                        p.policy_id === policy.policy_id
                            ? { ...p, reinsurance_session_id: responseData.session.id }
                            : p
                    )
                );

                router.push({
                    pathname: '/dashboard/underwriters/reinsurance/reinsurance-session',
                    query: {
                        policyId: policy.policy_id,
                        policyNumber: policy.policy_number,
                        businessClassId: policy.business_class_id,
                        businessClassName: policy.business_class_name,
                        categoryId: policy.category_id,
                        categoryName: policy.category_name,
                        subCategoryId: policy.sub_category_id,
                        subCategoryName: policy.sub_category_name,
                        specificCoverTypeId: policy.specific_cover_type_id,
                        specificCoverTypeName: policy.cover_details?.cover_name,
                        coverPrice: policy.cover_details?.price_from_cover,
                        coverPremium: policy.cover_details?.premium_from_cover,
                        sessionId: responseData.session.id,
                        session_id: responseData.session.session_id,
                        customerId: policy.customer?.id,
                        customerName: policy.customer?.name,
                        customerEmail: policy.customer?.email,
                        customerPhone: policy.customer?.phone,
                        customerUserType: policy.customer?.user_type,
                        agentId: policy.agent?.id,
                        agentName: policy.agent?.name,
                        agentEmail: policy.agent?.email,
                        agentPhone: policy.agent?.phone,
                        carDetails: typeof policy.car_details === 'string' ? policy.car_details : JSON.stringify(policy.car_details),
                    },
                });
            } else {
                setNotification({ type: "error", message: responseData.message || "Failed to initiate reinsurance session." });
                if (responseData.errors) {
                    console.error("Backend validation errors:", responseData.errors);
                }
            }
        } catch (err) {
            console.error("Error initiating reinsurance session:", err);
            setNotification({
                type: "error",
                message: err.response?.data?.message || "An error occurred while initiating the reinsurance session. Please check your network or try again."
            });
        } finally {
            setLoading(false);
        }
    };

    const handleViewReinsuranceSession = (policyId) => {
        const policyToView = policies.find(p => p.policy_id === policyId);
        if (policyToView && policyToView.reinsurance_session_id) {
            router.push(`/dashboard/underwriters/reinsurance/view-reinsurance?policyId=${policyId}&reinsuranceSessionId=${policyToView.reinsurance_session_id}`);
        } else {
            setNotification({ type: "error", message: "Reinsurance session ID not found for this policy. Please try initiating a new session if it does not exist." });
        }
    };

    const filteredPolicies = policies.filter((policy) => {
        const searchString = searchQuery.toLowerCase();
        const customerName = policy.customer?.name || "N/A";
        const agentFullName = policy.agent?.name || "N/A";
        const businessClassName = policy.business_class_name || "N/A";
        const categoryName = policy.category_name || "N/A";
        const subCategoryName = policy.sub_category_name || "N/A";
        const specificCoverTypeName = policy.specific_cover_type_name || "N/A";
        const policyNumber = policy.policy_number || "N/A";
        const policyStatus = policy.policy_underwriting_status || "N/A";
        const assuranceTypes = Array.isArray(policy.assurance_types) ? policy.assurance_types.join(" ") : "N/A";

        const policyValues = [
            customerName,
            agentFullName,
            policyNumber,
            businessClassName,
            categoryName,
            subCategoryName,
            specificCoverTypeName,
            policy.cover_details?.price_from_cover?.toString(),
            policy.cover_details?.premium_from_cover?.toString(),
            policyStatus,
            policy.customer?.user_type,
            assuranceTypes,
            policy.naicom_no,
            formatAmount(policy.sum_assured),
            formatAmount(policy.premium),
            formatAmount(policy.total_price),
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return policyValues.includes(searchString);
    });

    const paginatedPolicies = filteredPolicies.slice(
        currentPage * itemsPerPage,
        (currentPage + 1) * itemsPerPage
    );

    const pathParts = typeof window !== "undefined" ? window.location.pathname.split("/").filter(Boolean) : [];
    const modulePath =
        pathParts[0] === "dashboard" && pathParts.length > 1
            ? `/${pathParts[0]}/${pathParts[1]}`
            : pathParts[0] === "dashboard"
                ? `/${pathParts[0]}`
                : "";

    return (
        <DashboardLayout>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-3 font-bold text-xl">Reinsurance</h2>
                    <div className="mb-3">
                        <strong>Total Active Policies: {filteredPolicies.length}</strong>
                    </div>

                    {notification && (
                        <div
                            className={`mb-4 px-4 py-2 rounded ${
                                notification.type === "success"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                            }`}
                        >
                            {notification.message}
                        </div>
                    )}

                    <div className="card shadow-lg rounded-lg p-4 mb-4">
                        <div className="mb-3">
                            <label className="block text-sm font-semibold">Search by</label>
                            <input
                                type="text"
                                className="form-control w-full mt-1"
                                placeholder="Search by Customer, Agent, Policy No, Cover Type, Amount, Assurance Types..."
                                value={searchQuery}
                                onChange={(e) => setCurrentPage(0) || setSearchQuery(e.target.value)}
                            />
                        </div>
                        <hr className="my-3 border-gray-300" />
                    </div>

                    <div className="card shadow-lg rounded-lg mt-4">
                        <div className="card-datatable table-responsive">
                            <table className="datatables-policies table table-hover">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th>#</th>
                                        <th>Policy No</th>
                                        <th>Customer</th>
                                        <th>Agent</th>
                                        <th>Coverage Type</th>
                                        <th>Sum Assured</th>
                                        <th>Premium</th>
                                        <th>Total Price</th>
                                        <th>Policy Created Date</th>
                                        <th>User Type</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="12" className="text-center text-gray-500 py-4">
                                                Loading policies...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="12" className="text-center text-red-500 py-4">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : paginatedPolicies.length > 0 ? (
                                        paginatedPolicies.map((policy, index) => {
                                            const customerName = policy.customer?.name || "N/A";
                                            const agentFullName = policy.agent?.name || "N/A";
                                            const policyNumber = policy.policy_number || "N/A";
                                            const policyStatus = policy.policy_underwriting_status || "N/A";

                                            let fullCoverageType = policy.business_class_name;
                                            if (policy.category_name && policy.category_name !== 'N/A') {
                                                fullCoverageType += ` > ${policy.category_name}`;
                                            }
                                            if (policy.sub_category_name && policy.sub_category_name !== 'N/A') {
                                                fullCoverageType += ` > ${policy.sub_category_name}`;
                                            }
                                            if (policy.specific_cover_type_name && policy.specific_cover_type_name !== 'N/A') {
                                                fullCoverageType += ` > ${policy.specific_cover_type_name}`;
                                            }

                                            return (
                                                <tr key={policy.policy_id}>
                                                    <td>{currentPage * itemsPerPage + index + 1}</td>
                                                    <td>{policyNumber}</td>
                                                    <td>
                                                        {policy.customer && policy.customer.id ? (
                                                            <Link
                                                                href={`${modulePath}/customers/${policy.customer.id}?customerId=${policy.customer.id}`}
                                                                passHref
                                                                legacyBehavior
                                                            >
                                                                <a className="text-blue-500 hover:underline cursor-pointer">
                                                                    {customerName}
                                                                </a>
                                                            </Link>
                                                        ) : (
                                                            customerName
                                                        )}
                                                    </td>
                                                    <td>
                                                        {policy.agent && policy.agent.id ? (
                                                            <Link
                                                                href={`${modulePath}/agents/${policy.agent.id}`}
                                                                passHref
                                                                legacyBehavior
                                                            >
                                                                <a className="text-blue-500 hover:underline cursor-pointer">
                                                                    {agentFullName}
                                                                </a>
                                                            </Link>
                                                        ) : (
                                                            agentFullName
                                                        )}
                                                    </td>
                                                    <td>{fullCoverageType}</td>
                                                    <td>{formatAmount(policy.sum_assured)}</td>
                                                    <td>{formatAmount(policy.premium)}</td>
                                                    <td>{formatAmount(policy.total_price)}</td>
                                                    <td>{formatDate(policy.policy_created_at)}</td>
                                                    <td>{policy.customer ? policy.customer.user_type : "N/A"}</td>
                                                    <td>
                                                        <span
                                                            className={`badge ${
                                                                policyStatus === "approved"
                                                                    ? "bg-success"
                                                                    : policyStatus === "pending"
                                                                        ? "bg-warning"
                                                                        : policyStatus === "active"
                                                                            ? "bg-primary"
                                                                            : "bg-danger"
                                                            }`}
                                                        >
                                                            {policyStatus}
                                                        </span>
                                                    </td>
                                                    <td className="flex items-center space-x-2">
                                                        <Link
                                                            href={`policydetails?policyNo=${policy.policy_number}`}
                                                            passHref
                                                            legacyBehavior
                                                        >
                                                            <a title="View Policy Details">
                                                                <FaEye className="text-blue-500 cursor-pointer text-lg" />
                                                            </a>
                                                        </Link>

                                                        {policy.reinsurance_session_id ? (
                                                            <button
                                                                onClick={() => handleViewReinsuranceSession(policy.policy_id)}
                                                                className="btn btn-sm btn-info ml-2"
                                                                title="View Reinsurance Session"
                                                            >
                                                                View Reinsurance Session
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleStartReinsuranceSession(policy)}
                                                                className="btn btn-sm btn-primary ml-2"
                                                                title="Start Reinsurance Session"
                                                            >
                                                                Start Reinsurance
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="12" className="text-center text-gray-500 py-4">
                                                No active policies found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {filteredPolicies.length > itemsPerPage && (
                        <div className="mt-4 flex justify-center">
                            <ReactPaginate
                                previousLabel={"← Previous"}
                                nextLabel={"Next →"}
                                pageCount={Math.ceil(filteredPolicies.length / itemsPerPage)}
                                onPageChange={({ selected }) => setCurrentPage(selected)}
                                containerClassName={"pagination flex space-x-2"}
                                pageClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                                activeClassName={"bg-blue-500 text-white"}
                                previousClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                                nextClassName={"px-3 py-1 border rounded-md cursor-pointer"}
                            />
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ManagePolicies;
