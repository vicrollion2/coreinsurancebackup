import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState } from 'react';

const SignupPage = () => {
  const [department, setDepartment] = useState('');
  const [underwriterType, setUnderwriterType] = useState('');
  const [showPassword, setShowPassword] = useState(false);  // State for toggling password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);  // State for toggling confirm password visibility

  const handleDepartmentChange = (e) => {
    setDepartment(e.target.value);
    setUnderwriterType(''); // Reset underwriter type when department changes
  };

  return (
    <AuthLayout
      title="Register - Standard Alliance Insurance"
      subtitle="Sign in to your account"
      page="signup"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '400px' }}>
          <h4 className="mb-1 text-center">Your journey begins here!</h4>
          <p className="mb-5 text-center">Kindly register your information.</p>

          <form id="formAuthentication" className="mb-5 pt-5" action="#" method="POST">
            {/* First Name and Last Name */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="text"
                    className="form-control"
                    id="firstName"
                    name="firstName"
                    placeholder="Enter your first name"
                    required
                  />
                  <label htmlFor="firstName">First Name</label>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="text"
                    className="form-control"
                    id="lastName"
                    name="lastName"
                    placeholder="Enter your last name"
                    required
                  />
                  <label htmlFor="lastName">Last Name</label>
                </div>
              </div>
            </div>

            {/* Phone Number and Email */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="tel"
                    className="form-control"
                    id="phone"
                    name="phone"
                    placeholder="Enter your phone number"
                    required
                  />
                  <label htmlFor="phone">Phone Number</label>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    required
                  />
                  <label htmlFor="email">Email Address</label>
                </div>
              </div>
            </div>

            {/* Department Dropdown */}
            <div className="form-floating form-floating-outline mb-4">
              <select
                className="form-select"
                id="department"
                name="department"
                value={department}
                onChange={handleDepartmentChange}
                required
              >
                <option value="" disabled>
                  Select Department
                </option>
                <option value="Marketer">Marketer</option>
                <option value="Underwriter">Underwriter</option>
                <option value="Finance">Finance</option>
              </select>
              <label htmlFor="department">Department</label>
            </div>

            {/* Underwriter Type Dropdown (Conditional) */}
            {department === 'Underwriter' && (
              <div className="form-floating form-floating-outline mb-4">
                <select
                  className="form-select"
                  id="underwriterType"
                  name="underwriterType"
                  value={underwriterType}
                  onChange={(e) => setUnderwriterType(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select Underwriter Type
                  </option>
                  <option value="Motor">Motor</option>
                  <option value="Property">Property</option>
                  <option value="Health">Health</option>
                  <option value="Life">Life</option>
                </select>
                <label htmlFor="underwriterType">Underwriter Type</label>
              </div>
            )}

            {/* Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type={showPassword ? 'text' : 'password'}  // Toggle password visibility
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
                    onClick={() => setShowPassword(!showPassword)}  // Toggle visibility on click
                  >
                    <i className={showPassword ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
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
                      type={showConfirmPassword ? 'text' : 'password'}  // Toggle confirm password visibility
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
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}  // Toggle visibility on click
                  >
                    <i className={showConfirmPassword ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button className="btn btn-primary d-grid w-100">Register</button>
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

export default SignupPage;
