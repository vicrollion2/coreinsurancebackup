import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { API_BASE_URL } from '@utils/api';
import axios from 'axios';

const ResetPage = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false); // ✅ Loading state
  const router = useRouter();

  useEffect(() => {
    const otpConfirmed = localStorage.getItem('otp_confirmed');
    if (!otpConfirmed) {
      router.push('/auth/otp');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); 
  
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
  
    const email = localStorage.getItem('reset_email');
    setLoading(true);
  
    try {
      const response = await axios.post(`${API_BASE_URL}/reset-password`, {
        email: email,
        password: password,
        password_confirmation: confirmPassword, // REQUIRED for Laravel 'confirmed' rule
      });
  
      if (response.status === 200) {
        localStorage.removeItem('otp_confirmed');
        localStorage.removeItem('reset_email');
        router.push('/auth/agent-reset-success');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'An error occurred';
      alert(message);
    }
  
    setLoading(false);
  };
  

  return (
    <AuthLayout
      title="Reset Password - Fortis Global Insurance"
      subtitle="Reset Password"
      page="resetpass"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '600px' }}>
          <h4 className="mb-1 text-center">Reset Password!</h4>
          <p className="mb-5 text-center">Enter your new password.</p>

          <form className="mb-5 pt-5" onSubmit={handleSubmit}>
            {/* Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <input
                    type={passwordVisible ? 'text' : 'password'}
                    className="form-control"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="New Password"
                  />
                  <span
                    className="input-group-text cursor-pointer"
                    onClick={() => setPasswordVisible(!passwordVisible)}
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
                  <input
                    type={confirmPasswordVisible ? 'text' : 'password'}
                    className="form-control"
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Confirm Password"
                  />
                  <span
                    className="input-group-text cursor-pointer"
                    onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                  >
                    <i className={`ri-${confirmPasswordVisible ? 'eye-line' : 'eye-off-line'}`}></i>
                  </span>
                </div>
              </div>
            </div>

            <button className="btn btn-primary d-grid w-100" disabled={loading}>
              {loading ? 'Processing...' : 'Reset'}
            </button>
          </form>

          <p className="text-center">
            <span>Already have an account? </span>
            <Link href="/auth/agentlogin">
              <span>Log in</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ResetPage;
