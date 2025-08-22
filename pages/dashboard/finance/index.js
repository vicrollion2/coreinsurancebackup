import DashboardFinance from '@components/layoutfinance'; // Adjust the path if necessary
import { PoliciesOverviewCard } from '@components/policies/policycard'; 
import { PoliciesVsClaimsChart } from '@components/policies/policyclaimchart';
import { UsersPerformanceCard } from '@components/policies/usersperformance';
import ClaimsTable from '@components/claims/claimstable';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FaCircle, FaFileInvoiceDollar } from 'react-icons/fa'; // Added FaFileInvoiceDollar icon
import FinanceClaims from '@components/finance/FinanceClaims';

import { fetchData, API_BASE_URL } from "@utils/api";
import { formatAmount } from '@components/formatAmount'; 
import axios from 'axios'; // Import axios for direct API calls

const Index = () => {
    const [totalPolicies, setTotalPolicies] = useState(0);
    const [department, setDepartment] = useState(null); // Department state in FinanceDashboard
    const [totalNewTransactions, setTotalNewTransactions] = useState(0);
    const [totalPremium, setTotalPremium] = useState(0);
    const [timeFramed, setTimeFramed] = useState("this_week"); // Default to this week
    const [loading, setLoading] = useState(false);
    const [timeframe, setTimeframe] = useState('Today');
    const [departmentData, setDepartmentData] = useState('This Month');
    const [simplifiedTransactionsForCard, setSimplifiedTransactionsForCard] = useState({
        expired: [],
        expiring: [],
        newPolicies: [],
    });

    const [commissionSummary, setCommissionSummary] = useState({
        pending: 0,
        processing: 0,
        paid: 0,
    });

    const [filteredTransactions, setFilteredTransactions] = useState({
        expired: [],
        expiring: [],
        newPolicies: [],
    });

    const timeFrames = {
        this_week: "This Week",
        this_month: "This Month",
        last_week: "Last Week",
        this_year: "This Year",
    };

    const [selectedMonth, setSelectedMonth] = useState('Jan');
    const [claims, setClaims] = useState([]);
    const [filter, setFilter] = useState("This Month");
    const [products, setProducts] = useState([]);
    const [departmente, setDepartmente] = useState(null);
    const [authToken, setAuthToken] = useState(null); // State for auth token

    // NEW STATE: For reinsurance invoices
    const [reinsuranceInvoices, setReinsuranceInvoices] = useState([]);
    const [loadingInvoices, setLoadingInvoices] = useState(true);
    const [invoiceError, setInvoiceError] = useState(null);

    useEffect(() => {
        const storedDepartment = localStorage.getItem('department');
        if (storedDepartment) {
            setDepartmente(storedDepartment);
        }
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            setAuthToken(storedToken);
        }
    }, []);

    // Fetch Reinsurance Invoices
    useEffect(() => {
        const fetchReinsuranceInvoices = async () => {
            if (!authToken) {
                setLoadingInvoices(false);
                setInvoiceError("Authentication token not found. Please log in.");
                return;
            }

            setLoadingInvoices(true);
            setInvoiceError(null);
            try {
                const response = await axios.get(`${API_BASE_URL}/reinsurance-invoices`, {
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });
                setReinsuranceInvoices(response.data);
            } catch (err) {
                console.error("Error fetching reinsurance invoices:", err.response ? err.response.data : err.message);
                setInvoiceError(`Failed to fetch reinsurance invoices: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoadingInvoices(false);
            }
        };

        if (authToken) {
            fetchReinsuranceInvoices();
        }
    }, [authToken]);


    // Beautiful icons list
    const beautifulIcons = [
        "ri-gift-line",
        "ri-car-line",
        "ri-home-line",
        "ri-shopping-bag-3-line",
        "ri-heart-line",
        "ri-shield-keyhole-line",
        "ri-trophy-line",
        "ri-money-dollar-circle-line",
    ];

    const backgroundColors = [
        "bg-label-primary",
        "bg-label-info",
        "bg-label-success",
        "bg-label-warning",
        "bg-label-secondary",
        "bg-label-danger",
    ];

    const handleDropdownChange = (timeFrame) => {
        setTimeFrame(timeFrame);
    };

    const handleMonthChange = (month) => {
        setSelectedMonth(month);
    };

    const data = [
        { name: 'Jan', Policies: 120, Claims: 80 },
        { name: 'Feb', Policies: 150, Claims: 90 },
        { name: 'Mar', Policies: 180, Claims: 100 },
        { name: 'Apr', Policies: 130, Claims: 85 },
        { name: 'May', Policies: 170, Claims: 110 },
        { name: 'Jun', Policies: 200, Claims: 120 },
    ];

    const datas = [
        { name: 'Jan', value: 4000, type: 'Disbursed' },
        { name: 'Jan', value: 2400, type: 'Pending' },
        { name: 'Feb', value: 3000, type: 'Disbursed' },
        { name: 'Feb', value: 1398, type: 'Pending' },
        { name: 'Mar', value: 2000, type: 'Disbursed' },
        { name: 'Mar', value: 9800, type: 'Pending' },
        { name: 'Apr', value: 2780, type: 'Disbursed' },
        { name: 'Apr', value: 3908, type: 'Pending' },
        { name: 'May', value: 1890, type: 'Disbursed' },
        { name: 'May', value: 4800, type: 'Pending' },
        { name: 'Jun', value: 2390, type: 'Disbursed' },
        { name: 'Jun', value: 3800, type: 'Pending' },
    ];

    const filteredData = datas.filter((entry) => entry.name === selectedMonth);

    const COLORS = ['#0088FE', '#FFBB28'];

    const [policyType, setPolicyType] = useState('individual'); // Default to Individual

    const handlePolicyTypeChange = (type) => {
        setPolicyType(type);
    };


    useEffect(() => {
        const fetchTransactions = async () => {
            const storedDepartment = localStorage.getItem('department');
            if (storedDepartment) {
                setDepartment(storedDepartment);
            }
            if (!authToken) { // Ensure auth token is available before fetching transactions
                setLoading(false);
                return;
            }

            try {
                const response = await fetchData(`transactions?filter=${timeFramed}`, authToken); // Pass authToken
                const data = response;

                setTotalPolicies(data.total_policies);
                setTotalPremium(data.total_premium);
                setTotalNewTransactions(data.total_new_transactions);

                setFilteredTransactions(data.filtered_transactions);

                const today = new Date();
                const oneMonthFromNow = new Date();
                oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

                const expiredSimplified = [];
                const expiringSimplified = [];
                const newPoliciesSimplified = [];

                data.filtered_transactions.forEach((txn) => {
                    const createdDate = new Date(txn.created_at);
                    const expiryDate = new Date(createdDate);
                    expiryDate.setFullYear(expiryDate.getFullYear() + 1);

                    const simplified = {
                        fullName: `${txn.policy_purchase?.user?.firstname || ''} ${txn.policy_purchase?.user?.lastname || ''}`,
                        policyType: txn.policy_purchase?.product?.parent?.name || 'N/A',
                        date: txn.created_at,
                        sender: txn.policy_purchase?.user?.firstname || 'Sender Name',
                        receiver: txn.policy_purchase?.user?.lastname || 'Receiver Name',
                        senderAddress: txn.policy_purchase?.user?.address || 'Sender Address',
                        receiverAddress: txn.policy_purchase?.user?.address || 'Receiver Address',
                    };

                    if (expiryDate < today) {
                        expiredSimplified.push(simplified);
                    } else if (expiryDate <= oneMonthFromNow) {
                        expiringSimplified.push(simplified);
                    } else {
                        newPoliciesSimplified.push(simplified);
                    }
                });

                setSimplifiedTransactionsForCard({
                    expired: expiredSimplified,
                    expiring: expiringSimplified,
                    newPolicies: newPoliciesSimplified,
                });

                if (Array.isArray(data.filtered_products)) {
                    const updatedProducts = data.filtered_products.map((product, index) => ({
                        ...product,
                        icon: product.icon || beautifulIcons[index % beautifulIcons.length],
                        bg: product.bg || backgroundColors[index % backgroundColors.length],
                    }));
                    setProducts(updatedProducts);
                } else {
                    setProducts([]);
                }

                let pendingCommission = 0;
                let processingCommission = 0;
                let paidCommission = 0;

                data.filtered_transactions.forEach((txn) => {
                    if (txn.agent_commissions && Array.isArray(txn.agent_commissions)) {
                        txn.agent_commissions.forEach((commission) => {
                            if (commission.status === 'pending') {
                                pendingCommission += parseFloat(commission.commission_amount || 0);
                            } else if (commission.status === 'processing') {
                                processingCommission += parseFloat(commission.commission_amount || 0);
                            } else if (commission.status === 'paid') {
                                paidCommission += parseFloat(commission.commission_amount || 0);
                            }
                        });
                    }
                });

                setCommissionSummary({
                    pending: pendingCommission,
                    processing: processingCommission,
                    paid: paidCommission,
                });

            } catch (error) {
                console.error("Error fetching transaction data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (authToken) { // Only fetch transactions if auth token is available
            fetchTransactions();
        }
    }, [timeFramed, authToken]);


    // Calculate total agent commissions directly
    const totalAgentCommissions = Array.isArray(filteredTransactions)
        ? filteredTransactions.reduce((sum, txn) => {
            if (Array.isArray(txn.agent_commissions)) {
                return sum + txn.agent_commissions.reduce((commissionSum, commission) => {
                    return commissionSum + parseFloat(commission.commission_amount || 0);
                }, 0);
            }
            return sum;
        }, 0)
        : 0;

    const [claimsPeriod, setClaimsPeriod] = useState("This Year");
    const [claimsData, setClaimsData] = useState({
        "Daily": "0",
        "Weekly": "0",
        "This Month": "0",
        "This Year": "0"
    });

    const [claimValuesPeriod, setClaimValuesPeriod] = useState("This Year");
    const [claimValues, setClaimValues] = useState({
        "Daily": "0",
        "Weekly": "0",
        "This Month": "0",
        "This Year": "0"
    });

    const getPoliciesSoldCount = () => {
        return policies[policyType].length; // Return the number of policies for the selected type
    };

    const icons = {
        OilAndGas: 'ri-gas-station-line',
        Education: 'ri-book-line',
        Banking: 'ri-bank-line',
        Marketing: 'ri-bill-line',
        IT: 'ri-computer-line',
        HR: 'ri-user-line',
    };

    const handleTimeframeChange = (newTimeframe) => {
        setTimeframe(newTimeframe);
        // setDepartmentData(getDataForTimeframe(newTimeframe)); // Assuming getDataForTimeframe exists
    };

    useEffect(() => {
        // Example of dynamic data fetching (replace this with an actual API call)
        setClaims((prevClaims) =>
            prevClaims.map((claim) => ({
                ...claim,
            }))
        );
    }, []);


    return (
        <DashboardFinance>
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="row g-6 mb-6">
                    <div className="col-lg-6">
                        <div className="card h-100">
                            {departmente == 'Finance' ? (
                                <div className="card-header">
                                    <div className="d-flex justify-content-between">
                                        <h5 className="mb-1">Commissions & Policies</h5>
                                        <div className="dropdown">
                                            <button
                                                className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                                                type="button"
                                                id="salesOverview"
                                                data-bs-toggle="dropdown"
                                                aria-haspopup="true"
                                                aria-expanded="false"
                                            >
                                                <i className="ri-more-2-line ri-20px"></i>
                                            </button>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                {Object.entries(timeFrames).map(([key, label]) => (
                                                    <a
                                                        className="dropdown-item"
                                                        href="#"
                                                        key={key}
                                                        onClick={() => setTimeFramed(key)}
                                                    >
                                                        {label}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="card-body d-flex justify-content-between flex-wrap gap-4">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="avatar">
                                                <div className="avatar-initial bg-label-primary rounded">
                                                    <i className="ri-user-star-line ri-24px"></i>
                                                </div>
                                            </div>
                                            <div className="card-info">
                                                <h5 className="mb-0">{formatAmount(commissionSummary.pending)}</h5>
                                                <p className="mb-0">Pending</p>
                                            </div>
                                        </div>
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="avatar">
                                                <div className="avatar-initial bg-label-warning rounded">
                                                    <i className="ri-pie-chart-2-line ri-24px"></i>
                                                </div>
                                            </div>
                                            <div className="card-info">
                                                <h5 className="mb-0">{formatAmount(commissionSummary.processing)}</h5>
                                                <p className="mb-0">Processing</p>
                                            </div>
                                        </div>
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="avatar">
                                                <div className="avatar-initial bg-label-info rounded">
                                                    <i className="ri-arrow-left-right-line ri-24px"></i>
                                                </div>
                                            </div>
                                            <div className="card-info">
                                                <h5 className="mb-0">{formatAmount(commissionSummary.paid)}</h5>
                                                <p className="mb-0">Paid</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            ) : (
                                <div className="card-header">
                                    <div className="d-flex justify-content-between">
                                        <h5 className="mb-1">Policies Sold</h5>
                                        <div className="dropdown">
                                            <button
                                                className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                                                type="button"
                                                id="salesOverview"
                                                data-bs-toggle="dropdown"
                                                aria-haspopup="true"
                                                aria-expanded="false"
                                            >
                                                <i className="ri-more-2-line ri-20px"></i>
                                            </button>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                {Object.entries(timeFrames).map(([key, label]) => (
                                                    <a
                                                        className="dropdown-item"
                                                        href="#"
                                                        key={key}
                                                        onClick={() => setTimeFramed(key)}
                                                    >
                                                        {label}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center card-subtitle">
                                        <div className="me-2">Total {totalNewTransactions} Transactions</div>
                                        <div className="d-flex align-items-center text-success">
                                            <p className="mb-0 fw-medium">{totalPolicies}</p>
                                            <i className="ri-arrow-up-s-line ri-20px"></i>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="card-body d-flex justify-content-between flex-wrap gap-4">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="avatar">
                                        <div className="avatar-initial bg-label-primary rounded">
                                            <i className="ri-user-star-line ri-24px"></i>
                                        </div>
                                    </div>
                                    <div className="card-info">
                                        <h5 className="mb-0">{totalPolicies}</h5>
                                        <p className="mb-0">Total Policies</p>
                                    </div>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="avatar">
                                        <div className="avatar-initial bg-label-warning rounded">
                                            <i className="ri-pie-chart-2-line ri-24px"></i>
                                        </div>
                                    </div>
                                    <div className="card-info">
                                        <h5 className="mb-0">{formatAmount(totalPremium)}</h5>
                                        <p className="mb-0">Total Premium</p>
                                    </div>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="avatar">
                                        <div className="avatar-initial bg-label-info rounded">
                                            <i className="ri-arrow-left-right-line ri-24px"></i>
                                        </div>
                                    </div>
                                    <div className="card-info">
                                        <h5 className="mb-0">{formatAmount(totalAgentCommissions)}</h5>
                                        <p className="mb-0">Total Commissions</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Total Claims Card */}
                    <div className="col-lg-3 col-sm-6">
                        <div className="card h-100">
                            <div className="row">
                                <div className="col-6">
                                    <div className="card-body">
                                        <div className="card-info mb-3 d-flex justify-content-between align-items-center">
                                            <h6 className="mb-2 text-nowrap">Total No of Claims</h6>
                                            <div className="dropdown">
                                                <button
                                                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                                                    type="button"
                                                    id="claimsDropdown"
                                                    data-bs-toggle="dropdown"
                                                    aria-haspopup="true"
                                                    aria-expanded="false">
                                                    <i className="ri-more-2-line ri-20px"></i>
                                                </button>
                                                <div className="dropdown-menu" aria-labelledby="claimsDropdown">
                                                    {Object.keys(claimsData).map((period) => (
                                                        <button key={period} className="dropdown-item" onClick={() => setClaimsPeriod(period)}>
                                                            {period}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="badge bg-label-primary rounded-pill lh-xs">{claimsPeriod}</div>
                                        <div className="d-flex align-items-center mt-3">
                                            <h4 className="mb-0 me-2">{claimsData[claimsPeriod]}</h4>
                                            <p className="mb-0 text-success"></p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-6 text-end d-flex align-items-end">
                                    <div className="card-body pb-0 pt-7">
                                        <img src="/assets/img/illustrations/card-ratings-illustration.png" alt="Ratings" className="img-fluid" width="95" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Claim Values Card */}
                    <div className="col-lg-3 col-sm-6">
                        <div className="card h-100">
                            <div className="row">
                                <div className="col-6">
                                    <div className="card-body">
                                        <div className="card-info mb-3 d-flex justify-content-between align-items-center">
                                            <h6 className="mb-2 text-nowrap">Total Claim Value</h6>
                                            <div className="dropdown">
                                                <button
                                                    className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                                                    type="button"
                                                    id="budgetDropdown"
                                                    data-bs-toggle="dropdown"
                                                    aria-haspopup="true"
                                                    aria-expanded="false">
                                                    <i className="ri-more-2-line ri-20px"></i>
                                                </button>
                                                <div className="dropdown-menu" aria-labelledby="budgetDropdown">
                                                    {Object.keys(claimValues).map((period) => (
                                                        <button key={period} className="dropdown-item" onClick={() => setClaimValuesPeriod(period)}>
                                                            {period}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="badge bg-label-success rounded-pill lh-xs">{claimValuesPeriod}</div>
                                        <div className="d-flex align-items-center mt-3">
                                            <h4 className="mb-0 me-2">{claimValues[claimValuesPeriod]}</h4>
                                            <div className="badge bg-label-danger rounded-pill lh-xs"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-6 text-end d-flex align-items-end">
                                    <div className="card-body pb-0 pt-7">
                                        <img src="/assets/img/illustrations/card-session-illustration.png" alt="Ratings" className="img-fluid" width="81" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
                        <div className="card h-100">
                            <div className="card-header d-flex justify-content-between">
                                <div>
                                    <h5 className="card-title mb-1">Product Performance</h5>
                                    <p className="card-subtitle mb-0">
                                        {timeFrames[timeFramed]}
                                    </p>
                                </div>
                                <div className="dropdown">
                                    <button
                                        className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                                        type="button"
                                        id="performanceFilter"
                                        data-bs-toggle="dropdown"
                                        aria-haspopup="true"
                                        aria-expanded="false"
                                    >
                                        {timeFrames[timeFramed]} <i className="ri-arrow-down-s-line ri-20px"></i>
                                    </button>
                                    <div className="dropdown-menu dropdown-menu-end">
                                        {Object.entries(timeFrames).map(([key, label]) => (
                                            <button
                                                key={key}
                                                className="dropdown-item"
                                                onClick={() => setTimeFramed(key)}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="card-body">
                                {loading ? (
                                    <p>Loading...</p>
                                ) : (
                                    <ul className="p-0 m-0">
                                        {products.map((product, index) => (
                                            <li className="d-flex mb-6 pb-1" key={index}>
                                                <Link href={`superadmin/product-performance/${product.product_id}`} className="d-flex align-items-center text-decoration-none w-100">
                                                    <div className="avatar flex-shrink-0 me-3">
                                                        <span className={`avatar-initial rounded-3 ${product.bg}`}>
                                                            <i className={`${product.icon} ri-24px`}></i>
                                                        </span>
                                                    </div>

                                                    <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                                                        <div className="me-2">
                                                            {product.grandparent_name && (
                                                                <small className="text-muted d-block">{product.grandparent_name}</small>
                                                            )}
                                                            {product.parent_name && (
                                                                <small className="text-muted d-block">{product.parent_name}</small>
                                                            )}
                                                            <small className="mb-0 fw-normal">{product.product_name}</small>
                                                            <small className={`fw-normal d-block ${product.trend === "up" ? "text-success" : "text-danger"}`}>
                                                                <i className={`ri-arrow-${product.trend}-s-line ri-24px`}></i>
                                                                {product.growth}
                                                            </small>
                                                        </div>
                                                        <div className="user-progress">
                                                            <h6 className="mb-0">{formatAmount(product.total_sales)}</h6>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>

                    <UsersPerformanceCard
                        fetchData={fetchData} // Pass your fetchData function
                        timeFramed={timeFramed} // Pass the current time frame state
                        timeframe={timeframe} // Pass the displayable time frame
                        timeFrames={timeFrames} // Pass the time frame options
                        formatAmount={formatAmount} // Pass your formatting function
                        setTimeFramed={setTimeFramed} // Pass the function to update the time frame
                    />

                    <PoliciesOverviewCard filteredTransactions={simplifiedTransactionsForCard} totalPolicies={totalPolicies} />

                </div>

                <div className="row g-6">
                    {filteredTransactions && <PoliciesVsClaimsChart filteredTransactions={filteredTransactions} />}

                    <div className="col-xl-6">
                        <div className="card h-100">
                            <div className="card-header">
                                <h5 className="card-title">Claims Overview</h5>
                                {/* Dropdown for Month Selector */}
                                <div className="dropdown">
                                    <button
                                        className="btn btn-secondary dropdown-toggle"
                                        type="button"
                                        id="monthSelector"
                                        data-bs-toggle="dropdown"
                                        aria-expanded="false"
                                    >
                                        {selectedMonth}
                                    </button>
                                    <div className="dropdown-menu dropdown-menu-end" aria-labelledby="monthSelector">
                                        {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
                                            <button className="dropdown-item" onClick={() => handleMonthChange(month)} key={month}>
                                                {month}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="card-footer d-flex justify-content-between align-items-center">
                                <div>
                                    <FaCircle color={COLORS[0]} /> Disbursed
                                </div>
                                <div>
                                    <FaCircle color={COLORS[1]} /> Pending
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-xl-8 col-12">
                        <ClaimsTable data={claims} /> {/* Pass claims data to the Table component */}
                    </div>

                    <div className="row mt-4">
                <div className="col-12">
                    <FinanceClaims />
                </div>
            </div>

                    {/* NEW: Reinsurance Invoices Section */}
                    <div className="col-xl-12">
                        <div className="card h-100">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <h5 className="card-title mb-0">Reinsurance Invoices</h5>
                                <FaFileInvoiceDollar className="text-primary ri-24px" />
                            </div>
                            <div className="card-body">
                                {loadingInvoices ? (
                                    <div className="text-center p-4">Loading reinsurance invoices...</div>
                                ) : invoiceError ? (
                                    <div className="alert alert-danger">{invoiceError}</div>
                                ) : reinsuranceInvoices.length === 0 ? (
                                    <div className="text-center text-muted p-4">No reinsurance invoices found.</div>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>Invoice No.</th>
                                                    <th>Policy No.</th>
                                                    <th>Amount</th>
                                                    <th>Due Date</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reinsuranceInvoices.map(invoice => (
                                                    <tr key={invoice.id}>
                                                        <td>{invoice.invoice_number}</td>
                                                        <td>{invoice.reinsurance_session?.policy?.policy_no || 'N/A'}</td>
                                                        <td>{formatAmount(invoice.amount)}</td>
                                                        <td>{new Date(invoice.due_date).toLocaleDateString()}</td>
                                                        <td>
                                                            <span className={`badge ${
                                                                invoice.status === 'paid' ? 'bg-success' :
                                                                invoice.status === 'pending' ? 'bg-warning' :
                                                                'bg-secondary'
                                                            }`}>
                                                                {invoice.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <Link href={`/dashboard/finance/reinsurance-invoices/${invoice.id}`} passHref>
                                                                <button className="btn btn-sm btn-primary">View & Pay</button>
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>


                    <div className="col-xl-4 col-md-5 order-md-1 order-xl-0">
                        <div className="card h-100">
                            <div className="card-header">
                                <div className="d-flex justify-content-between">
                                    <h5 className="mb-1">Total Policies Today</h5>
                                    <div className="dropdown">
                                        <button
                                            className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                                            type="button"
                                            id="visitsByDayDropdown"
                                            data-bs-toggle="dropdown"
                                            aria-haspopup="true"
                                            aria-expanded="false">
                                            <i className="ri-more-2-line ri-20px"></i>
                                        </button>
                                        <div className="dropdown-menu dropdown-menu-end" aria-labelledby="visitsByDayDropdown">
                                            <a className="dropdown-item" href="javascript:void(0);">Refresh</a>
                                            <a className="dropdown-item" href="javascript:void(0);">Update</a>
                                            <a className="dropdown-item" href="javascript:void(0);">Share</a>
                                        </div>
                                    </div>
                                </div>
                                <p className="mb-0 card-subtitle">Total {formatAmount(totalPremium)} </p>
                            </div>
                            <div className="card-body">
                                <div id="visitsByDayChart"></div>
                                <div className="d-flex justify-content-between mt-4">
                                    <div>
                                        <h6 className="mb-0">Total Claims Today</h6>
                                        <p className="mb-0 small">Total 0</p>
                                    </div>
                                    <div className="avatar">
                                        <div className="avatar-initial bg-label-primary rounded">
                                            <i className="ri-arrow-right-s-line ri-24px scaleX-n1-rtl"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

        </DashboardFinance>

    );
};

export default Index;
