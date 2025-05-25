// pages/product/[id].jsx
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import DashboardLayout from "@components/layout";
import ProductDrilldown from "@components/policies/productdrilldown";
import { API_BASE_URL } from "@utils/api";

const ProductDetailsPage = () => {
    const router = useRouter();
    const { id: productId } = router.query;
    const [productData, setProductData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState('');
    const [availableMonths, setAvailableMonths] = useState([]);

    useEffect(() => {
        const getMonthListForCurrentYear = () => {
            const months = [];
            const now = new Date();
            const currentYear = now.getFullYear();
            for (let i = 0; i < 12; i++) {
                const date = new Date(currentYear, i, 1);
                months.push({
                    value: `${currentYear}-${(i + 1).toString().padStart(2, '0')}`,
                    label: date.toLocaleString('default', { month: 'long' }),
                });
            }
            return months;
        };

        setAvailableMonths(getMonthListForCurrentYear());
        const now = new Date();
        setSelectedMonth(now.toISOString().slice(0, 7));

    }, []);

    const fetchProductDetails = async (month) => {
        if (!productId) return;
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const queryParams = month ? `?month=${month}` : '';
            const response = await fetch(`${API_BASE_URL}/transactions/product/${productId}${queryParams}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorMessage = await response.text();
                console.error(`API Error: ${response.status} - ${errorMessage}`);
                setError(`Failed to load product details: ${response.status}`);
                setLoading(false);
                return;
            }

            const data = await response.json();
            setProductData(data);
            console.log("Data fetched:", data);
        } catch (err) {
            console.error("Error fetching product details:", err);
            setError("Failed to load product details.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (productId) {
            fetchProductDetails(selectedMonth);
        }
    }, [productId, selectedMonth]);

    const handleMonthChange = (event) => {
        setSelectedMonth(event.target.value);
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="container-xxl flex-grow-1 container-p-y">
                    <p>Loading product details...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout>
                <div className="container-xxl flex-grow-1 container-p-y">
                    <p className="text-danger">Error: {error}</p>
                </div>
            </DashboardLayout>
        );
    }

    const productName = productData?.product?.name || 'Product Details';

    return (
        <DashboardLayout>
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className="d-flex justify-content-end align-items-center mb-3">
                    <div className="me-2" style={{ fontSize: '0.8rem' }}>Filter by Month:</div>
                    <div style={{ fontSize: '0.8rem' }}>
                        <select className="form-select form-select-sm" value={selectedMonth} onChange={handleMonthChange}>
                            <option value="">All</option>
                            {availableMonths.map(month => (
                                <option key={month.value} value={month.value}>{month.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
              
                <div className="container mt-4">
                    {productData && <ProductDrilldown productData={productData} />}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ProductDetailsPage;