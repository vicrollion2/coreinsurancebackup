import NavBar from './navbar'; // Adjust the path if necessary

import Sidebar from './sidebarunderwriter';
import Footer from './Footer';
import Head from 'next/head';
import Script from 'next/script';

const DashboardLayout = ({children}) => {


    return (
<>
      <Head>

    <link rel="icon" type="image/x-icon" href="/assets/img/favicon/favicon.ico" />


    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&ampdisplay=swap"
      rel="stylesheet" />


    <link rel="stylesheet" href="/assets/vendor/fonts/remixicon/remixicon.css" />
    <link rel="stylesheet" href="/assets/vendor/fonts/flag-icons.css" />


    <link rel="stylesheet" href="/assets/vendor/libs/node-waves/node-waves.css" />

 
    <link rel="stylesheet" href="/assets/vendor/css/rtl/core.css" className="template-customizer-core-css" />
    <link rel="stylesheet" href="/assets/vendor/css/rtl/theme-default.css" className="template-customizer-theme-css" />
    <link rel="stylesheet" href="/assets/css/demo.css" />


    <link rel="stylesheet" href="/assets/vendor/libs/perfect-scrollbar/perfect-scrollbar.css" />
    <link rel="stylesheet" href="/assets/vendor/libs/typeahead-js/typeahead.css" />
    <link rel="stylesheet" href="/assets/vendor/libs/apex-charts/apex-charts.css" />
    <link rel="stylesheet" href="/assets/vendor/libs/datatables-bs5/datatables.bootstrap5.css" />
    <link rel="stylesheet" href="/assets/vendor/libs/datatables-responsive-bs5/responsive.bootstrap5.css" />
    <link rel="stylesheet" href="/assets/vendor/libs/datatables-checkboxes-jquery/datatables.checkboxes.css" />

  

    <link rel="stylesheet" href="/assets/vendor/css/pages/app-logistics-dashboard.css" />

   


    </Head>

    
    <Script src="/assets/vendor/js/helpers.js"></Script>


    <Script src="/assets/vendor/js/template-customizer.js"></Script>

    <Script src="/assets/js/config.js"></Script>

        <div className="layout-wrapper layout-content-navbar">
        <div className="layout-container">

        <Sidebar></Sidebar>
        <div className="layout-page">

        <NavBar></NavBar>

        <div className="content-wrapper">
        
        {children}

        <Footer/>

        <div className="content-backdrop fade"></div>
          </div>
      
        </div>
   
      </div>

    
      <div className="layout-overlay layout-menu-toggle"></div>

      <div className="drag-target"></div>
    </div>


    
    <Script src="/assets/vendor/libs/jquery/jquery.js"></Script>
    <Script src="/assets/vendor/libs/popper/popper.js"></Script>
    <Script src="/assets/vendor/js/bootstrap.js"></Script>
    <Script src="/assets/vendor/libs/node-waves/node-waves.js"></Script>
    <Script src="/assets/vendor/libs/perfect-scrollbar/perfect-scrollbar.js"></Script>
    <Script src="/assets/vendor/libs/hammer/hammer.js"></Script>
    <Script src="/assets/vendor/libs/i18n/i18n.js"></Script>
    <Script src="/assets/vendor/libs/typeahead-js/typeahead.js"></Script>
    <Script src="/assets/vendor/js/menu.js"></Script>



   
    <Script src="/assets/vendor/libs/apex-charts/apexcharts.js"></Script>
    <Script src="/assets/vendor/libs/datatables-bs5/datatables-bootstrap5.js"></Script>


    <Script src="/assets/js/main.js"></Script>


    <Script src="/assets/js/app-logistics-dashboard.js"></Script>


  
    <Script src="/assets/vendor/libs/moment/moment.js"></Script>

    <Script src="/assets/vendor/libs/select2/select2.js"></Script>
    <Script  src="/assets/vendor/libs/@form-validation/popular.js"></Script>
    <Script  src="/assets/vendor/libs/@form-validation/bootstrap5.js"></Script>
    <Script  src="/assets/vendor/libs/@form-validation/auto-focus.js"></Script>
    <Script  src="/assets/vendor/libs/cleavejs/cleave.js"></Script>
    <Script  src="/assets/vendor/libs/cleavejs/cleave-phone.js"></Script>
    

 
  

  
    
</>
    );
};

export default DashboardLayout;