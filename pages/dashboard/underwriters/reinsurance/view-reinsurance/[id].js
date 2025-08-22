import DashboardLayout from '@components/layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { FaBuilding, FaPhone, FaMapMarkerAlt, FaShieldAlt, FaCalendarAlt, FaMoneyBillWave } from 'react-icons/fa';

const policyDetails = {
  policyNo: "RE-12345",
  reinsurer: "Swiss Re",
  coverageAmount: 50000000,
  premiumAmount: 2000000,
  totalBuildings: 5,
  liabilityCoverage: "Up to $5M per incident",
  exclusions: "Acts of war, nuclear hazards, intentional damages, fraud-related losses, terrorism acts",
  insuredCompany: {
    name: "ABC Holdings Ltd.",
    address: "123 Main Street, Lagos, Nigeria",
    contact: "+234 800 123 4567",
    industry: "Real Estate and Property Management",
    registeredSince: "1998",
    totalAssets: "NGN150M"
  },
  startDate: "01/01/2023",
  expiryDate: "01/01/2025",
  claimsHistory: "No major claims filed in the past 5 years",
  deductible: "NGN50,000 per incident",
  renewalStatus: "Pending Renewal",
  reinsuranceStructure: "Quota Share - 40% ceded to reinsurer",
  initialTransferPercent: "5%",
  actualTransferPercent: "3.5%",
  amountTransferred: "NGN700,000",
  transferDifference: "1.5% less than expected"
};

const ViewReinsurance = () => {
  const router = useRouter();
  const { id } = router.query;

  return (
    <DashboardLayout>
      <div className="container py-4">
        <h2 className="text-primary mb-4">Reinsurance Policy Details</h2>
        
        <div className="row g-4">
          {/* Coverage Details */}
          <div className="col-md-6">
            <div className="card p-3 shadow-sm border-bottom">
              <h5 className="text-info">Coverage Details</h5>
              <hr />
              <p><strong>Total Buildings Covered:</strong> {policyDetails.totalBuildings}</p>
              <p><strong>Liability Coverage:</strong> {policyDetails.liabilityCoverage}</p>
              <p><strong>Deductible:</strong> {policyDetails.deductible}</p>
              <p><strong>Exclusions:</strong> {policyDetails.exclusions}</p>
              <p><strong>Claims History:</strong> {policyDetails.claimsHistory}</p>
            </div>
          </div>

          {/* Reinsurance Information */}
          <div className="col-md-6">
            <div className="card p-3 shadow-sm border-bottom">
              <h5 className="text-info">Reinsurance Information</h5>
              <hr />
              <p><strong>Policy No:</strong> {policyDetails.policyNo}</p>
              <p><strong>Reinsurer:</strong> {policyDetails.reinsurer}</p>
              <p><strong>Coverage Amount:</strong> ${policyDetails.coverageAmount.toLocaleString()}</p>
              <p><strong>Premium:</strong> ${policyDetails.premiumAmount.toLocaleString()}</p>
              <p><strong>Reinsurance Structure:</strong> {policyDetails.reinsuranceStructure}</p>
            </div>
          </div>

          {/* Insured Company Details */}
          <div className="col-md-6">
            <div className="card p-3 shadow-sm border-bottom">
              <h5 className="text-info">Insured Company</h5>
              <hr />
              <p><FaBuilding className="me-2" /> <strong>Name:</strong> {policyDetails.insuredCompany.name}</p>
              <p><FaMapMarkerAlt className="me-2" /> <strong>Address:</strong> {policyDetails.insuredCompany.address}</p>
              <p><FaPhone className="me-2" /> <strong>Contact:</strong> {policyDetails.insuredCompany.contact}</p>
              <p><strong>Industry:</strong> {policyDetails.insuredCompany.industry}</p>
              <p><strong>Registered Since:</strong> {policyDetails.insuredCompany.registeredSince}</p>
              <p><strong>Total Assets:</strong> {policyDetails.insuredCompany.totalAssets}</p>
            </div>
          </div>

          {/* Policy Information */}
          <div className="col-md-6">
            <div className="card p-3 shadow-sm border-bottom">
              <h5 className="text-info">Policy Information</h5>
              <hr />
              <p><FaCalendarAlt className="me-2" /> <strong>Start Date:</strong> {policyDetails.startDate}</p>
              <p><FaCalendarAlt className="me-2" /> <strong>Expiry Date:</strong> {policyDetails.expiryDate}</p>
              <p><strong>Renewal Status:</strong> {policyDetails.renewalStatus}</p>
            </div>
          </div>

          {/* Transfer Details */}
          <div className="col-md-6">
            <div className="card p-3 shadow-sm border-bottom">
              <h5 className="text-info">Reinsurance Transfer Details</h5>
              <hr />
              <p><strong>Expected Transfer %:</strong> {policyDetails.initialTransferPercent}</p>
              <p><strong>Actual Transfer %:</strong> {policyDetails.actualTransferPercent}</p>
              <p><strong>Amount Transferred:</strong> {policyDetails.amountTransferred}</p>
              <p><strong>Transfer Difference:</strong> {policyDetails.transferDifference}</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewReinsurance;
