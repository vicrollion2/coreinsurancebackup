import React, { useState } from 'react';
import Link from "next/link";

// Manual data - no API fetching
export const insuranceProducts = [
  {
    id: 1,
    name: "Motor Insurance",
    description: "Protect your vehicle with comprehensive or third-party coverage",
    image: "https://jjmgloballtd.com/coreinsuranceimages/motor-insurance.jpg",
    parent_id: null,
    hasModal: true,
    modalOptions: [
      {
        name: "Comprehensive Policy",
        description: "Full coverage including own damage and third party liability",
        url: "http://localhost:3000/dashboard/agents/products/comprehensive?id=3&parent_id=1"
      },
      {
        name: "Third Party Policy",
        description: "Covers third party injury and property damage",
        url: "http://localhost:3000/dashboard/agents/products/third-party?id=2&parent_id=1"
      }
    ]
  },
  {
    id: 2,
    name: "Other Insurance",
    description: "Various insurance products for different needs",
    image: "https://jjmgloballtd.com/coreinsuranceimages/package-policy.jpg",
    parent_id: null,
    hasModal: false,
    url: "/dashboard/agents/products/other-insurance"
  },
  {
    id: 3,
    name: "Individual Life",
    description: "Life insurance coverage for individuals",
    image: "https://jjmgloballtd.com/coreinsuranceimages/life-insurance.jpg",
    parent_id: null,
    hasModal: false,
    url: "/dashboard/agents/products/individual-life"
  },
  {
    id: 4,
    name: "Group Life",
    description: "Life insurance coverage for groups and organizations",
    image: "https://asseco.com/files/public/_processed_/csm_insurance_952d181a9a.png",
    parent_id: null,
    hasModal: false,
    url: "/dashboard/agents/products/group-life"
  }
];

export const DefaultImage = 'https://asseco.com/files/public/_processed_/csm_insurance_952d181a9a.png';

// Modal Component
export const PolicyModal = ({ isOpen, onClose, options, productName }) => {
  if (!isOpen) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Choose {productName} Policy</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row">
              {options.map((option, index) => (
                <div className="col-md-6 mb-3" key={index}>
                  <div className="card h-100 border">
                    <div className="card-body text-center">
                      <h6 className="card-title">{option.name}</h6>
                      <p className="card-text text-muted small">{option.description}</p>
                      <Link 
                        href={option.url} 
                        className="btn btn-primary btn-sm"
                        onClick={onClose}
                      >
                        Select
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Insurance Card Component
export const InsuranceCard = ({ product, onBuyClick, isAgent, isApproved }) => {
  return (
    <div className="col-md-6 col-lg-3" key={product.id}>
      <div className="card h-100 shadow-sm border">
        <div className="card-body d-flex flex-column">
          <div className="rounded-top overflow-hidden mb-3" style={{ height: '150px', backgroundColor: '#f8f9fa', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '100%', height: '300px' }}>
              <img
                src={product.image || DefaultImage}
                alt={product.name}
                className="img-fluid object-fit-cover w-100 h-100"
                style={{ position: 'absolute', top: 0, left: 0 }}
                onError={(e) => { e.target.src = DefaultImage; }}
              />
            </div>
          </div>
          
          <h4 className="card-title mb-3" style={{ fontWeight: 700, fontSize: '1.2rem', color: '#333' }}>
            {product.name}
          </h4>
          
          <p className="card-text text-muted mb-4" style={{ fontSize: '0.9rem' }}>
            {product.description}
          </p>
          
          <button
            onClick={() => onBuyClick(product)}
            className={`btn btn-sm btn-outline-primary mt-auto ${isAgent && !isApproved ? 'disabled' : ''}`}
            style={{ fontWeight: 500 }}
            disabled={isAgent && !isApproved}
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};