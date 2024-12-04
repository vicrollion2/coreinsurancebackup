import AuthLayout from '@components/AuthLayout'; // Adjust the path if necessary
import Link from 'next/link';
import { useRouter } from 'next/router';

const Forgot = () => {

  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default form submission
    // You can also add logic here to validate input or make an API call if necessary
    router.push('/auth/otp'); // Navigate to the OTP page
  };

  return (
    <AuthLayout
      title="Login - Standard Alliance Insurance"
      subtitle="Reset Your Password"
      page="forgot"
    >
      <div className="w-px-400 mx-auto pb-15 pt-lg-0">

      
        {/* Back Button */}
        <div className="d-flex align-items-center mb-4">
          <button
            className="btn btn-outline-primary"
            onClick={() => router.back()}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-150px' }}
          >
            <i className="fa fa-arrow-left"></i> {/* Add an icon library or replace with FontAwesome */}
            Back
          </button>
        </div>


        <h4 className="mb-1 text-center">Forgotten password?</h4>
        <p className="mb-5 text-center">Reset your password</p>

        <form id="formAuthentication" className="mb-5 pt-5" onSubmit={handleSubmit}>
          <div className="form-floating form-floating-outline mb-5">
            <input
              type="text"
              className="form-control"
              id="email"
              name="email-username"
              placeholder="Enter your email or username"
              autoFocus
            />
            <label htmlFor="email">Email or Phone</label>
          </div>
         
          <button className="btn btn-primary d-grid w-100 mt-15">Send OTP</button>
        </form>

        <p className="text-center">
          <span>New on our platform?</span>{' '}
          <Link href="/auth/signup">
            <span>Create an account</span>
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default Forgot;
