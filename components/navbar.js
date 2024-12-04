import Head from 'next/head';
import Script from 'next/script';
import Sidebar from './sidebar'; 
import Footer from './Footer'; 
import Link from 'next/link';
import Image from 'next/image';




const NavBar = ({ children }) => {

    return (
        <>
 
 
    <nav
            className="layout-navbar container-xxl navbar navbar-expand-xl navbar-detached align-items-center bg-navbar-theme"
            id="layout-navbar">
            <div className="layout-menu-toggle navbar-nav align-items-xl-center me-4 me-xl-0 d-xl-none">
              <a className="nav-item nav-link px-0 me-xl-6" href="javascript:void(0)">
                <i className="ri-menu-fill ri-22px"></i>
              </a>
            </div>

            <div className="navbar-nav-right d-flex align-items-center" id="navbar-collapse">
           
              <div className="navbar-nav align-items-center">
                <div className="nav-item navbar-search-wrapper mb-0">
                  <a className="nav-item nav-link search-toggler fw-normal px-0" href="javascript:void(0);">
                    <i className="ri-search-line ri-22px scaleX-n1-rtl me-3"></i>
                    <span className="d-none d-md-inline-block text-muted">Search (Ctrl+/)</span>
                  </a>
                </div>
              </div>
           

              <ul className="navbar-nav flex-row align-items-center ms-auto">
               
                <li className="nav-item dropdown-language dropdown">
                  <a
                    className="nav-link btn btn-text-secondary rounded-pill btn-icon dropdown-toggle hide-arrow"
                    href="javascript:void(0);"
                    data-bs-toggle="dropdown">
                    <i className="ri-translate-2 ri-22px"></i>
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-language="en" data-text-direction="ltr">
                        <span className="align-middle">English</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-language="fr" data-text-direction="ltr">
                        <span className="align-middle">French</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-language="ar" data-text-direction="rtl">
                        <span className="align-middle">Arabic</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-language="de" data-text-direction="ltr">
                        <span className="align-middle">German</span>
                      </a>
                    </li>
                  </ul>
                </li>
       
                <li className="nav-item dropdown-style-switcher dropdown me-1 me-xl-0">
                  <a
                    className="nav-link btn btn-text-secondary rounded-pill btn-icon dropdown-toggle hide-arrow"
                    href="javascript:void(0);"
                    data-bs-toggle="dropdown">
                    <i className="ri-22px"></i>
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end dropdown-styles">
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-theme="light">
                        <span className="align-middle"><i className="ri-sun-line ri-22px me-3"></i>Light</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-theme="dark">
                        <span className="align-middle"><i className="ri-moon-clear-line ri-22px me-3"></i>Dark</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="javascript:void(0);" data-theme="system">
                        <span className="align-middle"><i className="ri-computer-line ri-22px me-3"></i>System</span>
                      </a>
                    </li>
                  </ul>
                </li>
          
               
             
                <li className="nav-item navbar-dropdown dropdown-user dropdown">
                  <a className="nav-link dropdown-toggle hide-arrow" href="javascript:void(0);" data-bs-toggle="dropdown">
                    <div className="avatar avatar-online">
                      <Image src="/assets/img/avatars/1.png" alt className="rounded-circle" width={100} height={0} layout="intrinsic"/>
                    </div>
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <a className="dropdown-item" href="pages-account-settings-account.html">
                        <div className="d-flex">
                          <div className="flex-shrink-0 me-2">
                            <div className="avatar avatar-online">
                              <Image src="/assets/img/avatars/1.png" alt className="rounded-circle" width={100} height={0} layout="intrinsic"/>
                            </div>
                          </div>
                          <div className="flex-grow-1">
                            <span className="fw-medium d-block small">John Doe</span>
                            <small className="text-muted">Admin</small>
                          </div>
                        </div>
                      </a>
                    </li>
                    <li>
                      <div className="dropdown-divider"></div>
                    </li>
                    <li>
                      <a className="dropdown-item" href="pages-profile-user.html">
                        <i className="ri-user-3-line ri-22px me-3"></i><span className="align-middle">My Profile</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="pages-account-settings-account.html">
                        <i className="ri-settings-4-line ri-22px me-3"></i><span className="align-middle">Settings</span>
                      </a>
                    </li>
                    <li>
                      <a className="dropdown-item" href="pages-account-settings-billing.html">
                        <span className="d-flex align-items-center align-middle">
                          <i className="flex-shrink-0 ri-file-text-line ri-22px me-3"></i>
                          <span className="flex-grow-1 align-middle">Billing</span>
                          <span className="flex-shrink-0 badge badge-center rounded-pill bg-danger">4</span>
                        </span>
                      </a>
                    </li>
                    <li>
                      <div className="dropdown-divider"></div>
                    </li>
                 
                    <li>
                      <a className="dropdown-item" href="pages-faq.html">
                        <i className="ri-question-line ri-22px me-3"></i><span className="align-middle">FAQ</span>
                      </a>
                    </li>
                    <li>
                      <div className="d-grid px-4 pt-2 pb-1">
                        <a className="btn btn-sm btn-danger d-flex" href="auth-login-cover.html" target="_blank">
                          <small className="align-middle">Logout</small>
                          <i className="ri-logout-box-r-line ms-2 ri-16px"></i>
                        </a>
                      </div>
                    </li>
                  </ul>
                </li>
          
              </ul>
            </div>

        
            <div className="navbar-search-wrapper search-input-wrapper d-none">
              <input
                type="text"
                className="form-control search-input container-xxl border-0"
                placeholder="Search..."
                aria-label="Search..." />
              <i className="ri-close-fill search-toggler cursor-pointer"></i>
            </div>
          </nav>


 
</>
  );
};

export default NavBar;