import DashboardAgent from '@components/layoutagents';
import { PoliciesOverviewCard } from '@components/policies/policycard'; 
import { PoliciesVsClaimsChart } from '@components/policies/policyclaimchart';
import { HighestSoldPoliciesCard } from '@components/policies/highestsoldpolicies';
import { AgentPoliciesValueChart } from '@components/policies/agentpolicieschart'; // Adjust the path
import ClaimsTable from '@components/claims/claimstable';
import { BarChart, Bar, PieChart, Pie, Cell,  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { FaCircle, FaExclamationCircle } from 'react-icons/fa';

import { fetchData, API_BASE_URL } from "@utils/api";
import { formatAmount } from '@components/formatAmount'; 
import Image from 'next/image';

const Index = () => {


  const [agentData, setAgentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    // States for reupload modal
    const [showReuploadModal, setShowReuploadModal] = useState(false);
    const [anyDocumentsNeedReupload, setAnyDocumentsNeedReupload] = useState(false);
    const [issues, setIssues] = useState({ message: '', fields_to_reupload: [] });

  const [totalPolicies, setTotalPolicies] = useState(0);
  const [totalPremium, setTotalPremium] = useState(0);
  const [totalNewTransactions, setTotalNewTransactions] = useState(0);
  const [filteredTransactions, setFilteredTransactions] = useState([]); // We'll adapt this for agent policies
  const [highestSoldPoliciesData, setHighestSoldPoliciesData] = useState([]);

  const [totalCommissionsEarned, setTotalCommissionsEarned] = useState(0);
  const [simplifiedTransactionsForCard, setSimplifiedTransactionsForCard] = useState({
    expired: [],
    expiring: [],
    newPolicies: [],
  });


  const [timeFramed, setTimeFramed] = useState("this_week"); // Default to this week

  const [timeframe, setTimeframe] = useState('Today');
const [departmentData, setDepartmentData] = useState('This Month');




  const timeFrames = {
    this_week: "This Week",
    this_month: "This Month",
    last_week: "Last Week",
    this_year: "This Year",
  };

  const [timeFrame, setTimeFrame] = useState('This Month');
const [salesData, setSalesData] = useState({
  'This Month': { sales: '42.5k', customers: '8,458', profit: '280.5k', transactions: '2,450k', change: '+18%' },
  Today: { sales: '5k', customers: '850', profit: '30k', transactions: '300k', change: '+5%' },
  'Last Week': { sales: '30k', customers: '6,000', profit: '200k', transactions: '1,800k', change: '+12%' },
  Year: { sales: '500k', customers: '80,000', profit: '350k', transactions: '40,000k', change: '+25%' },
});

const [policies, setPolicies] = useState([]);

const [selectedMonth, setSelectedMonth] = useState('Jan');

  // Filter data based on the selected month
 
  const [claims, setClaims] = useState([
    
  ]);

const [filter, setFilter] = useState("This Month");

const [products, setProducts] = useState([]);
  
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

// Inside fetchAgentDocuments function:

const fetchAgentDocuments = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Authentication token not found.");
      setLoading(false);
      return;
    }

    const response = await fetch(`${API_BASE_URL}/agent/me/documents`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    console.log("--- fetchAgentDocuments API Response Data ---", data);

    if (response.ok && data.success) {
      // Set agentData to the entire 'data' payload from the API response.
      // This 'data' payload now contains 'agent', 'documents', and 'issues'.
      setAgentData(data.data); // Keep this as data.data, which is { agent: {...}, documents: {...}, issues: {...} }

      // Correctly access the 'issues' object directly from the 'data.data' payload.
      const apiIssues = data.data.issues; // <-- MODIFICATION HERE: Removed '?' for certainty

      if (apiIssues &&
          Array.isArray(apiIssues.fields_to_reupload) &&
          apiIssues.fields_to_reupload.length > 0) {
        console.log("Documents need reupload. Issues found:", apiIssues);
        setAnyDocumentsNeedReupload(true);
        setIssues(apiIssues);
        setShowReuploadModal(true);
      } else {
        console.log("No documents need reupload");
        setAnyDocumentsNeedReupload(false);
        setIssues({ message: '', fields_to_reupload: [] });
        setShowReuploadModal(false);
      }
    } else {
      setError(data.message || "Failed to load your document information.");
      setAnyDocumentsNeedReupload(false);
      setShowReuploadModal(false);
    }
  } catch (err) {
    console.error("Error fetching agent documents:", err);
    setError(`Failed to load your document information: ${err.message}`);
    setAnyDocumentsNeedReupload(false);
    setShowReuploadModal(false);
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
        fetchAgentDocuments();
    }, [fetchAgentDocuments]);

// Add this helper function for formatting document names
const formatDocumentName = (fieldName) => {
  const nameMap = {
    'id_card': 'ID Card',
    'utility_bill': 'Utility Bill',
    'passport_photo': 'Passport Photo',
    'proof_of_education': 'Proof of Education',
    'change_of_name': 'Change of Name',
    'license_file': 'License File',
    'guarantor_photo': 'Guarantor Photo',
    'work_id_card': 'Work ID Card',
    'guarantor_id_document': 'Guarantor ID Document',
    'guarantor_utility_bill': 'Guarantor Utility Bill'
  };
  return nameMap[fieldName] || fieldName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const fetchAgentData = async (endpoint) => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('Authentication token not found.');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, { // Use API_BASE_URL here
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`API Error: ${errorData.message || response.statusText}`);
  }

  return response.json();
};


