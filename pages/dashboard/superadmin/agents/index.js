import DashboardLayout from '@components/layout';
import { PoliciesOverviewCard } from '@components/policies/policycard'; 
import { PoliciesVsClaimsChart } from '@components/policies/policyclaimchart';
import { TopPerformingAgentsCard } from '@components/policies/topperforming';
import { AgentPoliciesValueChart } from '@components/policies/agentpolicieschart'; // Adjust the path
import ClaimsTable from '@components/claims/claimstable';
import { BarChart, Bar, PieChart, Pie, Cell,  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FaCircle } from 'react-icons/fa';
import Image from 'next/image';

import { fetchData, API_BASE_URL } from "@utils/api";
import { formatAmount } from '@components/formatAmount'; 

const Index = () => {


  const [agentData, setAgentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [totalPolicies, setTotalPolicies] = useState(0);
  const [totalPremium, setTotalPremium] = useState(0);
  const [totalNewTransactions, setTotalNewTransactions] = useState(0);
  const [filteredTransactions, setFilteredTransactions] = useState([]); // We'll adapt this for agent policies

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


const processAgentDashboardData = (agentsData) => {
  let totalPolicies = 0;
  let totalPremium = 0;
  let totalNewTransactions = 0;
  let totalCommissionsEarned = 0;
  const allFilteredTransactions = [];
  const allExpiredSimplified = [];
  const allExpiringSimplified = [];
  const allNewPoliciesSimplified = [];
  const productPerformanceMap = new Map();

  agentsData.forEach(agent => {
    totalPolicies += agent.total_policies_sold;
    totalPremium += agent.total_premium_generated;
    totalNewTransactions += agent.total_transactions;
    totalCommissionsEarned += agent.total_commissions_earned;

    // Process filtered transactions
    if (Array.isArray(agent.agent_policies)) {
      allFilteredTransactions.push(
        ...agent.agent_policies.map(policy => ({
          created_at: policy.created_at,
          policy_purchase: {
            user: policy.user,
            product: policy.product?.parent,
            premium: policy.premium,
          },
          end_date: policy.end_date,
        }))
      );

      const today = new Date();
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

      agent.agent_policies.forEach((policy) => {
        const createdDate = new Date(policy.created_at);
        const expiryDate = new Date(policy.end_date);

        const simplified = {
          userId: policy.user?.id, // Add the userId here
          fullName: `${policy.user?.firstname || ''} ${policy.user?.lastname || ''}`,
          policyType: policy.product?.parent?.name || 'N/A',
          date: policy.created_at,
          sender: policy.user?.firstname || 'Sender Name',
          receiver: policy.user?.lastname || 'Receiver Name',
          senderAddress: policy.user?.address || 'Sender Address',
          receiverAddress: policy.user?.address || 'Receiver Address',
        };

        if (expiryDate < today) {
          allExpiredSimplified.push(simplified);
        } else if (expiryDate <= oneMonthFromNow && expiryDate >= today) {
          allExpiringSimplified.push(simplified);
        } else {
          allNewPoliciesSimplified.push(simplified);
        }
      });
    }

    // Group product performance
    if (Array.isArray(agent.agent_product_performance)) {
      agent.agent_product_performance.forEach(product => {
        
        const productId = product.product_id; // Get the product_id
        const productName = product.product_name;
        const productParent = product.parent_name;
        const productGrandParent = product.grandparent_name;
        const existingPerformance = productPerformanceMap.get(productName) || {
          product_name: productName,
          parent_name: productParent,
          grandparent_name: productGrandParent,
          product_id: productId, // Include the product_id here
          total_sales: 0,
          total_transactions: 0,
        };
        existingPerformance.total_sales += parseFloat(product.total_sales);
        existingPerformance.product_id = productId;
        existingPerformance.total_transactions += product.total_transactions;
        productPerformanceMap.set(productName, existingPerformance);
      });
    }
  });

  const consolidatedProductPerformance = Array.from(productPerformanceMap.values());

  // Assign beautiful icons and background colors
  const beautifulIcons = [
    "ri-gift-line", "ri-car-line", "ri-home-line", "ri-shopping-bag-3-line",
    "ri-heart-line", "ri-shield-keyhole-line", "ri-trophy-line", "ri-money-dollar-circle-line"
  ];
  const backgroundColors = [
    '#e0f7fa', '#e1f5fe', '#e3f2fd', '#bbdefb', '#90caf9', '#64b5f6', '#42a5f5', '#2196f3'
  ];

  const updatedProducts = consolidatedProductPerformance.map((product, index) => ({
    ...product,
    icon: beautifulIcons[index % beautifulIcons.length],
    bg: backgroundColors[index % backgroundColors.length],
  }));

  // Get the latest 5 policies across all agents
  const latestPolicies = agentsData.reduce((acc, agent) => {
    if (Array.isArray(agent.agent_policies)) {
      acc.push(...agent.agent_policies);
    }
    return acc;
  }, []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

  // Get other relevant data (you might need to adjust based on your specific needs)
  // For example, you might want the top selling products across all agents.

  return {
    total_policies_sold: totalPolicies,
    total_premium_generated: totalPremium,
    total_transactions: totalNewTransactions,
    total_commissions_earned: totalCommissionsEarned,
    agent_policies: allFilteredTransactions,
    simplified_transactions: {
      expired: allExpiredSimplified,
      expiring: allExpiringSimplified,
      newPolicies: allNewPoliciesSimplified,
    },
    product_performance: updatedProducts,
    latest_policies: latestPolicies,
    // Add other consolidated data here if needed
  };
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

    const response = await fetch(`${API_BASE_URL}/agent/all?filter=${filter}`, { // Use the provided filter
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
    console.log("All agents ", data);
    setAgentData(data.agents_data); // Assuming the array of agent data is in 'agents_data'
    console.log("Agent Dashboard API Response (Filtered by:", filter, "):", data.agents_data);

    const processedData = processAgentDashboardData(data.agents_data);

    setTotalPolicies(processedData.total_policies_sold);
    setTotalPremium(processedData.total_premium_generated);
    setTotalNewTransactions(processedData.total_transactions);
    setTotalCommissionsEarned(processedData.total_commissions_earned);

    setFilteredTransactions(processedData.agent_policies);
    setSimplifiedTransactionsForCard(processedData.simplified_transactions);
    setProducts(processedData.product_performance);

    // You might want to set a state for the latest policies as well
    // setLatestPolicies(processedData.latest_policies);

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

console.log("Product performance", products)


  return (
    <DashboardLayout>
<div className="container-xxl flex-grow-1 container-p-y">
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
                <Image src="/assets/img/illustrations/card-session-illustration.png" alt="Ratings" className="img-fluid" width={81} height={81} />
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
            {products.map((product, index) => {
  console.log("Current product in map:", product);
  console.log("Product ID:", product.product_id);
  return (
    <li className="d-flex mb-6 pb-1" key={index}>
      <Link href={`product-performance/${product.product_id}`} className="d-flex align-items-center text-decoration-none w-100">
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
  );
})}
            </ul>
          )}
        </div>
      </div>
    </div>
           
    <TopPerformingAgentsCard
  fetchData={fetchAgentData} // Assuming fetchAgentDashboardData is your API call function
  timeFramed={timeFramed} // Make sure you have this state in your parent component
  timeframe={timeframe} // Make sure you have this derived from timeFramed in your parent
  timeFrames={timeFrames} // Your time frame options object
  formatAmount={formatAmount} // Your function to format amounts
  setTimeFramed={setTimeFramed} // Your function to update the timeFramed state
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

         </DashboardLayout>

);
};

export default Index;