
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layoutunderwriter';
import Link from "next/link";
import { fetchData, API_BASE_URL } from '@utils/api';

const PoliciesPage = () => {
  const [policyData, setPolicyData] = useState({
    'motor-insurance': { pending: 0, approved: 0 },
    'other-insurance': { pending: 0, approved: 0 },
    'individual-life': { pending: 0, approved: 0 },
    'group-life': { pending: 0, approved: 0 }
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Static product data
  const staticProducts = [
    {
      id: "motor-insurance",
      name: "Motor Insurance",
      description: "Protect your vehicle with comprehensive or third-party coverage.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/motor-insurance.jpg",
    },
    {
      id: "other-insurance",
      name: "Other Insurance",
      description: "Various insurance products for different needs.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/package-policy.jpg",
    },
    {
      id: "individual-life",
      name: "Individual Life",
      description: "Life insurance coverage for individuals.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/life-insurance.jpg",
    },
    {
      id: "group-life",
      name: "Group Life",
      description: "Life insurance coverage for groups and organizations.",
      image: "https://asseco.com/files/public/_processed_/csm_insurance_952d181a9a.png",
    }
  ];

  // Fetch policy counts
  useEffect(() => {
    const fetchPolicyCounts = async () => {
      try {
        const data = await fetchData('policies/counts');
        setPolicyData(data);
      } catch (error) {
        console.error('Error fetching policy counts:', error);
      }
    };
    fetchPolicyCounts();
  }, []);

  const filteredProducts = staticProducts.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="app-academy">
            <div className="card mb-6">
              <div className="card-header d-flex flex-wrap justify-content-between gap-4">
                <div className="card-title mb-0 me-1">
                  <h5 className="mb-0">Manage Policies</h5>
                  <p className="mb-0 text-body">
                    {filteredProducts.length} Policy Categories
                  </p>
                </div>
                <div className="search-box w-100 w-md-auto">
                  <div className="input-group input-group-merge">
                    <span className="input-group-text" id="search-icon">
                      <i className="ri-search-line"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search policies..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="card-body mt-1">
                <div className="row gy-4">
                  {filteredProducts.map((product) => (
                    <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6" key={product.id}>
                      <div className="card h-100 shadow-none border">
                        <div className="card-body d-flex flex-column">
                          <div className="text-center mb-3">
                            <Link href={`/dashboard/underwriters/policies/products/${product.id}`}>
                              <div 
                                className="image-container rounded"
                                style={{
                                  width: '100%',
                                  height: '200px',
                                  overflow: 'hidden',
                                  backgroundColor: '#f8f9fa'
                                }}
                              >
                                <img
                                  className="img-fluid w-100 h-100"
                                  src={product.image}
                                  alt={product.name}
                                  style={{ objectFit: 'cover', objectPosition: 'center' }}
                                  loading="lazy"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.parentElement.innerHTML = `<div style="color: #6c757d; font-size: 16px; text-align: center;">${product.name}</div>`;
                                  }}
                                />
                              </div>
                            </Link>
                          </div>
                          <div className="flex-grow-1">
                            <Link href={`/dashboard/underwriters/policies/products/${product.id}`} className="h5 text-decoration-none text-dark">
                              {product.name}
                            </Link>
                            <p className="mt-2 text-muted small">{product.description}</p>
                            <div className="d-flex flex-column text-muted small mb-3">
                              <span>Pending: {policyData[product.id]?.pending || 0}</span>
                              <span>Approved: {policyData[product.id]?.approved || 0}</span>
                            </div>
                          </div>
                          <div className="mt-auto">
                            <Link 
                              href={`/dashboard/underwriters/policies/products/${product.id}`}
                              className="w-100 btn btn-outline-primary d-flex align-items-center"
                            >
                              <span className="me-2">Manage Policies</span>
                              <i className="ri-arrow-right-line ri-16px"></i>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="text-center py-5">
                      <i className="ri-search-line ri-4x text-muted"></i>
                      <h5 className="text-muted">No policies found</h5>
                      <p className="text-muted">Try adjusting your search terms</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        .image-container { transition: transform 0.3s ease; }
        .image-container:hover { transform: scale(1.02); }
        .card { transition: box-shadow 0.3s ease; }
        .card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important; }
      `}</style>
    </DashboardLayout>
  );
};

export default PoliciesPage;
