// components/InnerNavigation.js
import React, { useState } from "react";
import { useRouter } from "next/router";

const InnerNavigation = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(router.pathname); // Track the active tab

  const basePath = "/dashboard/superadmin"; // Base path
 

  const navItems = [
    { href: `${basePath}/general/business`, label: "Business Profile", icon: "ri-building-line" },   
    { href: `${basePath}/general/roles`, label: "Roles and Permissions", icon: "ri-lock-line" },
    { href: `${basePath}/general/users`, label: "Users", icon: "ri-user-line" },
    { href: `${basePath}/general/usermanagement`, label: "User Management", icon: "ri-user-line" },
    { href: `${basePath}/general/department`, label: "Departments", icon: "ri-team-line" },
    { href: `${basePath}/general/subunits`, label: "Subunits", icon: "ri-function-line" },
    { href: `${basePath}/general/commissions`, label: "Product Commission", icon: "ri-check-line" },
    { href: `${basePath}/general/usercommissions`, label: "User Commission", icon: "ri-check-line" },
    { href: `${basePath}/general/sell`, label: "Sell Insurance", icon: "ri-function-line" },
    { href: `${basePath}/general/email`, label: "Emails", icon: "ri-function-line" },
    { href: `${basePath}/general/policies`, label: "Insurance", icon: "ri-function-line" },
    { href: `${basePath}/general/approval`, label: "Approvals", icon: "ri-check-line" },
    { href: `${basePath}/general/regions`, label: "Regions", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/branches`, label: "Branches", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/treaties`, label: "Treaty Table", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/uploadtreaty`, label: "Upload Treaty Table", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/reinsurecompanies`, label: "Reinsurance Companies", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/cedingcompanies`, label: "Ceding Companies", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/claimsapprovalsettings`, label: "Claims Approval", icon: "ri-map-pin-line" },
    { href: `${basePath}/general/policyapprovalsettings`, label: "Policy Approval", icon: "ri-map-pin-line" },
  ];

  const handleNavigation = (href) => {
    setActiveTab(href); // Set active tab state
    router.push(href);  // Navigate without reload
  };

  return (
    <div className="col-12 col-lg-4">
      <div className="d-flex flex-column mb-4">
        <ul className="nav nav-align-left nav-pills flex-column">
          {navItems.map((item) => (
            <li className="nav-item mb-1" key={item.href}>
              <button
                className={`nav-link ${activeTab === item.href ? "active" : ""}`}
                onClick={() => handleNavigation(item.href)}  // Navigate on click
              >
                <i className={`${item.icon} me-2`}></i>
                <span className="align-middle">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default InnerNavigation;
