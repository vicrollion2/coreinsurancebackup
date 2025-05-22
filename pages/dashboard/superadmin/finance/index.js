import DashboardLayout from '@components/layout'; // Adjust the path if necessary
import ClaimsTable from '@components/claims/claimstable';
import { BarChart, Bar, PieChart, Pie, Cell,  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FaCircle } from 'react-icons/fa';

import { fetchData } from "@utils/api";
import { formatAmount } from '@components/formatAmount'; 

const Index = () => {



  const [totalPolicies, setTotalPolicies] = useState(0);
  const [totalNewTransactions, setTotalNewTransactions] = useState(0);
  const [totalPremium, setTotalPremium] = useState(0);
  const [timeFramed, setTimeFramed] = useState("this_week"); // Default to this week
  const [loading, setLoading] = useState(false);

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
    { fullName: 'John Doe', email: 'johndoe@example.com', claimType: 'Disbursed', claimAmount: 5000, status: 'Approved' },
    { fullName: 'Jane Smith', email: 'janesmith@example.com', claimType: 'Pending', claimAmount: 3000, status: 'Pending' },
    { fullName: 'Sam Wilson', email: 'samwilson@example.com', claimType: 'Disbursed', claimAmount: 4500, status: 'Approved' },
    { fullName: 'Chris Lee', email: 'chrislee@example.com', claimType: 'Pending', claimAmount: 1500, status: 'Pending' },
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


useEffect(() => {
  const fetchTransactions = async () => {
    try {
      const response = await fetchData(`transactions?filter=${timeFramed}`);
      const data = response;

      setTotalPolicies(data.total_policies);
      setTotalPremium(data.total_premium);
      setTotalNewTransactions(data.total_new_transactions);

      // Ensure products are properly displayed and assign missing icons
      if (Array.isArray(data.filtered_products)) {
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

        const updatedProducts = data.filtered_products.map((product, index) => ({
          ...product,
          icon: product.icon || beautifulIcons[index % beautifulIcons.length], // Use API icon or assign one dynamically
          bg: product.bg || backgroundColors[index % backgroundColors.length], 
        }));

        setProducts(updatedProducts);
      } else {
        setProducts([]); // Prevent issues if API returns an unexpected format
      }
    } catch (error) {
      console.error("Error fetching transaction data:", error);
    }
  };

  fetchTransactions();
}, [timeFramed]);


/*
const policies = {
  individual: [
    {
      sender: "Third Party Motor",
      receiver: "Victor Chidi",
      address: "101 Main Street, California, 95959",
    },
    {
      sender: "Third Party Motor",
      receiver: "Nneka Ada",
      address: "200 Oak Drive, California, 92118",
    },
  ],
  corporate: [
    {
      sender: "Fire and Theft",
      receiver: "Geoglobe Services",
      address: "123 Corporate Blvd, New York, 10001",
    },
    {
      sender: "Buglary",
      receiver: "Eko Hotels",
      address: "456 Tech Park, Silicon Valley, 94043",
    },
    {
      sender: "Buglary",
      receiver: "Jamacous Hotels",
      address: "456 Tech Park, Silicon Valley, 94043",
    },
    {
      sender: "Buglary",
      receiver: "Tedella Technologies",
      address: "456 Tech Park, Silicon Valley, 94043",
    },
  ],
};

*/

const getRecentCommissions = (timeframe) => {
    const data = {
      Today: [
        {
          firstName: 'Anthony',
          lastName: 'Okafor',
          date: '2025-04-17',
          commission: '₦45,000',
          icon: 'ri-coins-line',
          bg: 'bg-primary',
          trend: 'up',
          growth: '12%',
        },
        {
          firstName: 'Linda',
          lastName: 'Moses',
          date: '2025-04-17',
          commission: '₦32,000',
          icon: 'ri-money-dollar-circle-line',
          bg: 'bg-success',
          trend: 'up',
          growth: '8%',
        },
        {
          firstName: 'Peter',
          lastName: 'Adams',
          date: '2025-04-17',
          commission: '₦50,000',
          icon: 'ri-hand-coin-line',
          bg: 'bg-warning',
          trend: 'down',
          growth: '3%',
        },
        {
          firstName: 'Grace',
          lastName: 'Johnson',
          date: '2025-04-17',
          commission: '₦28,000',
          icon: 'ri-currency-line',
          bg: 'bg-info',
          trend: 'up',
          growth: '5%',
        },
        {
          firstName: 'David',
          lastName: 'Ibrahim',
          date: '2025-04-17',
          commission: '₦60,000',
          icon: 'ri-bank-card-line',
          bg: 'bg-danger',
          trend: 'down',
          growth: '7%',
        },
      ],
      // You can add Yesterday, Week, Month etc as needed
    };
  
    return data[timeframe] || data['Today'];
  };
  
  const productss = getRecentCommissions(timeFrames[timeFramed]);


const [claimsPeriod, setClaimsPeriod] = useState("This Year");
  const [claimsData, setClaimsData] = useState({
    "Daily": "500",
    "Weekly": "3.5k",
    "This Month": "12k",
    "This Year": "8.14k"
  });

  const [claimValuesPeriod, setClaimValuesPeriod] = useState("This Year");
  const [claimValues, setClaimValues] = useState({
    "Daily": "1.2m",
    "Weekly": "8m",
    "This Month": "30m",
    "This Year": "100k"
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

const getDataForTimeframe = (timeframe) => {
    const data = {
      Today: [
        { firstName: 'Anthony', lastName: 'Ola', budget: '150k', targetMet: '2.4k', progress: '30%' },
        { firstName: 'James', lastName: 'Brokers', budget: '120k', targetMet: '0.6M', progress: '5%' },
        { firstName: 'Linda', lastName: 'George', budget: '180k', targetMet: '1.1M', progress: '40%' },
        { firstName: 'Peter', lastName: 'Okoro', budget: '210k', targetMet: '950k', progress: '55%' },
        { firstName: 'Grace', lastName: 'Johnson', budget: '300k', targetMet: '1.5M', progress: '70%' },
      ],
      Yesterday: [
        { firstName: 'Mariam', lastName: 'Marketers', budget: '20M', targetMet: '500k', progress: '10%' },
        { firstName: 'Ben', lastName: 'Agent', budget: '18M', targetMet: '200k', progress: '20%' },
        { firstName: 'Sarah', lastName: 'Brokers', budget: '300M', targetMet: '50k', progress: '5%' },
        { firstName: 'Daniel', lastName: 'Business', budget: '500M', targetMet: '40k', progress: '15%' },
        { firstName: 'Faith', lastName: 'Staff', budget: '3M', targetMet: '20k', progress: '14%' },
      ],
      // Add other timeframes here as needed
    };
  
    return data[timeframe] || data['Today'];
  };
  

const [timeframe, setTimeframe] = useState('Today');
const [departmentData, setDepartmentData] = useState(getDataForTimeframe('Today'));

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


const datae = getDataForTimeframe(timeframe);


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
                  <h5 className="mb-0">{totalNewTransactions}</h5>
                  <p className="mb-0">New Transactions</p>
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
                  <p className="mb-0 text-success">+15.6%</p>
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
                  <div className="badge bg-label-danger rounded-pill lh-xs">8.1m</div>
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


    {/* commissions */}
 
    <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header">
              <div className="d-flex justify-content-between">
                <h5 className="mb-1">Commissions</h5>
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
                <div className="me-2">Total {totalNewTransactions} Commissions</div>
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
                  <p className="mb-0">Pending Commissions</p>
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
                  <p className="mb-0">Paid Commissions</p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div className="avatar">
                  <div className="avatar-initial bg-label-info rounded">
                    <i className="ri-arrow-left-right-line ri-24px"></i>
                  </div>
                </div>
                <div className="card-info">
                  <h5 className="mb-0">{totalNewTransactions}</h5>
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
                  <h6 className="mb-2 text-nowrap">Overdue Premiums</h6>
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
                 {/* <h4 className="mb-0 me-2">{claimsData[claimsPeriod]}</h4> */}
                 <h4 className="mb-0 me-2">0</h4>
                  <p className="mb-0 text-success">+15.6%</p>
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
                  <h6 className="mb-2 text-nowrap">Overdue Claims</h6>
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
                 {/* <h4 className="mb-0 me-2">{claimValues[claimValuesPeriod]}</h4>*/}
                 <h4 className="mb-0 me-2">0</h4>
                  <div className="badge bg-label-danger rounded-pill lh-xs">8.1m</div>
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



    {/* end of commissions */}



    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
  <div className="card h-100">
    <div className="card-header d-flex justify-content-between">
      <div>
        <h5 className="card-title mb-1">Recent Commissions</h5>
        <p className="card-subtitle mb-0">
          {/* 12% increase in {timeFrames[timeFramed]} */}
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
          {productss.map((product, index) => (
            <li className="d-flex mb-6 pb-1" key={index}>
              <div className="d-flex align-items-center text-decoration-none w-100">
                <div className="avatar flex-shrink-0 me-3">
                  <span className={`avatar-initial rounded-3 ${product.bg}`}>
                    <i className={`${product.icon} ri-24px`}></i>
                  </span>
                </div>

                <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                  <div className="me-2">
                    <h6 className="mb-0 fw-normal">
                      {product.firstName} {product.lastName}
                    </h6>
                    <small className={`fw-normal d-block ${product.trend === "up" ? "text-success" : "text-danger"}`}>
                      <i className={`ri-arrow-${product.trend}-s-line ri-24px`}></i>
                      {product.growth} — {product.date}
                    </small>
                  </div>
                  <div className="user-progress">
                    <h6 className="mb-0">{formatAmount(product.commission)}</h6>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
</div>

           
    <div className="col-lg-6 col-xxl-4 order-2 order-xxl-2">
    <div className="card h-100">
      <div className="card-header d-flex justify-content-between">
        <div>
          <h5 className="card-title mb-1">Overdue Premiums</h5>
          <p className="card-subtitle mb-0">Targets Overview - {timeframe}</p>
        </div>
        <div className="dropdown">
          <button
            className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
            type="button"
            id="departmentPerformance"
            data-bs-toggle="dropdown"
            aria-haspopup="true"
            aria-expanded="false"
          >
            {timeframe} <i className="ri-arrow-down-s-line"></i>
          </button>
          <div className="dropdown-menu dropdown-menu-end" aria-labelledby="departmentPerformance">
            {['Today', 'Yesterday', 'Last Week', 'Last 2 Weeks', 'Month', 'Year'].map((option) => (
              <button className="dropdown-item" onClick={() => handleTimeframeChange(option)} key={option}>
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card-body">
        <ul className="list-group list-group-flush">
          {datae.map((entry, index) => (
            <li className="list-group-item d-flex justify-content-between align-items-center" key={index}>
              <div>
                <strong>{entry.firstName} {entry.lastName}</strong>
                <div className="small text-muted">Paid: {entry.budget}, Outstanding: {entry.targetMet}</div>
              </div>
              <span className="badge bg-primary rounded-pill">{entry.progress}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
           
  <div className="col-md-6 col-xxl-4 order-0 order-xxl-4">
                  <div className="card h-100">
                    <div className="card-header d-flex justify-content-between">
                      <div className="card-title mb-0">
                        <h5 className="m-0 me-2">Total Overview</h5>
                        <span className="text-body mb-0">6200 Policies Sold</span>
                      </div>
                      <div className="dropdown">
                        <button
                          className="btn btn-text-secondary rounded-pill text-muted border-0 p-1"
                          type="button"
                          id="ordersCountries"
                          data-bs-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false">
                          <i className="ri-more-2-line ri-20px"></i>
                        </button>
                        <div className="dropdown-menu dropdown-menu-end" aria-labelledby="ordersCountries">
                          <a className="dropdown-item" href="javascript:void(0);">Select All</a>
                          <a className="dropdown-item" href="javascript:void(0);">Refresh</a>
                          <a className="dropdown-item" href="javascript:void(0);">Share</a>
                        </div>
                      </div>
                    </div>
                    <div className="card-body p-0">
                      <div className="nav-align-top">
                        <ul className="nav nav-tabs nav-fill" role="tablist">
                          <li className="nav-item">
                            <button
                              type="button"
                              className="nav-link active"
                              role="tab"
                              data-bs-toggle="tab"
                              data-bs-target="#navs-justified-new"
                              aria-controls="navs-justified-new"
                              aria-selected="true">
                              New Policies
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              type="button"
                              className="nav-link"
                              role="tab"
                              data-bs-toggle="tab"
                              data-bs-target="#navs-justified-link-preparing"
                              aria-controls="navs-justified-link-preparing"
                              aria-selected="false">
                              Outstanding Commissions
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              type="button"
                              className="nav-link"
                              role="tab"
                              data-bs-toggle="tab"
                              data-bs-target="#navs-justified-link-shipping"
                              aria-controls="navs-justified-link-shipping"
                              aria-selected="false">
                              Paid Commissions
                            </button>
                          </li>
                        </ul>
                        <div className="tab-content border-0 pb-0 px-6 mx-1">
                          <div className="tab-pane fade show active" id="navs-justified-new" role="tabpanel">
                            <ul className="timeline mb-0">
                              <li className="timeline-item ps-6 border-left-dashed">
                                <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                                  <i className="ri-checkbox-circle-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-success text-uppercase">sender</small>
                                  </div>
                                  <h6 className="my-50">Myrtle Ullrich</h6>
                                  <p className="mb-0 small">101 Boulder, California(CA), 95959</p>
                                </div>
                              </li>
                              <li className="timeline-item ps-6 border-transparent">
                                <span className="timeline-indicator-advanced text-primary border-0 shadow-none">
                                  <i className="ri-map-pin-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-primary text-uppercase">Receiver</small>
                                  </div>
                                  <h6 className="my-50">Barry Schowalter</h6>
                                  <p className="mb-0 small">939 Orange, California(CA), 92118</p>
                                </div>
                              </li>
                            </ul>
                            <div className="border-1 border-light border-top border-dashed mb-2"></div>
                            <ul className="timeline mb-0">
                              <li className="timeline-item ps-6 border-left-dashed">
                                <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                                  <i className="ri-checkbox-circle-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-success text-uppercase">sender</small>
                                  </div>
                                  <h6 className="my-50">Veronica Herman</h6>
                                  <p className="mb-0 small">162 Windsor, California(CA), 95492</p>
                                </div>
                              </li>
                              <li className="timeline-item ps-6 border-transparent">
                                <span className="timeline-indicator-advanced text-primary border-0 shadow-none">
                                  <i className="ri-map-pin-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-primary text-uppercase">Receiver</small>
                                  </div>
                                  <h6 className="my-50">Helen Jacobs</h6>
                                  <p className="mb-0 small">487 Sunset, California(CA), 94043</p>
                                </div>
                              </li>
                            </ul>
                          </div>
                          <div className="tab-pane fade" id="navs-justified-link-preparing" role="tabpanel">
                            <ul className="timeline mb-0">
                              <li className="timeline-item ps-6 border-left-dashed">
                                <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                                  <i className="ri-checkbox-circle-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-success text-uppercase">sender</small>
                                  </div>
                                  <h6 className="my-50">Barry Schowalter</h6>
                                  <p className="mb-0 small">939 Orange, California(CA), 92118</p>
                                </div>
                              </li>
                              <li className="timeline-item ps-6 border-transparent border-left-dashed">
                                <span className="timeline-indicator-advanced text-primary border-0 shadow-none">
                                  <i className="ri-map-pin-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-primary text-uppercase">Receiver</small>
                                  </div>
                                  <h6 className="my-50">Myrtle Ullrich</h6>
                                  <p className="mb-0 small">101 Boulder, California(CA), 95959</p>
                                </div>
                              </li>
                            </ul>
                            <div className="border-1 border-light border-top border-dashed mb-2"></div>
                            <ul className="timeline mb-0">
                              <li className="timeline-item ps-6 border-left-dashed">
                                <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                                  <i className="ri-checkbox-circle-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-success text-uppercase">sender</small>
                                  </div>
                                  <h6 className="my-50">Veronica Herman</h6>
                                  <p className="mb-0 small">162 Windsor, California(CA), 95492</p>
                                </div>
                              </li>
                              <li className="timeline-item ps-6 border-transparent">
                                <span className="timeline-indicator-advanced text-primary border-0 shadow-none">
                                  <i className="ri-map-pin-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-primary text-uppercase">Receiver</small>
                                  </div>
                                  <h6 className="my-50">Helen Jacobs</h6>
                                  <p className="mb-0 small">487 Sunset, California(CA), 94043</p>
                                </div>
                              </li>
                            </ul>
                          </div>
                          <div className="tab-pane fade" id="navs-justified-link-shipping" role="tabpanel">
                            <ul className="timeline mb-0">
                              <li className="timeline-item ps-6 border-left-dashed">
                                <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                                  <i className="ri-checkbox-circle-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-success text-uppercase">sender</small>
                                  </div>
                                  <h6 className="my-50">Veronica Herman</h6>
                                  <p className="mb-0 small">101 Boulder, California(CA), 95959</p>
                                </div>
                              </li>
                              <li className="timeline-item ps-6 border-transparent">
                                <span className="timeline-indicator-advanced text-primary border-0 shadow-none">
                                  <i className="ri-map-pin-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-primary text-uppercase">Receiver</small>
                                  </div>
                                  <h6 className="my-50">Barry Schowalter</h6>
                                  <p className="mb-0 small">939 Orange, California(CA), 92118</p>
                                </div>
                              </li>
                            </ul>
                            <div className="border-1 border-light border-top border-dashed mb-2"></div>
                            <ul className="timeline mb-0">
                              <li className="timeline-item ps-6 border-left-dashed">
                                <span className="timeline-indicator-advanced text-success border-0 shadow-none">
                                  <i className="ri-checkbox-circle-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-success text-uppercase">sender</small>
                                  </div>
                                  <h6 className="my-50">Myrtle Ullrich</h6>
                                  <p className="mb-0 small">162 Windsor, California(CA), 95492</p>
                                </div>
                              </li>
                              <li className="timeline-item ps-6 border-transparent">
                                <span className="timeline-indicator-advanced text-primary border-0 shadow-none">
                                  <i className="ri-map-pin-line ri-20px"></i>
                                </span>
                                <div className="timeline-event ps-1">
                                  <div className="timeline-header">
                                    <small className="text-primary text-uppercase">Receiver</small>
                                  </div>
                                  <h6 className="my-50">Helen Jacobs</h6>
                                  <p className="mb-0 small">487 Sunset, California(CA), 94043</p>
                                </div>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
        
            </div>

            
            <div className="row g-6">
           
            <div className="col-12 col-md-7 col-xl-6 order-md-2 order-xl-0">
      <div className="card h-100">
        <div className="card-header">
          <h5 className="mb-0">Policies vs Claims</h5>
        </div>
        <div className="card-body pt-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Policies" fill="#007bff" barSize={40} />
              <Bar dataKey="Claims" fill="#28a745" barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
          

           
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
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={filteredData}
              dataKey="value"
              nameKey="type"
              cx="50%"
              cy="50%"
              outerRadius={120}
              label
            >
              {filteredData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.type === 'Disbursed' ? COLORS[0] : COLORS[1]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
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
                    <p className="mb-0 card-subtitle">Total 248.5k </p>
                  </div>
                  <div className="card-body">
                    <div id="visitsByDayChart"></div>
                    <div className="d-flex justify-content-between mt-4">
                      <div>
                        <h6 className="mb-0">Total Claims Today</h6>
                        <p className="mb-0 small">Total 62.4k</p>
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