const fetchAgentDashboardData = async (filter) => {
  setLoading(true);
  setError(null);
  try {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Authentication token not found.');
      setLoading(false);
      return;
    }

    const response = await fetch(`${API_BASE_URL}/agent/dashboard?filter=${timeFramed}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      setError(`Failed to fetch dashboard data: ${errorData.message || response.statusText}`);
      setLoading(false);
      return;
    }

    const data = await response.json();
    setAgentData(data);
    console.log("Agent Dashboard API Response (Filtered by:", filter, "):", data);

    setTotalPolicies(data.total_policies_sold);
    setTotalPremium(data.total_premium_generated);
    setTotalNewTransactions(data.total_transactions);
    setTotalCommissionsEarned(data.total_commissions_earned); // Set the commissions state

    setFilteredTransactions(data.agent_policies.map(policy => ({
      created_at: policy.created_at,
      policy_purchase: {
        user: policy.user,
        product: policy.product?.parent,
        premium: policy.premium,
      },
      end_date: policy.end_date,
    })));

    const today = new Date();
    const oneMonthFromNow = new Date();
    oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

    const expiredSimplified = [];
    const expiringSimplified = [];
    const newPoliciesSimplified = [];

    data.agent_policies.forEach((policy) => {
      const createdDate = new Date(policy.created_at);
      const expiryDate = new Date(policy.end_date);

      const simplified = {
        userId: policy.user?.id,
        fullName: `${policy.user?.firstname || ''} ${policy.user?.lastname || ''}`,
        policyType: policy.product?.parent?.name || 'N/A',
        date: policy.created_at,
        sender: policy.user?.firstname || 'Sender Name',
        receiver: policy.user?.lastname || 'Receiver Name',
        senderAddress: policy.user?.address || 'Sender Address',
        receiverAddress: policy.user?.address || 'Receiver Address',
      };

      if (expiryDate < today) {
        expiredSimplified.push(simplified);
      } else if (expiryDate <= oneMonthFromNow && expiryDate >= today) {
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

    if (Array.isArray(data.agent_product_performance)) {
      const beautifulIcons = [
        "ri-gift-line", "ri-car-line", "ri-home-line", "ri-shopping-bag-3-line",
        "ri-heart-line", "ri-shield-keyhole-line", "ri-trophy-line", "ri-money-dollar-circle-line"
      ];
      const backgroundColors = [
        '#e0f7fa', '#e1f5fe', '#e3f2fd', '#bbdefb', '#90caf9', '#64b5f6', '#42a5f5', '#2196f3'
      ];

      const updatedProducts = data.agent_product_performance.map((product, index) => ({
        product_name: product.product_name,
        parent_name : product.parent_name,
        grandparent_name : product.grandparent_name,
        total_sales: product.total_sales,
        total_transactions: product.total_transactions,
        icon: beautifulIcons[index % beautifulIcons.length],
        bg: backgroundColors[index % backgroundColors.length],
      }));
      setProducts(updatedProducts);
    } else {
      setProducts([]);
    }

     // Filter and sort for highest sold policies
     const sortedPolicies = [...data.agent_policies].sort((a, b) => b.premium - a.premium);
     const topHighestPolicies = sortedPolicies.slice(0, 5).map(policy => ({
       user: policy.user,
       product: policy.product?.parent,
       premium: policy.premium,
     }));
     setHighestSoldPoliciesData(topHighestPolicies); // New state to hold the filtered data

  } catch (err) {
    setError(`An unexpected error occurred: ${err.message}`);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchAgentDashboardData(timeFramed);
}, [timeFramed]);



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
  setDepartmentData(getDataForTimeframe(newTimeframe));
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
    <DashboardAgent>
<div className="container-xxl flex-grow-1 container-p-y">
{/* Reupload Document Modal */}
{showReuploadModal && anyDocumentsNeedReupload && (
          <div
            className="modal" // Removed 'show' class here as we are manually controlling display
            style={{
              display: 'block', // Force display to block
              backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
              position: 'fixed', // Position fixed to cover entire viewport
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 1050, // Ensure it's above other content
              overflowX: 'hidden',
              overflowY: 'auto', // Allow scrolling for longer content
            }}
            tabIndex="-1"
            role="dialog"
            aria-labelledby="reuploadModalLabel"
            aria-hidden="true"
          >
            <div className="modal-dialog modal-dialog-centered" role="document" style={{ zIndex: 1051 }}>
              <div className="modal-content rounded-4 shadow-lg">
                <div className="modal-header bg-warning-subtle rounded-top-4 border-0">
                  <h5 className="modal-title text-warning d-flex align-items-center" id="reuploadModalLabel">
                    <FaExclamationCircle className="me-2 text-warning" size={24} />
                    Action Required: Document Reupload!
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setShowReuploadModal(false)}
                  ></button>
                </div>
                <div className="modal-body p-4">
                  <p className="mb-3 text-dark">{issues.message || "Some of your documents require reupload due to an issue."}</p>
                  <p className="fw-bold mb-2">Please reupload the following:</p>
                  <div className="d-flex flex-wrap gap-2 mb-4">
                    {issues.fields_to_reupload.map((field) => (
                      <span key={field} className="badge bg-danger text-white rounded-pill p-2">
                        {formatDocumentName(field)}
                      </span>
                    ))}
                  </div>
                  <p className="text-muted small">Your profile status might be affected until these documents are re-submitted.</p>
                </div>
                <div className="modal-footer justify-content-center border-0 pt-0 pb-4">
                  <Link href="agents/profile" passHref legacyBehavior>
                    <a className="btn btn-primary rounded-pill px-4">Go to Profile to Reupload</a>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={() => setShowReuploadModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      <div className="row g-6 mb-6">
        <div className="col-lg-6">
          <div className="card h-100">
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
                  <h5 className="mb-0">{formatAmount(totalCommissionsEarned)}</h5>
                  <p className="mb-0">Total Commission</p>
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
                <Image src="/assets/img/illustrations/card-ratings-illustration.png" alt="Ratings" className="img-fluid" width={95} height={95} />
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
                <Image src="/assets/img/illustrations/card-session-illustration.png" alt="Ratings" className="img-fluid" width={81} height={81}/>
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
                
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
           
    <HighestSoldPoliciesCard
  timeFramed={timeFramed}
  timeframe={timeframe}
  timeFrames={timeFrames}
  formatAmount={formatAmount}
  setTimeFramed={setTimeFramed}
  highestSoldPolicies={highestSoldPoliciesData} // Pass the data as a prop
/>
           
    <PoliciesOverviewCard filteredTransactions={simplifiedTransactionsForCard} totalPolicies={totalPolicies} />
    
</div>
            <div className="row g-6">
           
            {agentData && agentData.agent_transactions && (
  <AgentPoliciesValueChart agentTransactions={agentData.agent_transactions} />
)}
           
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

         </DashboardAgent>

);
};

export default Index;