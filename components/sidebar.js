import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';

const Sidebar = () => {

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
      <div className="app-brand demo" style={{ marginBottom: '40px', marginTop: '40px' }}> {/* Add margin to move logo down */}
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
        <Link href="/dashboard/superadmin" legacyBehavior>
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
  
        <li className={`menu-item ${activeMenu === 'marketers' ? 'open' : ''}`}>
        <Link href="/dashboard/superadmin/customers/customers" legacyBehavior>
          <a className="menu-link">
          <i className="menu-icon tf-icons ri-user-line"></i>
            <div data-i18n="Customers">Customers</div>
          </a>
          </Link>
  </li>
     
  <li className={`menu-item ${activeMenu === 'marketers' ? 'open' : ''}`}>
        <Link href="/dashboard/superadmin/marketers" legacyBehavior>
          <a className="menu-link">
          <i className="menu-icon tf-icons ri-user-line"></i>
            <div data-i18n="Marketers">Marketers</div>
          </a>
          </Link>
  </li>

    
  <li className={`menu-item ${activeMenu === 'marketers' ? 'open' : ''}`}>
        <Link href="/dashboard/superadmin/agents" legacyBehavior>
          <a className="menu-link">
          <i className="menu-icon tf-icons ri-user-line"></i>
            <div data-i18n="Agents">Agents</div>
          </a>
          </Link>
  </li>

     
  <li className={`menu-item ${activeMenu === 'marketers' ? 'open' : ''}`}>
        <Link href="/dashboard/superadmin/brokers" legacyBehavior>
          <a className="menu-link">
          <i className="menu-icon tf-icons ri-user-line"></i>
            <div data-i18n="Broker">Broker</div>
          </a>
          </Link>
  </li>


       

        <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Policy Management">Product Management</span>
            </li>
        
            <li class="menu-item">
            <Link href="/dashboard/superadmin/policies/allpolicies" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Create Policy">Create Policy</div>
                  </a>
                  </Link>
             
                <li class="menu-item">
                <Link href="/dashboard/superadmin/policies/managepolicy" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Manage Policies">Manage Policies</div>
                  </a>
                  </Link>
                </li>
               
               
            </li>


            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Policy Management">Approvals</span>
            </li>
        
            <li class="menu-item">
            <Link href="/dashboard/superadmin/approvals/agents" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Create Policy">Approvals</div>
                  </a>
                  </Link>
             
                
               
            </li>

       


            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="ReInsurance">ReInsurance</span>
            </li>
        
            <li class="menu-item">
            <Link href="/dashboard/superadmin/reinsurance" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Manage Reinsurance">Manage Reinsurance</div>
                  </a>
                  </Link>
             
               
               
            </li>



			
		
            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Claim Management">Claim Management</span>
            </li>

            
            <li class="menu-item">
                <Link href="/dashboard/superadmin/claims/allclaims" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Claims">Claims</div>
                  </a>
                  </Link>
                </li>
      
                  <li class="menu-item">
                <Link href="/dashboard/superadmin/claims/pendingclaims" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Pending Claims">Pending Claims</div>
                  </a>
                  </Link>
             
        
				
				   <li class="menu-item">
           <Link href="/dashboard/superadmin/claims/processingclaims" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Processing Claims">Processing Claims</div>
                  </a>
                  </Link>
                </li>
				
				<li class="menu-item">
        <Link href="/dashboard/superadmin/claims/completedclaims" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Completed Claims">Completed Claims</div>
                  </a>
                  </Link>
                </li>
				
				<li class="menu-item">
        <Link href="/dashboard/superadmin/claims/declinedclaims" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Declined Claims">Declined Claims</div>
                  </a>
                  </Link>
                </li>
               
               
            </li>



            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Sales">Sales</span>
            </li>
        
            <li class="menu-item">
         
             
                <li class="menu-item">
                <Link href="/dashboard/superadmin/invoices" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Invoices">Invoices</div>
                  </a>
                  </Link>
                </li>

                <li class="menu-item">
                <Link href="/dashboard/superadmin/policies/managepolicy" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Credit Notes">Credit Notes</div>
                  </a>
                  </Link>
                </li>
               
               
            </li>



            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Policy Management">Finance</span>
            </li>
        
            <li class="menu-item">
         
             
                <li class="menu-item">
                <Link href="/dashboard/superadmin/finance" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="dashboard">Dashboard</div>
                  </a>
                  </Link>
                </li>

                <li class="menu-item">
                <Link href="/dashboard/superadmin/policies/managepolicy" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bill-line"></i>
                    <div data-i18n="Credit Notes">Credit Notes</div>
                  </a>
                  </Link>
                </li>
               
               
            </li>


            
        







            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Reports & Analytics">Reports & Analytics</span>
            </li>
            <li class="menu-item">
                <Link href="/dashboard/superadmin/reports/customers" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                    <div data-i18n="Buy Policy">Customers</div>
                  </a>
                  </Link>
                </li>

                <li class="menu-item">
                <Link href="/dashboard/superadmin/reports/marketers" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                    <div data-i18n="Buy Policy">Marketers</div>
                  </a>
                  </Link>
                </li>

                <li class="menu-item">
                <Link href="/dashboard/superadmin/reports/agents" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                    <div data-i18n="Buy Policy">Agents</div>
                  </a>
                  </Link>
                </li>
          
                <li class="menu-item">
                <Link href="/dashboard/superadmin/reports/brokers" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                    <div data-i18n="Buy Policy">Brokers</div>
                  </a>
                  </Link>
                </li>
            
                <li class="menu-item">
                <Link href="/dashboard/superadmin/reports/policy" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                    <div data-i18n="Buy Policy">Policies</div>
                  </a>
                  </Link>
                </li>


                <li class="menu-item">
                <Link href="/dashboard/superadmin/reports/claims" legacyBehavior>
                  <a href="#" class="menu-link">
				  <i class="menu-icon tf-icons ri-bar-chart-2-line"></i>
                    <div data-i18n="Buy Policy">Claims</div>
                  </a>
                  </Link>
                </li>
            
       
      

          
            <li class="menu-header mt-5">
              <span class="menu-header-text" data-i18n="Misc">Settings</span>
            </li>
           

            
        <li className={`menu-item ${activeMenu === 'marketers' ? 'open' : ''}`}>
        <Link href="/dashboard/superadmin/general/business" legacyBehavior>
          <a className="menu-link">
          <i class="menu-icon tf-icons ri-lifebuoy-line"></i>
                <div data-i18n="Support">General</div>
          </a>
          </Link>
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

export default Sidebar;
