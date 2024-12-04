import AuthLayout from '@components/AuthLayout'; // Adjust the path if necessary
import Link from 'next/link';
import { useRouter } from 'next/router';

const OTP = () => {
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default form submission
    router.push('/auth/resetpass'); // Navigate to the reset password page
  };

  return (
    <AuthLayout
      title="Login - Standard Alliance Insurance"
      subtitle="Enter OTP"
      page="otp"
    >
      <div className="d-flex justify-content-center align-items-center min-vh-100 pb-5">
        <div className="w-100 w-md-400 p-4">
          {/* Back Button */}
          <div className="d-flex align-items-center mb-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => router.back()}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom:'80px', marginTop:'-70px' }}
            >
              <i className="fa fa-arrow-left"></i> {/* Add an icon library or replace with FontAwesome */}
              Back
            </button>
          </div>

          {/* Page Title and Subtitle */}
          <h4 className="mb-1 text-center" style={{ marginTop: '-40px' }}>
            OTP Validation
          </h4>
          <p className="mb-5 text-center">Enter OTP sent to your email</p>

          {/* Form Section */}
          <div className="card-body mt-5 pt-15" style={{ marginTop: '40px' }}>
            <p className="mb-0">Type your 6-digit security code</p>
            <form id="twoStepsForm" onSubmit={handleSubmit}>
              <div className="mb-3">
                <div
                  className="auth-input-wrapper d-flex align-items-center justify-content-between numeral-mask-wrapper"
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      type="tel"
                      className="form-control auth-input text-center numeral-mask h-px-50 mx-sm-1 my-2"
                      maxLength="1"
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
                <input type="hidden" name="otp" />
              </div>
              <button className="btn btn-primary d-grid w-100 mb-5">
                Verify my account
              </button>
              <div className="text-center">
                Didn&apos;t get the code?{' '}
                <a href="javascript:void(0);">Resend</a>
              </div>
            </form>
          </div>

          {/* Footer */}
          <p className="text-center mt-5">
            <span>New on our platform? </span>
            <Link href="/auth/signup">
              <span>Create an account</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default OTP;
