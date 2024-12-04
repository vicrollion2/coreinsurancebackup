import AuthLayout from '@components/AuthLayout'; // Adjust the path if necessary
import { useRouter } from 'next/router';
import { useState } from 'react';
import Link from 'next/link';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const router = useRouter();

  const handleLogin = (event) => {
    event.preventDefault(); // Prevent form from submitting normally

    // Simulate a successful login (replace with actual login logic)
    if (email === 'superadmin@sainsurance.com' && password === 'superadmin') {
      // After successful login, redirect to the dashboard
      router.push('/dashboard/superadmin');
    } else {
      // Show an error if login fails
      alert('Invalid email or password');
    }
  };

  return (
    <AuthLayout
      title="Login - Standard Alliance Insurance"
      subtitle="Sign in to your account"
      page="login"
    >
      <div className="d-flex justify-content-center align-items-center min-vh-100 pb-5">
        <div className="w-100 w-md-400 p-4">
          <h4 className="mb-1 text-center">Welcome to Standard Alliance!</h4>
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
                      type={showPassword ? 'text' : 'password'} // Toggle input type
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
                    onClick={() => setShowPassword(!showPassword)} // Toggle visibility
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
              <Link href="/auth/forgot" className="float-end mb-1 mt-2">
                <span>Forgot Password?</span>
              </Link>
            </div>
            <button className="btn btn-primary d-grid w-100">Sign in</button>
          </form>

          <p className="text-center">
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

export default Login;
