import Document, { Html, Head, Main, NextScript } from 'next/document';
import Script from 'next/script';

class MyDocument extends Document {
  render() {
    return (
      <Html lang="en">
        <Head>
          {/* External stylesheets */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
            rel="stylesheet"
          />
          <link rel="stylesheet" href="/assets/vendor/fonts/remixicon/remixicon.css" />
          <link rel="stylesheet" href="/assets/vendor/fonts/flag-icons.css" />
          <link rel="stylesheet" href="/assets/vendor/libs/node-waves/node-waves.css" />
          <link rel="stylesheet" href="/assets/vendor/css/rtl/core.css" />
          <link rel="stylesheet" href="/assets/vendor/css/rtl/theme-default.css" />
          <link rel="stylesheet" href="/assets/css/demo.css" />
          <link rel="stylesheet" href="/assets/vendor/libs/perfect-scrollbar/perfect-scrollbar.css" />
          <link rel="stylesheet" href="/assets/vendor/libs/typeahead-js/typeahead.css" />
          <link rel="stylesheet" href="/assets/vendor/libs/@form-validation/form-validation.css" />
          <link rel="stylesheet" href="/assets/vendor/css/pages/page-auth.css" />

      
        </Head>
        <body>
          <Main />
          <NextScript />

          {/* External Scripts */}
          <Script src="/assets/js/config.js" />
          <Script src="/assets/vendor/libs/jquery/jquery.js" />
          <Script src="/assets/vendor/libs/popper/popper.js" />
          <Script src="/assets/vendor/js/bootstrap.js" />
          <Script src="/assets/vendor/libs/node-waves/node-waves.js" />
          <Script src="/assets/vendor/libs/perfect-scrollbar/perfect-scrollbar.js" />
          <Script src="/assets/vendor/libs/hammer/hammer.js" />
          <Script src="/assets/vendor/libs/i18n/i18n.js" />
          <Script src="/assets/vendor/libs/typeahead-js/typeahead.js" />
          <Script src="/assets/vendor/js/menu.js" />
          <Script src="/assets/vendor/libs/@form-validation/popular.js" />
          <Script src="/assets/vendor/libs/@form-validation/bootstrap5.js" />
          <Script src="/assets/vendor/libs/@form-validation/auto-focus.js" />
          <Script src="/assets/js/pages-auth.js" />
          <Script src="/assets/vendor/libs/apex-charts/apexcharts.js"/>

   
    <Script src="/assets/js/main.js"/>

   
    <Script src="/assets/js/app-ecommerce-dashboard.js"/>
    <Script  src="/assets/js/app-ecommerce-customer-all.js"></Script>
    <Script src="/assets/vendor/js/helpers.js"></Script>

<Script src="/assets/vendor/js/template-customizer.js"></Script>

<Script src="/assets/js/config.js"></Script>

<Script src="/assets/vendor/libs/dropzone/dropzone.js"></Script>


<Script src="/assets/js/main.js"></Script>


<Script src="/assets/js/forms-file-upload.js"></Script>
        </body>
      </Html>
    );
  }
}

export default MyDocument;
