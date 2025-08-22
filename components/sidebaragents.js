import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';

const Sidebaragent = () => {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = useState(null); // State to track the active top-level menu
  const [isHeadAgentStored, setIsHeadAgentStored] = useState(false);
  const [agentId, setAgentId] = useState(null);

  useEffect(() => {
    const storedIsAgentHead = localStorage.getItem('isAgentHead');
    if (storedIsAgentHead === 'true') {
      setIsHeadAgentStored(true);
    }
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      setAgentId(parsedUser?.id);
    }
  }, []);

  const handleMenuItemClick = (menuItem) => {
    setActiveMenu(menuItem);
  };

  const toggleSubMenu = (menu) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const handleMenuClick = () => {
    // Close sidebar
    document.body.classList.remove('layout-menu-expanded');
  
    // Hide overlay
    const overlay = document.querySelector('.layout-overlay');
    if (overlay) {
      overlay.classList.remove('d-block');
    }
  };

  const handleLogout = () => {
    // Clear session data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('department');
    localStorage.removeItem('subunit');
    localStorage.removeItem('isAgent');
    localStorage.removeItem('isApproved');
    localStorage.removeItem('hasLicense');
    localStorage.removeItem('isAgentHead');

    router.push('/auth/login');
  };

  const handleAgentLogout = () => {
    // Clear session data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('department');
    localStorage.removeItem('subunit');
    localStorage.removeItem('isAgent');
    localStorage.removeItem('isApproved');
    localStorage.removeItem('hasLicense');
    localStorage.removeItem('isAgentHead');

    router.push('/auth/agentlogin');
  };

  const dashboardLink = isHeadAgentStored ? '/dashboard/agents/admindashboard' : '/dashboard/agents';
  const analyticDashboardLink = agentId ? `/dashboard/agents/agents/${agentId}` : '#'; // Corrected link
  // New link for agent-specific claims, using the agentId
  const agentClaimsLink = agentId ? `/dashboard/agents/claims/${agentId}` : '#';

  const agentAllClaimsLink = agentId ? `/dashboard/agents/claims/allclaims` : '#';


  return (
    <aside id="layout-menu" className="layout-menu menu-vertical menu bg-menu-theme">
      <div className="app-brand demo" style={{ marginBottom: '60px', marginTop: '80px' }}>
        <a href="#" className="app-brand-link">
          <span className="app-brand-logo demo">
            <a href="#" className="auth-cover-brand d-flex align-items-center gap-2">
              <Image src="/assets/img/favicon/logosa.png" width={170} height={0} layout="intrinsic" alt="Logo" />
            </a>
          </span>
        </a>
      </div>

      <div className="menu-inner-shadow"></div>

      <ul className="menu-inner py-1">
        <li
          className={`menu-item ${activeMenu === 'dashboard' || router.pathname === '/dashboard/agents' || router.pathname === '/dashboard/agents/admindashboard' ? 'active' : ''}`}
          onClick={() => handleMenuItemClick('dashboard')}
        >
          <Link href={dashboardLink}  legacyBehavior>
            <a className="menu-link" onClick={handleMenuClick}>
              <i className="menu-icon tf-icons ri-home-smile-line"></i>
              <div data-i18n="Dashboard">Dashboard</div>
            </a>
          </Link>
        </li>

       {/* Analytic Dashboard */}
        <li
          className={`menu-item ${router.pathname.startsWith('/dashboard/agents/agents') || activeMenu === 'analytic-dashboard' ? 'active' : ''}`}
          onClick={() => handleMenuItemClick('analytic-dashboard')}
        >
          <Link href={analyticDashboardLink}  legacyBehavior>
            <a className="menu-link" onClick={handleMenuClick}>
              <i className="menu-icon tf-icons ri-bar-chart-line"></i>
              <div data-i18n="Analytic Dashboard">Analytic Dashboard</div>
            </a>
          </Link>
        </li>


        {/* Approvals - Visible only for Head Agents */}
        {isHeadAgentStored && (
          <>
            <li className="menu-header mt-5">
              <span className="menu-header-text" data-i18n="Approvals">Agent Management</span>
            </li>
            <li
              className={`menu-item ${activeMenu === 'agent-approvals' || router.pathname === '/dashboard/agents/approvals/agents' ? 'active' : ''}`}
              onClick={() => handleMenuItemClick('agent-approvals')}
            >
              <Link href="/dashboard/agents/approvals/agents"  legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <i className="menu-icon tf-icons ri-bill-line"></i>
                  <div data-i18n="Agent Approvals">Agent Approvals</div>
                </a>
              </Link>
            </li>

        

            <li
              className={`menu-item ${activeMenu === 'manage-referrals' || router.pathname === '/dashboard/agents/policies/manageApprovedAgents' ? 'active' : ''}`}
              onClick={() => handleMenuItemClick('manage-referrals')}
            >
              <Link href="/dashboard/agents/approvals/manageApprovedAgents"  legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <i className="menu-icon tf-icons ri-bill-line"></i>
                  <div data-i18n="Manage Referrals">Manage Referrals</div>
                </a>
              </Link>
            </li>

            <li
              className={`menu-item ${activeMenu === 'manage-agent-policies' || router.pathname === '/dashboard/agents/policies/manageagentpolicy' ? 'active' : ''}`}
              onClick={() => handleMenuItemClick('manage-agent-policies')}
            >
              <Link href="/dashboard/agents/policies/manageagentpolicy"  legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <i className="menu-icon tf-icons ri-bill-line"></i>
                  <div data-i18n="Manage Agent Policies">Manage Agent Policies</div>
                </a>
              </Link>
            </li>

          </>
        )}

        <li
          className={`menu-item ${activeMenu === 'myreferrals' || router.pathname === '/dashboard/agents/approvals/myreferrals' ? 'active' : ''}`}
          onClick={() => handleMenuItemClick('myreferrals')}
        >
          <Link href="/dashboard/agents/approvals/myreferrals"  legacyBehavior>
            <a className="menu-link" onClick={handleMenuClick}>
              <i className="menu-icon tf-icons ri-bill-line"></i>
              <div data-i18n="My Referrals">My Referrals</div>
            </a>
          </Link>
        </li>


        <li className="menu-header mt-5">
          <span className="menu-header-text" data-i18n="Policy Management">Product Management</span>
        </li>

        <li
          className={`menu-item ${activeMenu === 'manage-policies' || router.pathname === '/dashboard/agents/policies/managepolicy' ? 'active' : ''}`}
          onClick={() => handleMenuItemClick('manage-policies')}
        >
          <Link href="/dashboard/agents/policies/managepolicy"  legacyBehavior>
            <a className="menu-link" onClick={handleMenuClick}>
              <i className="menu-icon tf-icons ri-bill-line"></i>
              <div data-i18n="Manage My Policies">Manage My Policies</div>
            </a>
          </Link>
        </li>
        <li
          className={`menu-item ${activeMenu === 'buy-policy' || router.pathname === '/dashboard/agents/policies' ? 'active' : ''}`}
          onClick={() => handleMenuItemClick('buy-policy')}
        >
          <Link href="/dashboard/agents/policies"  legacyBehavior>
            <a className="menu-link" onClick={handleMenuClick}>
              <i className="menu-icon tf-icons ri-bill-line"></i>
              <div data-i18n="Buy Policy">Buy Policy</div>
            </a>
          </Link>
        </li>

    

        <li className="menu-header mt-5">
          <span className="menu-header-text" data-i18n="Claim Management">Claim Management</span>
        </li>

        <li className={`menu-item ${activeMenu === 'claims-main' || router.pathname.startsWith('/agents/claims/') ? 'open active' : ''}`}>
          <a onClick={() => toggleSubMenu('claims-main')} className="menu-link menu-toggle">
            <i className="menu-icon tf-icons ri-bill-line"></i>
            <div data-i18n="Claims">Claims</div>
          </a>
          <ul className="menu-sub">
            <li className={`menu-item ${router.pathname === agentClaimsLink ? 'active' : ''}`} onClick={() => handleMenuItemClick('create-claims')}>
              <Link href={agentClaimsLink} legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <div data-i18n="All Claims">Create Claim</div>
                </a>
              </Link>
            </li>

            <li className={`menu-item ${router.pathname === agentAllClaimsLink ? 'active' : ''}`} onClick={() => handleMenuItemClick('all-claims')}>
              <Link href={agentAllClaimsLink} legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <div data-i18n="All Claims">All Claims</div>
                </a>
              </Link>
            </li>
            {/* The individual status links will now go to the same page, with filtering handled there */}
            <li className={`menu-item ${router.pathname === agentClaimsLink ? 'active' : ''}`} onClick={() => handleMenuItemClick('pending-claims')}>
              <Link href={agentClaimsLink} legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <div data-i18n="Pending Claims">Pending Claims</div>
                </a>
              </Link>
            </li>
            <li className={`menu-item ${router.pathname === agentClaimsLink ? 'active' : ''}`} onClick={() => handleMenuItemClick('processing-claims')}>
              <Link href={agentClaimsLink} legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <div data-i18n="Processing Claims">Processing Claims</div>
                </a>
              </Link>
            </li>
            <li className={`menu-item ${router.pathname === agentClaimsLink ? 'active' : ''}`} onClick={() => handleMenuItemClick('completed-claims')}>
              <Link href={agentClaimsLink} legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <div data-i18n="Completed Claims">Completed Claims</div>
                </a>
              </Link>
            </li>
            <li className={`menu-item ${router.pathname === agentClaimsLink ? 'active' : ''}`} onClick={() => handleMenuItemClick('declined-claims')}>
              <Link href={agentClaimsLink} legacyBehavior>
                <a className="menu-link" onClick={handleMenuClick}>
                  <div data-i18n="Declined Claims">Declined Claims</div>
                </a>
              </Link>
            </li>
          </ul>
        </li>

        

        <li className="menu-header mt-5">
          <span className="menu-header-text" data-i18n="Reports & Analytics">Reports & Analytics</span>
        </li>
        <li className={`menu-item ${activeMenu === 'customers-report' ? 'active' : ''}`} onClick={() => handleMenuItemClick('customers-report')}>
          <a href="#" className="menu-link">
            <i className="menu-icon tf-icons ri-bar-chart-2-line"></i>
            <div data-i18n="Customers">Customers</div>
          </a>
        </li>
        <li className={`menu-item ${activeMenu === 'policies-report' ? 'active' : ''}`} onClick={() => handleMenuItemClick('policies-report')}>
          <a href="#" className="menu-link">
            <i className="menu-icon tf-icons ri-map-2-line"></i>
            <div data-i18n="Policies">Policies</div>
          </a>
        </li>
        <li className={`menu-item ${activeMenu === 'claims-report' ? 'active' : ''}`} onClick={() => handleMenuItemClick('claims-report')}>
          <a href="#" className="menu-link">
            <i className="menu-icon tf-icons ri-map-2-line"></i>
            <div data-i18n="Claims">Claims</div>
          </a>
        </li>

    

        <li className="menu-header mt-5">
          <span className="menu-header-text" data-i18n="Settings">Settings</span>
        </li>
        <li className={`menu-item ${activeMenu === 'general-settings' ? 'active' : ''}`} onClick={() => handleMenuItemClick('general-settings')}>

        <Link href="/dashboard/agents/profile"  legacyBehavior>
            <a className="menu-link" onClick={handleMenuClick}>
              <i className="menu-icon tf-icons ri-lifebuoy-line"></i>
              <div data-i18n="Profile">Profile</div>
            </a>
          </Link>
          
        </li>
        {isHeadAgentStored ? (
  <li className={`menu-item ${activeMenu === 'logout' ? 'active' : ''}`} onClick={() => handleMenuItemClick('logout')}>
    <a onClick={handleLogout} className="menu-link cursor-pointer">
      <i className="menu-icon tf-icons ri-article-line"></i>
      <div data-i18n="Log out">Log out</div>
    </a>
  </li>
) : (
  <li className={`menu-item ${activeMenu === 'logout' ? 'active' : ''}`} onClick={() => handleMenuItemClick('logout')}>
    <a onClick={handleAgentLogout} className="menu-link cursor-pointer">
      <i className="menu-icon tf-icons ri-article-line"></i>
      <div data-i18n="Log out">Log out</div>
    </a>
  </li>
)}

        
      </ul>
    </aside>
  );
};

export default Sidebaragent;