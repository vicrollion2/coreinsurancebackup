import AuthLayout from '@components/AuthLayout';
import { useState } from 'react';
import Link from 'next/link';
import { login } from '@utils/auth';
import { useRouter } from 'next/router';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false); // State for button loading
  const router = useRouter();

  const handleLogin = async (event) => {
    event.preventDefault(); // Prevent normal form submission
    setLoading(true); // Start loading

    try {
      await login(email, password, router);
    } catch (error) {
      alert('Login failed. Please check your credentials.');
    } finally {
      setLoading(false); // Stop loading after request
    }
  };

  return (
    <AuthLayout
      title="Login - Fortis Global Insurance"
      subtitle="Sign in to your account"
      page="login"
    >
      <div className="d-flex justify-content-center align-items-center min-vh-100 pb-5">
        <div className="w-100 w-md-400 p-4">
          <h4 className="mb-1 text-center">Welcome to Fortis Global Insurance!</h4>
          <p className="mb-5 text-center">Please sign-in to your account</p>

          <form id="formAuthentication" className="mb-5 pt-5" onSubmit={handleLogin}>
            <div className="form-floating form-floating-outline mb-5">
              <input
                type="text"
                className="form-control"
                id="email"
                required
                name="email-username"
                placeholder="Enter your email or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
              <label htmlFor="email">Email or Username</label>
            </div>

            <div className="mb-5">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      className="form-control"
                      name="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;"
                      aria-describedby="password"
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

            <div className="mb-5 d-flex justify-content-between mt-5">
              <div className="form-check mt-2">
                <input className="form-check-input" type="checkbox" id="remember-me" />
                <label className="form-check-label" htmlFor="remember-me">
                  Remember Me
                </label>
              </div>
              <Link href="/auth/agentforgot" className="float-end mb-1 mt-2">
                <span>Forgot Password?</span>
              </Link>
            </div>

            {/* Button with loading state */}
            <button className="btn btn-primary d-grid w-100" disabled={loading}>
              {loading ? 'Processing...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center">
            <span>New on our platform? </span>
            <Link href="/auth/agents">
              <span>Create an account</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;
