import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';

const ResetPage = () => {
  const [passwordVisible, setPasswordVisible] = useState(false); // State for password visibility
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false); // State for confirm password visibility
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default form submission
    // Add logic here to validate input or make an API call if necessary
    router.push('/auth/resetpass'); // Navigate to the OTP page
  };

  return (
    <AuthLayout
      title="Reset Password - Standard Alliance Insurance"
      subtitle="Reset Password"
      page="resetpass"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '600px' }}>
          <h4 className="mb-1 text-center">Reset Password!</h4>
          <p className="mb-5 text-center">Enter your new password.</p>

          <form id="formAuthentication" className="mb-5 pt-5" onSubmit={handleSubmit}>
            {/* Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type={passwordVisible ? 'text' : 'password'} // Toggle input type
                      id="password"
                      className="form-control"
                      name="password"
                      placeholder="&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;"
                      aria-describedby="password"
                      required
                    />
                    <label htmlFor="password">Password</label>
                  </div>
                  <span
                    className="input-group-text cursor-pointer"
                    onClick={() => setPasswordVisible(!passwordVisible)} // Toggle visibility
                  >
                    <i className={`ri-${passwordVisible ? 'eye-line' : 'eye-off-line'}`}></i>
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type={confirmPasswordVisible ? 'text' : 'password'} // Toggle input type
                      id="confirmPassword"
                      className="form-control"
                      name="confirmPassword"
                      placeholder="&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;"
                      aria-describedby="confirmPassword"
                      required
                    />
                    <label htmlFor="confirmPassword">Confirm Password</label>
                  </div>
                  <span
                    className="input-group-text cursor-pointer"
                    onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)} // Toggle visibility
                  >
                    <i className={`ri-${confirmPasswordVisible ? 'eye-line' : 'eye-off-line'}`}></i>
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button className="btn btn-primary d-grid w-100">Reset</button>
          </form>

          <p className="text-center">
            <span>Already have an account? </span>
            <Link href="/auth/login">
              <span>Log in</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ResetPage;
