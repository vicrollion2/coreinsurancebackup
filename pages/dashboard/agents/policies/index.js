import React, { useState, useEffect } from 'react';
import DashboardAgent from '@components/layoutagents';
import Link from "next/link";
import { fetchData } from '@utils/api';
import { getIsAgent, getIsApproved } from '@utils/auth'; // Import the helper function
import { FaExclamationTriangle } from 'react-icons/fa'; // Import the warning icon
import Image from 'next/image';

const DefaultImage = 'https://asseco.com/files/public/_processed_/csm_insurance_952d181a9a.png';

const PoliciesPage = () => {
    const [products, setProducts] = useState([]);
    const [userDepartment, setUserDepartment] = useState(null);
    const isAgent = getIsAgent();
    const isApproved = getIsApproved();

    useEffect(() => {
        const department = localStorage.getItem('department');
        setUserDepartment(department ? department.toLowerCase() : null);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await fetchData("products");
                if (Array.isArray(data)) {
                    const filteredProducts = data.filter(product =>
                        userDepartment === 'agents' && product.agents === 1
                    );
                    setProducts(filteredProducts);
                }
            } catch (error) {
                console.error("Error fetching and filtering products:", error);
            }
        };

        fetchProducts();
    }, [userDepartment]);

    if (!userDepartment) {
        return (
            <DashboardAgent>
                <div className="content-wrapper">
                    <div className="container-xxl flex-grow-1 container-p-y">
                        <div className="app-academy">
                            <div className="card mb-6">
                                <div className="card-body">
                                    <p>Could not determine your department to display relevant policies.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardAgent>
        );
    }

    if (isAgent && !isApproved) {
        return (
            <DashboardAgent>
                <div className="content-wrapper">
                    <div className="container-xxl flex-grow-1 container-p-y">
                        <div className="d-flex justify-content-center align-items-center vh-90">
                            <div className="text-center">
                                <FaExclamationTriangle size={70} className="text-warning mb-5" /> {/* Using react-icons */}
                                <h4 className="mb-3" style={{ fontSize: '1.8rem', fontWeight: 600 }}>Your Account is Pending Approval</h4>
                                <p className="mb-4" style={{ fontSize: '1.1rem' }}>You have not yet been approved to sell policies. Please wait for administrator approval.</p>
                                {/* You can add more informative content or contact information here */}
                                 {/* Add the "View Documents" button here */}
                                 <Link href="/dashboard/agents/profile" className="btn btn-primary">
                                    View/Update Documents
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardAgent>
        );
    }

    const subCategories = products.filter(product => product.parent_id !== null);
    const parentCategories = products.filter(product => product.parent_id === null);

    return (
        <DashboardAgent>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <div className="app-academy">
                        <div className="card mb-6">
                            <div className="card-header d-flex flex-wrap justify-content-between gap-4">
                                <div className="card-title mb-0 me-1">
                                    <h5 className="mb-0" style={{ fontWeight: 500, fontSize: '1.5rem' }}>Available Policies for Agents</h5>
                                    <p className="mb-0 text-body">
                                        {subCategories.length} Policies Found
                                    </p>
                                </div>
                            </div>
                            <div className="card-body mt-1">
                                <div className="row gy-4">
                                    {subCategories.map((subCategory) => {
                                        const parent = parentCategories.find(p => p.id === subCategory.parent_id);
                                        return (
                                            <div className="col-md-6 col-lg-4" key={subCategory.id}>
                                                <div className="card h-100 shadow-sm border">
                                                    <div className="card-body d-flex flex-column">
                                                        <div className="rounded-top overflow-hidden mb-3" style={{ height: '150px', backgroundColor: '#f8f9fa', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                            <Image
                                                                src={subCategory.image || DefaultImage}
                                                                alt={subCategory.name}
                                                                fill
                                                                className="img-fluid object-fit-cover w-100 h-100"
                                                                onError={(e) => { e.target.src = DefaultImage; }}
                                                            />
                                                        </div>
                                                        {parent && (
                                                            <div className="mb-2">
                                                                <span className="badge bg-primary rounded-pill text-white" style={{ fontSize: '0.9rem' }}>
                                                                    {parent.name}
                                                                </span>
                                                            </div>
                                                        )}
                                                        <h4 className="card-title mb-3" style={{ fontWeight: 700, fontSize: '1.4rem', color: '#333' }}>{subCategory.name}</h4>
                                                        <p className="card-text text-muted mb-4" style={{ fontSize: '0.95rem' }}>{subCategory.description}</p>
                                                        <Link
                                                            href={`products/${subCategory.name.toLowerCase().replace(/\s+/g, "-")}?id=${subCategory.id}&parent_id=${subCategory.parent_id}`}
                                                            className={`btn btn-sm btn-outline-primary mt-auto ${isAgent && !isApproved ? 'disabled' : ''}`}
                                                            style={{ fontWeight: 500 }}
                                                        >
                                                            Buy Now
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {subCategories.length === 0 && (
                                        <div className="col-12">
                                            <p>No Policies are currently relevant to your department (Agents).</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardAgent>
    );
};

export default PoliciesPage;