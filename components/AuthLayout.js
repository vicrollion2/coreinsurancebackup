const AuthLayout = ({ children, title, subtitle, page }) => {

  const backgroundStyle =
    page === 'login'
      ? {
          backgroundImage: "url('/assets/img/backgrounds/loginbanner.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : page === 'signup'
      ? {
          backgroundImage: "url('/assets/img/backgrounds/registerbanner.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : page === 'forgot'
      ? {
          backgroundImage: "url('/assets/img/backgrounds/forgotbanner.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : page === 'otp'
      ? {
          backgroundImage: "url('/assets/img/backgrounds/otpbanner.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : page === 'resetpass'
      ? {
          backgroundImage: "url('/assets/img/backgrounds/resetaccount.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
        : page === 'success'
      ? {
          backgroundImage: "url('/assets/img/backgrounds/resetaccount.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
        : page === 'guarantor'
        ? {
            backgroundImage: "url('/assets/img/backgrounds/resetaccount.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }
      : {};

  return (

      <div className="authentication-wrapper authentication-cover">
        <a className="auth-cover-brand d-flex align-items-center gap-2">
          <img src="/assets/img/favicon/logosa.png" alt="Logo" width={200} height={90} />
        </a>

        <div className="authentication-inner row m-0">
          <div
            className="d-none d-lg-flex col-lg-7 col-xl-8 align-items-center justify-content-center p-12 pb-2"
            style={backgroundStyle}
          >
            {/* Background content here */}
          </div>

          <div className="d-flex col-12 col-lg-5 col-xl-4 align-items-center authentication-bg bg-white position-relative py-sm-12 px-12 py-6">
            <div className="w-px-400 mx-auto pt-5 pt-lg-0">
              {children}
            </div>
          </div>
        </div>
      </div>
   
  );
};

export default AuthLayout;
