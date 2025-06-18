import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
// import { fetchData, API_BASE_URL } from '@utils/api'; // Not directly used in this component for API calls
import Modal from '@components/modal';
// import axios from 'axios'; // Not directly used in this component for API calls
import formDataStore from '@components/formStore'; // Import your formDataStore

const SignupPage = () => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [modalState, setModalState] = useState({
    showModal: false,
    isSuccess: false,
    message: '',
  });

  // --- IMPORTANT CHANGE 1: Initialize formData from formDataStore ---
  // This ensures that if the user returns to this page (e.g., via back button, or refresh),
  // their previously entered data is pre-filled from localStorage.
  const [formData, setFormData] = useState(() => {
    const storedData = formDataStore.getUserInfo();
    return {
      firstName: storedData.firstName || '',
      lastName: storedData.lastName || '',
      phone: storedData.phone || '',
      email: storedData.email || '',
      address: storedData.address || '',
      referred_by_code: storedData.referred_by_code || '',
      password: storedData.password || '',
      confirmPassword: storedData.confirmPassword || '',
      role: storedData.role || '', // Initialize role as well if it's meant to be saved
    };
  });
  // ------------------------------------------------------------------

  // --- IMPORTANT CHANGE 2: Save to formDataStore on every input change ---
  // This ensures "continual persistence" as the user types.
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => {
      const updatedData = {
        ...prevData,
        [name]: value,
      };
      // Save this specific field's update to the global store immediately
      // The formStore's setUserInfo will then save this to localStorage
      formDataStore.setUserInfo({ [name]: value });
      return updatedData;
    });
  };
  // --------------------------------------------------------------------


  const validateForm = () => {
    const {
      firstName,
      lastName,
      phone,
      email,
      address,
      password,
      confirmPassword,
    } = formData;

    // basic emptiness check
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !address.trim() ||
      !password ||
      !confirmPassword
    ) {
      return 'Please fill in all required fields.';
    }

    // password match check
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }

    return ''; // no error
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setModalState({
        showModal: true,
        isSuccess: false,
        message: validationError,
      });
      return;
    }

    // --- IMPORTANT CHANGE 3: Remove redundant localStorage.setItem ---
    // The formDataStore.setUserInfo() calls in handleInputChange (above)
    // already save the data to localStorage via formStore's internal logic.
    // The `formDataStore.getUserInfo()` at the top also ensures it loads correctly.
    // So, no explicit save needed here, as the store is already up-to-date from input changes.

    // You can still log the full data from the store before navigation if you wish
    console.log('Data prepared for next step:', formDataStore.getUserInfo());

    // Proceed to the next step (e.g., to the documents/guarantor page)
    router.push('/auth/documents'); // Ensure this path is correct for your next step
  };


  const closeModal = () => {
    setModalState({
      showModal: false,
      isSuccess: false,
      message: '',
    });
  };

  return (
    <AuthLayout
      title="Register - Fortis Global Insurance"
      subtitle="Sign in to your account"
      page="signup"
    >
      {/* Back Button */}
      <div className="d-flex align-items-center mb-4">
        <button
          className="btn btn-outline-primary"
          onClick={() => router.back()}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-250px' }}
        >
          <i className="fa fa-arrow-left"></i>
          Back
        </button>
      </div>

      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '600px' }}>
          <h4 className="mb-1 text-center">Your journey begins here!</h4>
          <p className="mb-5 text-center">Kindly register your information.</p>

          <form id="formAuthentication" className="mb-5 pt-5" onSubmit={handleSubmit}>
            {/* First Name and Last Name */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="text"
                    className="form-control"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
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
                    value={formData.lastName}
                    onChange={handleInputChange}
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
                    value={formData.phone}
                    onChange={handleInputChange}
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
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email"
                    required
                  />
                  <label htmlFor="email">Email Address</label>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type="text"
                      id="address"
                      className="form-control"
                      name="address"
                      placeholder="Address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                    />
                    <label htmlFor="address">Address</label>
                  </div>
                </div>
              </div>
            </div>

            {/* Referral code*/}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type="text"
                      id="referred_by_code"
                      className="form-control"
                      name="referred_by_code"
                      placeholder="Referral Code"
                      value={formData.referred_by_code}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="referred_by_code">Referral code (optional)</label>
                  </div>
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      className="form-control"
                      name="password"
                      placeholder="Password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                    />
                    <label htmlFor="password">Password</label>
                  </div>
                  <span
                    className="input-group-text cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`ri-${showPassword ? 'eye-line' : 'eye-off-line'}`}></i>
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
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      className="form-control"
                      name="confirmPassword"
                      placeholder="Confirm Password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                    />
                    <label htmlFor="confirmPassword">Confirm Password</label>
                  </div>
                  <span
                    className="input-group-text cursor-pointer"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <i className={`ri-${showConfirmPassword ? 'eye-line' : 'eye-off-line'}`}></i>
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button className="btn btn-primary d-grid w-100"> Next</button>
          </form>

          <p className="text-center">
            <span>Already have an account?</span>{' '}
            <Link href="/auth/agentlogin">
              <span>Log in</span>
            </Link>
          </p>
        </div>
      </div>

      <Modal
        isOpen={modalState.showModal}
        message={modalState.message}
        isSuccess={modalState.isSuccess}
        closeModal={closeModal}
      />
    </AuthLayout>
  );
};

export default SignupPage;