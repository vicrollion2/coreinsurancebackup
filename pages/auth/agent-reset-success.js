// pages/auth/reset-success.js
import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { FaCheckCircle } from 'react-icons/fa';

const ResetSuccessPage = () => {
  return (
    <AuthLayout
      title="Password Reset Successful"
      subtitle="You may now log in"
      page="success"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100 text-center" style={{ maxWidth: '500px' }}>
          <div className="mb-4">
            <FaCheckCircle size={48} color="green" />
          </div>
          <h2 className="mt-4">Password Reset Successful!</h2>
          <p className="mt-3 text-muted">You can now log in with your new password.</p>
          <Link href="/auth/agentlogin">
            <button className="btn btn-primary mt-4">Go to Login</button>
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ResetSuccessPage;
