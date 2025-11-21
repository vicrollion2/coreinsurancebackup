import React, { useState } from "react";
import { useRouter } from "next/router";

const ProductNavigation = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(router.pathname); // Track the active tab

const basePath = "/dashboard/underwriters"

  const navItems = [
    { href: `${basePath}/general/children-education-endowment`, label: "Children Education Endowment", icon: "ri-graduation-cap-line" },
    { href: `${basePath}/general/termassurance`, label: "Term Assurance", icon: "ri-shield-line" },
    { href: `${basePath}/general/salary-protection-year`, label: "Salary Protection Year", icon: "ri-wallet-line" },
    { href: `${basePath}/general/flexible-endowment`, label: "Flexible Endowment", icon: "ri-hand-coin-line" },
    { href: `${basePath}/general/cappy-savings-plans`, label: "Cappy Savings Plans", icon: "ri-wallet-line" },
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

export default ProductNavigation;