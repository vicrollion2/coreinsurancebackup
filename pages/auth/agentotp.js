import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useRef, useState } from 'react';
import { API_BASE_URL } from '@utils/api';

const OTP = () => {
  const router = useRouter();
  const [otp, setOtp] = useState(new Array(6).fill(''));
  const [error, setError] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef([]);

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const enteredOtp = otp.join('');

    if (enteredOtp.length < 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/validate-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ otp: enteredOtp }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
  
localStorage.setItem('otp_confirmed', 'true');


        router.push('/auth/agentresetpass');
      } else {
        setError(data.message || 'Invalid OTP. Try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again later.');
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setError('');
    setResendMessage('');
  
    const email = localStorage.getItem('reset_email'); // ✅ Get stored email
  
    if (!email) {
      setError('No identifier found. Please go back and enter your email.');
      setLoading(false);
      return;
    }
  
    try {
      const res = await fetch(`${API_BASE_URL}/agentotp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier: email, // ✅ Send identifier (email/phone)
          resend: true,
        }),
      });
  
      const data = await res.json();
      if (res.ok && data.success) {
        setResendMessage('✅ OTP has been resent. Check your inbox or spam folder.');
      } else {
        setError(data.message || 'Failed to resend OTP. Try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Server error. Please try again later.');
    }
  
    setLoading(false);
  };
  
  return (
    <AuthLayout title="Login - Fortis Global Insurance" subtitle="Enter OTP" page="otp">
      <div className="d-flex justify-content-center align-items-center min-vh-100 pb-5">
        <div className="w-100 w-md-400 p-4">
          {/* Back Button */}
          <div className="d-flex align-items-center mb-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => router.back()}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '80px', marginTop: '-70px' }}
            >
              <i className="fa fa-arrow-left"></i> Back
            </button>
          </div>

          <h4 className="mb-1 text-center" style={{ marginTop: '-40px' }}>OTP Validation</h4>
          <p className="mb-2 text-center">Enter the OTP sent to your email</p>
          <p className="text-center text-danger">⚠️ Don’t forget to check your spam folder!</p>

          {/* Feedback */}
          {error && <div className="alert alert-danger mt-2">{error}</div>}
          {resendMessage && <div className="alert alert-success mt-2">{resendMessage}</div>}

          {/* OTP Form */}
          <div className="card-body mt-5 pt-15">
            <p className="mb-0">Type your 6-digit security code</p>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <div className="auth-input-wrapper d-flex align-items-center justify-content-between">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      inputMode="numeric"
                      className="form-control auth-input text-center numeral-mask h-px-50 mx-sm-1 my-2"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleChange(e, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      ref={(el) => (inputsRef.current[index] = el)}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
              </div>

              <button className="btn btn-primary d-grid w-100 mb-4">Verify OTP</button>

              <div className="text-center">
                Didn’t get the code?{' '}
                <a href="javascript:void(0);" onClick={handleResend}>
                  {loading ? 'Sending...' : 'Resend'}
                </a>
              </div>
            </form>
          </div>

          {/* Footer */}
          <p className="text-center mt-5">
            New on our platform?{' '}
            <Link href="/auth/agents">
              <span>Create an account</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default OTP;
