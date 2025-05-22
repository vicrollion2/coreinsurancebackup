import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';

const Sidebarmarketer = () => {

  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState(null);

  const toggleSubMenu = (menu) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const handleLogout = () => {
    // Clear session data or perform any other logout logic here
    // For example:
    // localStorage.removeItem('token');
    // or API call to log out
  
    // Redirect to the login page
    router.push('/auth/login');
  };



  return (
    <aside id="layout-menu" className="layout-menu menu-vertical menu bg-menu-theme">
      <div className="app-brand demo" style={{ marginBottom: '80px', marginTop: '40px' }}> {/* Add margin to move logo down */}
        <a href="#" className="app-brand-link">
          <span className="app-brand-logo demo">
          <a href="#" className="auth-cover-brand d-flex align-items-center gap-2">
         <Image src="/assets/img/favicon/logosa.png" width= {170} height={0} layout="intrinsic"/>
         </a>
        </span>
        
        </a>
      </div>
  
      <div className="menu-inner-shadow"></div>
  
      <ul className="menu-inner py-1">
      <li className="menu-item active">
        <Link href="/dashboard/marketers" legacyBehavior>
          <a className="menu-link">
            <i className="menu-icon tf-icons ri-home-smile-line"></i>
            <div data-i18n="Dashboard">Dashboard</div>
          </a>
          </Link>
        </li>
  
        <li className="menu-header mt-5">
          <span className="menu-header-text" data-i18n="User Management">
            User Management
          </span>
        </li>
  
        {/* Customers Menu */}
        <li className={`menu-item ${activeMenu === 'customers' ? 'open' : ''}`}>
          <a
            onClick={() => toggleSubMenu('customers')}
            className="menu-link menu-toggle"
          >
            <i className="menu-icon tf-icons ri-user-line"></i>
            <div data-i18n="Customers">Customers</div>
          </a>
          <ul className="menu-sub">
            <li className="menu-item">
              <a href="#" className="menu-link">
                <div data-i18n="All Customers">All Customers</div>
              </a>
            </li>
            <li className="menu-item">
              <a href="#" className="menu-link">
                <div data-i18n="Profile">Profile</div>
              </a>
            </li>
          </ul>
        </li>
  
  
        {/* Marketers Menu */}
        <li className={`menu-item ${activeMenu === 'marketers' ? 'open' : ''}`}>
          <a
            onClick={() => toggleSubMenu('marketers')}
            className="menu-link menu-toggle"
          >
            <i className="menu-icon tf-icons ri-user-line"></i>
            <div data-i18n="Marketers">Marketers</div>
          </a>
          <ul className="menu-sub">
            <li className="menu-item">
              <a href="app-user-list.html" className="menu-link">
                <div data-i18n="All Marketers">All Marketers</div>
              </a>
            </li>
            <li className="menu-item">
              <a href="app-user-view-account.html" className="menu-link">
                <div data-i18n="Profile">Profile</div>
              </a>
            </li>
          </ul>
        </li>

        
        <li className="menu-item">
  <Link href="/dashboard/marketers/staff" legacyBehavior>
    <a className="menu-link menu-toggle">
      <i className="menu-icon tf-icons ri-user-line"></i>
      <div data-i18n="Staff">Staff</div>
    </a>
  </Link>
</li>

        {/* Agents Menu */}
        

        {/* Brokers Menu */}
    
        <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Policy Management">Product Management</span>
            </li>
        
            <li class="menu-item">
                        
                <li class="menu-item">
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Manage Policies">Manage Policies</div>
                  </a>
                </li>
                <li class="menu-item">
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Buy Policy">Buy Policy</div>
                  </a>
                </li>
               
            </li>

            <li className="menu-item">
  <Link href="dashboard/marketer/staff" legacyBehavior>
    <a className="menu-link menu-toggle">
      <i className="menu-icon tf-icons ri-user-line"></i>
      <div data-i18n="Brokers">Staff</div>
    </a>
  </Link>
</li>

			
		
            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Claim Management">Claim Management</span>
            </li>
      
            <li class="menu-item">
              <a href="#" class="menu-link">
                <i class="menu-icon tf-icons ri-bill-line"></i>
                <div data-i18n="Claims">Claims</div>
              </a>
             
                <li class="menu-item">
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Pending Claims">Pending Claims</div>
                  </a>
                </li>
				
				   <li class="menu-item">
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Processing Claims">Processing Claims</div>
                  </a>
                </li>
				
				<li class="menu-item">
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Completed Claims">Completed Claims</div>
                  </a>
                </li>
				
				<li class="menu-item">
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Declined Claims">Declined Claims</div>
                  </a>
                </li>
               
               
            </li>


            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Reports & Analytics">Reports & Analytics</span>
            </li>
            <li class="menu-item">
              <a href="#" class="menu-link">
              <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                <div data-i18n="Customers">Customers</div>
              </a>
            </li>
            <li class="menu-item">
              <a href="#" class="menu-link">
              <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                <div data-i18n="Marketers">Marketers</div>
              </a>
            </li>
            
            <li class="menu-item">
              <a href="#" class="menu-link">
                <i class="menu-icon tf-icons ri-map-2-line"></i>
                <div data-i18n="Policies">Policies</div>
              </a>
            </li>
			   <li class="menu-item">
              <a href="#" class="menu-link">
                <i class="menu-icon tf-icons ri-map-2-line"></i>
                <div data-i18n="Claims">Claims</div>
              </a>
            </li>

          
            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Misc">Settings</span>
            </li>
            <li class="menu-item">
              <a href="#" target="_blank" class="menu-link">
                <i class="menu-icon tf-icons ri-lifebuoy-line"></i>
                <div data-i18n="Support">General</div>
              </a>
            </li>
            <li class="menu-item">
              <a
                href="#"
                target="_blank"
                class="menu-link">
                <i class="menu-icon tf-icons ri-article-line"></i>
                <div data-i18n="Documentation">Configuration</div>
              </a>
            </li>

            <li className="menu-item">
      <a href="#" onClick={handleLogout} className="menu-link">
        <i className="menu-icon tf-icons ri-article-line"></i>
        <div data-i18n="Log out">Log out</div>
      </a>
    </li>
          </ul>
        </aside>
  );
};

export default Sidebarmarketer;
