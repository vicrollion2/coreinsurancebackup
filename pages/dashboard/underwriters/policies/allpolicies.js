import React, { useState } from 'react';
import DashboardLayout from '@components/layoutunderwriter';
import Link from "next/link";

const PoliciesPage = () => {
  // Static product data with URL-friendly IDs
  const staticProducts = [
    {
      id: "motor-insurance", // Changed from 1 to "motor-insurance"
      name: "Motor Insurance",
      description: "Motor insurance covering various policy types.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/motor-insurance.jpg",
      childCount: 1,
    },
    {
      id: "life-insurance", // Changed from 2 to "life-insurance"
      name: "Life Insurance",
      description: "Life insurance policies for individuals and families.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/life-insurance.jpg",
      childCount: 1,
    },
    {
      id: "fire-insurance", // Changed from 3 to "fire-insurance"
      name: "Fire and Special Perils Insurance",
      description: "Fire and Special Perils Insurance.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/fire-insurance.jpg",
      childCount: 1,
    },
    {
      id: "household-insurance", // Changed from 4 to "household-insurance"
      name: "Household and Owners",
      description: "Household and Owners Insurance.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/household-insurance.jpg",
      childCount: 1,
    },
    {
      id: "marine-cargo", // Changed from 5 to "marine-cargo"
      name: "Marine Cargo",
      description: "Marine cargo insurance for shipping goods.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/marine-cargo.jpg",
      childCount: 1,
    },
    {
      id: "marine-hull", // Changed from 6 to "marine-hull"
      name: "Marine Hull",
      description: "Marine hull insurance for vessels and ships.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/marine-hull.jpg",
      childCount: 1,
    },
    {
      id: "bonds", // Changed from 7 to "bonds"
      name: "Bonds",
      description: "Various bond insurance policies.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/bonds.jpg",
      childCount: 1,
    },
    {
      id: "engineering", // Changed from 8 to "engineering"
      name: "Engineering",
      description: "Engineering project insurance coverage.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/engineering.jpg",
      childCount: 1,
    },
    {
      id: "general-accident", // Changed from 9 to "general-accident"
      name: "General Accident",
      description: "General accident insurance policies.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/general-accident.jpg",
      childCount: 1,
    },
    {
      id: "aviation", // Changed from 10 to "aviation"
      name: "Aviation",
      description: "Aviation insurance for aircraft and related risks.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/aviation.jpg",
      childCount: 1,
    },
    {
      id: "oil-and-gas", // Changed from 11 to "oil-and-gas"
      name: "Oil and Gas",
      description: "Insurance for oil and gas industry risks.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/oil-gas.jpg",
      childCount: 1,
    },
    {
      id: "package-policy", // Changed from 12 to "package-policy"
      name: "Package Policy",
      description: "Comprehensive package insurance policies.",
      image: "https://jjmgloballtd.com/coreinsuranceimages/package-policy.jpg",
      childCount: 1,
    }
  ];

  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProducts, setFilteredProducts] = useState(staticProducts);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (term === '') {
      setFilteredProducts(staticProducts);
    } else {
      const filtered = staticProducts.filter(product =>
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      );
      setFilteredProducts(filtered);
    }
  };

  const totalParents = filteredProducts.length;
  const totalChildren = filteredProducts.reduce((total, product) => total + product.childCount, 0);

  return (
    <DashboardLayout>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="app-academy">
            <div className="card mb-6">
              <div className="card-header d-flex flex-wrap justify-content-between gap-4">
                <div className="card-title mb-0 me-1">
                  <h5 className="mb-0">All Policies</h5>
                  <p className="mb-0 text-body">
                    {totalParents} Policies Found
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
                      aria-label="Search policies"
                      aria-describedby="search-icon"
                      value={searchTerm}
                      onChange={handleSearch}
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
                          {/* Image Section */}
                          <div className="text-center mb-3">
                            <Link href={`/products/${product.id}`}>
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
                                  style={{
                                    objectFit: 'cover',
                                    objectPosition: 'center'
                                  }}
                                  loading="lazy"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    const fallback = e.target.parentElement;
                                    if (fallback) {
                                      fallback.style.backgroundColor = '#e9ecef';
                                      fallback.style.display = 'flex';
                                      fallback.style.alignItems = 'center';
                                      fallback.style.justifyContent = 'center';
                                      fallback.innerHTML = `<div style="color: #6c757d; font-size: 16px; text-align: center;">${product.name}</div>`;
                                    }
                                  }}
                                />
                              </div>
                            </Link>
                          </div>
                          
                          {/* Content Section */}
                          <div className="flex-grow-1">
                            <Link href={`/products/${product.id}`} className="h5 text-decoration-none text-dark">
                              {product.name}
                            </Link>
                            <p className="mt-2 text-muted small">{product.description}</p>
                            <div className="d-flex align-items-center text-muted small mb-3">
                              <i className="ri-file-list-line me-1"></i>
                              <span>{product.childCount} Products</span>
                            </div>
                          </div>
                          
                          {/* Button Section */}
                          <div className="mt-auto">
                            <Link 
                              href={`products/${product.id}`}
                              className="w-100 btn btn-outline-primary d-flex align-items-center"
                            >
                              <span className="me-2">Buy Now</span>
                              <i className="ri-arrow-right-line ri-16px"></i>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* No Results Message */}
                {filteredProducts.length === 0 && (
                  <div className="text-center py-5">
                    <div className="mb-3">
                      <i className="ri-search-line ri-4x text-muted"></i>
                    </div>
                    <h5 className="text-muted">No policies found</h5>
                    <p className="text-muted">Try adjusting your search terms</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .image-container {
          transition: transform 0.3s ease;
        }
        .image-container:hover {
          transform: scale(1.02);
        }
        .card {
          transition: box-shadow 0.3s ease;
        }
        .card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default PoliciesPage;