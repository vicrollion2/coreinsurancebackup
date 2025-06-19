import Head from 'next/head';
import Script from 'next/script';
import Sidebar from './sidebar';
import Footer from './Footer';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const NavBar = ({ children }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState('');
  const router = useRouter();

  const [roleId, setRoleId] = useState(null); 

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const isApprovedValue = localStorage.getItem('isApproved');
  
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const isApproved = isApprovedValue == '1'; // Convert string to boolean
  
        let displayRole = user?.role?.name || '';
  
        // Determine if the user is an agent (role_id 5) and approved
        const isAgentRole = user?.role?.id === 5 || user?.role?.id === "5";
        // Check the 'approved' field directly from the 'agent' object within the user
        const agentIsApproved = user?.agent?.approved === 1; // Assuming 'approved' is 1 for true, null or 0 for false/unapproved

        // If the user has the agent role AND their agent profile is approved, display "Financial Advisor"
        if (isAgentRole && agentIsApproved) {
          displayRole = 'Financial Advisor';
        }

  
        setFirstName(user?.firstname || '');
        setLastName(user?.lastname || '');
        setDepartment(user?.department?.department_name || '');
        setRoleId(user?.role?.id);
        setRole(displayRole);
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
      }
    }
  }, []);
  

  const singularize = (text) => {
    if (!text) {
      return '';
    }
    if (text.toLowerCase().endsWith('s')) {
      return text.slice(0, -1);
    }
    return text;
  };

  const handleLogout = () => {
    localStorage.clear();
  
    if (roleId === 5 || roleId === "5") {
      router.push('/auth/agentlogin');
    } else if (
      roleId === 9 || roleId === "9" ||
      roleId === 10 || roleId === "10" ||
      roleId === 11 || roleId === "11"
    ) {
      router.push('/auth/agentlogin'); // Change to your intended path
    } else {
      router.push('/auth/login'); // Default fallback
    }
  };
  

  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');
  const profileLink = `${modulePath}/profile`;
  const documentLink = `${modulePath}/profile/myprofile`;

  return (
    <>
      <nav
        className="layout-navbar container-xxl navbar navbar-expand-xl navbar-detached align-items-center bg-navbar-theme"
        id="layout-navbar"
      >
        <div className="layout-menu-toggle navbar-nav align-items-xl-center me-4 me-xl-0 d-xl-none">
        <a
  className="nav-item nav-link px-0 me-xl-6"
  href="#"
  onClick={(e) => {
    e.preventDefault();
    
    // Toggle the sidebar
    document.body.classList.toggle('layout-menu-expanded');

    const overlay = document.querySelector('.layout-overlay');
    const isExpanded = document.body.classList.contains('layout-menu-expanded');

    if (overlay) {
      if (isExpanded) {
        overlay.classList.add('d-block');  // Show overlay
      } else {
        overlay.classList.remove('d-block');  // Hide overlay
      }
    }
  }}
>
  <i className="ri-menu-fill ri-22px"></i>
</a>

        </div>

        <div className="navbar-nav-right d-flex align-items-center w-100" id="navbar-collapse">
          <div className="d-none d-xl-flex align-items-center">
            <div className="me-3">
              <h6 className="mb-0">Welcome, {firstName} {lastName}</h6>
              <small className="text-muted"> {singularize(role)}</small>
            </div>
          </div>

          <div className="flex-grow-1 d-none d-xl-flex justify-content-center">
            <div className="navbar-nav align-items-center">
              <div className="nav-item navbar-search-wrapper mb-0">
                <a className="nav-item nav-link search-toggler fw-normal px-0" href="javascript:void(0);">
                  <i className="ri-search-line ri-22px scaleX-n1-rtl me-3"></i>
                  <span className="d-none d-md-inline-block text-muted">Search (Ctrl+/)</span>
                </a>
              </div>
            </div>
          </div>

          <ul className="navbar-nav flex-row align-items-center ms-auto d-none d-xl-flex">
            <li className="nav-item dropdown-language dropdown me-2">
              <a
                className="nav-link btn btn-text-secondary rounded-pill btn-icon dropdown-toggle hide-arrow"
                href="javascript:void(0);"
                data-bs-toggle="dropdown"
              >
                <i className="ri-translate-2 ri-22px"></i>
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                {/* Language options */}
              </ul>
            </li>

            <li className="nav-item dropdown-style-switcher dropdown me-2">
              <a
                className="nav-link btn btn-text-secondary rounded-pill btn-icon dropdown-toggle hide-arrow"
                href="javascript:void(0);"
                data-bs-toggle="dropdown"
              >
                <i className="ri-22px"></i>
              </a>
              <ul className="dropdown-menu dropdown-menu-end dropdown-styles">
                {/* Theme options */}
              </ul>
            </li>

            <li className="nav-item navbar-dropdown dropdown-user dropdown">
              <a className="nav-link dropdown-toggle hide-arrow" href="javascript:void(0);" data-bs-toggle="dropdown">
                <div className="avatar avatar-online">
                  <Image src="/assets/img/avatars/1.png" alt className="rounded-circle" width={40} height={40} layout="fixed" />
                </div>
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <Link href={profileLink} legacyBehavior>
                    <a className="dropdown-item">
                      <i className="ri-user-3-line ri-22px me-3"></i>
                      <span className="align-middle">Profile</span>
                    </a>
                  </Link>
                </li>
                
                <li>
                  <div className="dropdown-divider"></div>
                </li>
                <li>
                  <div className="d-grid px-4 pt-2 pb-1">
                    <button onClick={handleLogout} className="btn btn-sm btn-danger d-flex">
                      <small className="align-middle">Logout</small>
                      <i className="ri-logout-box-r-line ms-2 ri-16px"></i>
                    </button>
                  </div>
                </li>
              </ul>
            </li>
          </ul>

          <ul className="navbar-nav flex-row align-items-center ms-auto d-xl-none">
            <li className="nav-item navbar-dropdown dropdown-user dropdown">
              <a className="nav-link dropdown-toggle hide-arrow" href="javascript:void(0);" data-bs-toggle="dropdown">
                <div className="avatar avatar-online">
                  <Image src="/assets/img/avatars/1.png" alt className="rounded-circle" width={40} height={40} layout="fixed" />
                </div>
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
              <li>
                  <Link href={documentLink} legacyBehavior>
                    <a className="dropdown-item">
                      <i className="ri-user-3-line ri-22px me-3"></i>
                      <span className="align-middle">Profile</span>
                    </a>
                  </Link>
                </li>
                <li>
                  <div className="dropdown-divider"></div>
                </li>
                <li>
                  <Link href={profileLink} legacyBehavior>
                    <a className="dropdown-item">
                      <i className="ri-bill-line ri-22px me-3"></i>
                      <span className="align-middle">Document</span>
                    </a>
                  </Link>
                </li>
               
                <li>
                  <div className="dropdown-divider"></div>
                </li>
                <li>
                  <div className="d-grid px-4 pt-2 pb-1">
                    <button onClick={handleLogout} className="btn btn-sm btn-danger d-flex">
                      <small className="align-middle">Logout</small>
                      <i className="ri-logout-box-r-line ms-2 ri-16px"></i>
                    </button>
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
            aria-label="Search..."
          />
          <i className="ri-close-fill search-toggler cursor-pointer"></i>
        </div>
      </nav>
    </>
  );
};

export default NavBar;