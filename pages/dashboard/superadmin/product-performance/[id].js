import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/router";
import { fetchData } from "@utils/api";
import { formatAmount } from "@components/formatAmount";
import DashboardLayout from "@components/layout";
import {
    PieChart,
    Pie,
    Tooltip,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    LineChart,
    Line,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
} from "recharts";
import moment from "moment"; // Ensure moment.js is installed

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#D32F2F", "#1976D2", "#A93226", "#28B463", "#E74C3C"];

const ProductDetails = () => {
    const router = useRouter();
    const { id: productId } = router.query;
    const [product, setProduct] = useState(null);
    const [selectedYear, setSelectedYear] = useState("All");
    const [selectedMonth, setSelectedMonth] = useState("All");

    useEffect(() => {
        if (!productId) return;
        const fetchProductDetails = async () => {
            try {
                const response = await fetchData(`transactions/product/${productId}`);
                setProduct(response);
            } catch (error) {
                console.error("Error fetching product details:", error);
            }
        };
        fetchProductDetails();
    }, [productId]);

    // Process sales data and group by month
    const salesData = useMemo(() => {
        if (!product?.sales_over_time) return [];
        
        const groupedData = {};
        Object.entries(product.sales_over_time).forEach(([date, amount]) => {
            const monthYear = moment(date).format("MMM YYYY"); // Example: "Jan 2024"
            if (!groupedData[monthYear]) groupedData[monthYear] = 0;
            groupedData[monthYear] += amount;
        });

        return Object.entries(groupedData).map(([date, amount]) => ({ date, amount }));
    }, [product]);

    const filteredSalesData = useMemo(() => {
        return salesData.filter((entry) => {
            const [month, year] = entry.date.split(" ");
            return (
                (selectedYear === "All" || year === selectedYear) &&
                (selectedMonth === "All" || month === selectedMonth)
            );
        });
    }, [salesData, selectedYear, selectedMonth]);

    const userChartData = useMemo(() => (
        product?.users_by_state?.map((s, index) => ({
            name: s.state,
            value: s.user_count,
            color: COLORS[index % COLORS.length],
        })) || []
    ), [product]);

    const roleSalesData = useMemo(() => (
        product?.role_sales
            ? product.role_sales.map(({ staff_name, count, total_revenue }) => ({
                  staff_name, // Correctly setting staff name
                  count,
                  total_revenue
              }))
            : []
    ), [product]);
    

    // Extract unique years and months for filtering
    const availableYears = useMemo(() => [...new Set(salesData.map(d => d.date.split(" ")[1]))], [salesData]);
    const availableMonths = useMemo(() => [...new Set(salesData.map(d => d.date.split(" ")[0]))], [salesData]);

    return (
        <DashboardLayout>
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="container mt-4">
                    {product ? (
                        <>
                            <h3 className="text-center">{product.product_description}</h3>
                            <p>{product.product_name}</p>

                            {/* Filters */}
                            <div className="d-flex justify-content-between align-items-center bg-light p-3 rounded mb-4">
                                <select className="form-select w-auto" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                                    <option value="All">All Years</option>
                                    {availableYears.map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                                <select className="form-select w-auto" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                                    <option value="All">All Months</option>
                                    {availableMonths.map(month => (
                                        <option key={month} value={month}>{month}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="d-flex justify-content-between bg-light p-3 rounded mb-4">
                                <p className="fw-bold">Total Sales: {product.total_sales}</p>
                                <p className="fw-bold">Total Revenue: {formatAmount(product.total_revenue)}</p>
                                <p className="fw-bold">Direct Clients: {product.direct_clients}</p>
                            </div>

                            <div className="row">
                                <div className="col-md-6">
                                    <h5 className="text-center">Total Transactions Over Time</h5>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={filteredSalesData}>
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <Bar dataKey="amount" fill="#82ca9d" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="col-md-6">
                                    <h5 className="text-center">Total Revenue Over Time</h5>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={filteredSalesData}>
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <Line type="monotone" dataKey="amount" stroke="#8884d8" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="row mt-4">
                                <div className="col-md-6">
                                    <h5 className="text-center">Customers by State</h5>
                                    <ResponsiveContainer width="100%" height={350}>
                                        <PieChart>
                                            <Pie data={userChartData} cx="50%" cy="50%" outerRadius={120} dataKey="value" label={(entry) => entry.name}>
                                                {userChartData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>

                               {/* Total Policies Sold by Staff Role */}
                               <div className="col-md-6">
    <h5 className="text-center">Total Policies Sold by Users</h5>
    <ResponsiveContainer width="100%" height={350}>
        <BarChart data={roleSalesData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
                dataKey="staff_name" 
                tick={{ fontSize: 12 }} 
                interval={0} 
            />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar 
                dataKey="count" 
                fill="#FF8042" 
                name="Total Policies Sold" 
                label={{ position: "top" }} 
            />
        </BarChart>
    </ResponsiveContainer>
</div>


{/* Total Revenue Chart */}
<div className="col-md-6">
        <h5 className="text-center">Total Revenue by Users</h5>
        <ResponsiveContainer width="100%" height={350}>
            <BarChart data={roleSalesData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                    dataKey="staff_name" 
                    tick={{ fontSize: 12 }} 
                    interval={0} 
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar 
                    dataKey="total_revenue" 
                    fill="#0088FE" 
                    name="Total Revenue (₦)" 
                    label={{ position: "top" }} 
                />
            </BarChart>
        </ResponsiveContainer>
    </div>
                            </div>
                        </>
                    ) : (
                        <p>Loading...</p>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ProductDetails;
