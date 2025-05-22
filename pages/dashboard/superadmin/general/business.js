import React, { useState } from 'react';
import DashboardLayout from '@components/layout';
import Link from "next/link";
import SidebarNavigation from "@components/settings/navigation";

const BusinessProfile = () => {
  const [formData, setFormData] = useState({
    businessName: '',
    businessType: '',
    registrationNumber: '',
    establishmentDate: '',
    businessAddress: '',
    primaryContactName: '',
    primaryContactEmail: '',
    primaryContactPhone: '',
    websiteUrl: '',
    socialLinks: {
      facebook: '',
      twitter: '',
      linkedin: '',
    },
    insuranceCategories: [],
    revenue: '',
    financialAuditYear: '',
    totalAssets: '',
    licenseNumber: '',
    regulatoryBody: '',
    complianceCertificates: '',
    numberOfEmployees: '',
    officeLocations: '',
    keyPartners: '',
    insuranceProducts: {
      policyPlans: '',
      claimProcess: '',
      customerSupport: '',
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      socialLinks: {
        ...formData.socialLinks,
        [name]: value,
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Business Profile Data:', formData);
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          {/* Navigation */}
          <SidebarNavigation />
          {/* /Navigation */}
          {/* Main Content */}
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                <h5 className="card-title">Business Profile</h5>
                <form onSubmit={handleSubmit}>
                  {/* Business Information */}
                  <div className="mb-3">
                    <label className="form-label">Business Name</label>
                    <input
                      type="text"
                      className="form-control"
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Business Type</label>
                    <input
                      type="text"
                      className="form-control"
                      name="businessType"
                      value={formData.businessType}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Business Registration Number</label>
                    <input
                      type="text"
                      className="form-control"
                      name="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Date of Establishment</label>
                    <input
                      type="date"
                      className="form-control"
                      name="establishmentDate"
                      value={formData.establishmentDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Business Address</label>
                    <input
                      type="text"
                      className="form-control"
                      name="businessAddress"
                      value={formData.businessAddress}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Contact Information */}
                  <div className="mb-3">
                    <label className="form-label">Primary Contact Name</label>
                    <input
                      type="text"
                      className="form-control"
                      name="primaryContactName"
                      value={formData.primaryContactName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Primary Contact Email</label>
                    <input
                      type="email"
                      className="form-control"
                      name="primaryContactEmail"
                      value={formData.primaryContactEmail}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Primary Contact Phone</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="primaryContactPhone"
                      value={formData.primaryContactPhone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Website URL</label>
                    <input
                      type="url"
                      className="form-control"
                      name="websiteUrl"
                      value={formData.websiteUrl}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Social Media Links</label>
                    <div className="d-flex">
                      <input
                        type="url"
                        className="form-control me-2"
                        name="facebook"
                        placeholder="Facebook"
                        value={formData.socialLinks.facebook}
                        onChange={handleSocialChange}
                      />
                      <input
                        type="url"
                        className="form-control me-2"
                        name="twitter"
                        placeholder="Twitter"
                        value={formData.socialLinks.twitter}
                        onChange={handleSocialChange}
                      />
                      <input
                        type="url"
                        className="form-control"
                        name="linkedin"
                        placeholder="LinkedIn"
                        value={formData.socialLinks.linkedin}
                        onChange={handleSocialChange}
                      />
                    </div>
                  </div>

                  {/* Insurance Categories */}
                  <div className="mb-3">
                    <label className="form-label">Types of Insurance Offered</label>
                    <select
                      multiple
                      className="form-control"
                      name="insuranceCategories"
                      value={formData.insuranceCategories}
                      onChange={handleChange}
                    >
                      <option value="life">Life Insurance</option>
                      <option value="health">Health Insurance</option>
                      <option value="auto">Auto Insurance</option>
                      <option value="property">Property Insurance</option>
                    </select>
                  </div>

                  {/* Financial Information */}
                  <div className="mb-3">
                    <label className="form-label">Revenue</label>
                    <input
                      type="number"
                      className="form-control"
                      name="revenue"
                      value={formData.revenue}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Year of Last Financial Audit</label>
                    <input
                      type="number"
                      className="form-control"
                      name="financialAuditYear"
                      value={formData.financialAuditYear}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Total Assets</label>
                    <input
                      type="number"
                      className="form-control"
                      name="totalAssets"
                      value={formData.totalAssets}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Regulatory Information */}
                  <div className="mb-3">
                    <label className="form-label">License Number</label>
                    <input
                      type="text"
                      className="form-control"
                      name="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Regulatory Body</label>
                    <input
                      type="text"
                      className="form-control"
                      name="regulatoryBody"
                      value={formData.regulatoryBody}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Compliance Certificates</label>
                    <input
                      type="text"
                      className="form-control"
                      name="complianceCertificates"
                      value={formData.complianceCertificates}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Operational Information */}
                  <div className="mb-3">
                    <label className="form-label">Number of Employees</label>
                    <input
                      type="number"
                      className="form-control"
                      name="numberOfEmployees"
                      value={formData.numberOfEmployees}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Office Locations</label>
                    <input
                      type="text"
                      className="form-control"
                      name="officeLocations"
                      value={formData.officeLocations}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Key Partners</label>
                    <input
                      type="text"
                      className="form-control"
                      name="keyPartners"
                      value={formData.keyPartners}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Insurance Products Details */}
                  <div className="mb-3">
                    <label className="form-label">Policy Plans</label>
                    <textarea
                      className="form-control"
                      name="policyPlans"
                      value={formData.insuranceProducts.policyPlans}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          insuranceProducts: {
                            ...formData.insuranceProducts,
                            policyPlans: e.target.value,
                          },
                        });
                      }}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Claim Process</label>
                    <textarea
                      className="form-control"
                      name="claimProcess"
                      value={formData.insuranceProducts.claimProcess}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          insuranceProducts: {
                            ...formData.insuranceProducts,
                            claimProcess: e.target.value,
                          },
                        });
                      }}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Customer Support</label>
                    <textarea
                      className="form-control"
                      name="customerSupport"
                      value={formData.insuranceProducts.customerSupport}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          insuranceProducts: {
                            ...formData.insuranceProducts,
                            customerSupport: e.target.value,
                          },
                        });
                      }}
                    ></textarea>
                  </div>

                  <button type="submit" className="btn btn-primary">Save Business Profile</button>
                </form>
              </div>
            </div>
          </div>
          {/* /Main Content */}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BusinessProfile;
