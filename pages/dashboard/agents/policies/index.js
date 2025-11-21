import React, { useState } from 'react';
import DashboardAgent from '@components/layoutagents';
import { getIsAgent, getIsApproved } from '@utils/auth';
import { FaExclamationTriangle } from 'react-icons/fa';
import { InsuranceCard, PolicyModal, insuranceProducts } from '@components/insurance/InsuranceProducts';

const PoliciesPage = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAgent = getIsAgent();
  const isApproved = getIsApproved();

  const handleBuyClick = (product) => {
    if (product.hasModal) {
      setSelectedProduct(product);
      setIsModalOpen(true);
    } else {
      // For products without modal, redirect directly
      window.location.href = product.url;
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  if (isAgent && !isApproved) {
    return (
      <DashboardAgent>
        <div className="content-wrapper">
          <div className="container-xxl flex-grow-1 container-p-y">
            <div className="d-flex justify-content-center align-items-center vh-90">
              <div className="text-center">
                <FaExclamationTriangle size={70} className="text-warning mb-5" />
                <h4 className="mb-3" style={{ fontSize: '1.8rem', fontWeight: 600 }}>Your Account is Pending Approval</h4>
                <p className="mb-4" style={{ fontSize: '1.1rem' }}>You have not yet been approved to sell policies. Please wait for administrator approval.</p>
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

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="app-academy">
            <div className="card mb-6">
              <div className="card-header d-flex flex-wrap justify-content-between gap-4">
                <div className="card-title mb-0 me-1">
                  <h5 className="mb-0" style={{ fontWeight: 500, fontSize: '1.5rem' }}>Available Insurance Products</h5>
                  <p className="mb-0 text-body">
                    {insuranceProducts.length} Products Available
                  </p>
                </div>
              </div>
              <div className="card-body mt-1">
                <div className="row gy-4">
                  {insuranceProducts.map((product) => (
                    <InsuranceCard
                      key={product.id}
                      product={product}
                      onBuyClick={handleBuyClick}
                      isAgent={isAgent}
                      isApproved={isApproved}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Policy Selection Modal */}
      <PolicyModal
        isOpen={isModalOpen}
        onClose={closeModal}
        options={selectedProduct?.modalOptions || []}
        productName={selectedProduct?.name || ''}
      />
    </DashboardAgent>
  );
};

export default PoliciesPage;