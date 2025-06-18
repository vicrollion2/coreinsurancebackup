import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaCheckCircle } from "react-icons/fa";

const SignupSuccessPage = () => {
  const router = useRouter();



  return (
    <AuthLayout
      title="Registration Successful"
      subtitle="Welcome to Fortis Global Insurance"
      page="success"
    >
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100 text-center" style={{ maxWidth: '500px' }}>
        <div className="mb-4">
        <FaCheckCircle size={48} color="green" />
        </div>
          <h2 className="mt-4">Registration Successful!</h2>
          <p className="mt-3 text-muted">You can now log in to your account and explore our services.</p>
          
          <Link href="/auth/agentlogin">
            <button className="btn btn-primary mt-4">Go to Login</button>
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SignupSuccessPage;
