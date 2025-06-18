import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api'; // ✅ Importing API base URL

const Forgot = () => {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const email = document.getElementById('email').value.trim();
    if (!email) return alert('Please enter your email or phone');
  
    

    try {
      const response = await axios.post(`${API_BASE_URL}/agentotp`, {
        identifier: input,
      });

      if (response.data.success) {
        localStorage.setItem('reset_email', email); // ✅ Store for later use
        router.push('/auth/agentotp');
      } else {
        setError('Unable to send OTP. Try again.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Login - Fortis Global Insurance" subtitle="Reset Your Password" page="forgot">
      <div className="d-flex justify-content-center align-items-center min-vh-100 pb-5">
        <div className="w-100 w-md-400 p-4">
          <div className="d-flex align-items-center mb-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => router.back()}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '30px', marginTop: '-40px' }}
            >
              <i className="fa fa-arrow-left"></i>
              Back
            </button>
          </div>

          <h4 className="mb-1 text-center">Forgotten password?</h4>
          <p className="mb-5 text-center">Reset your password</p>

          <form onSubmit={handleSubmit} className="mb-5 pt-5">
            <div className="form-floating form-floating-outline mb-5">
              <input
                type="text"
                className="form-control"
                id="email"
                placeholder="Enter your email or phone"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoFocus
                required
              />
              <label htmlFor="email">Email or Phone</label>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <button className="btn btn-primary d-grid w-100 mt-15" disabled={loading}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>

          <p className="text-center">
            <span>New on our platform? </span>
            <Link href="/auth/agents"><span>Create an account</span></Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Forgot;
