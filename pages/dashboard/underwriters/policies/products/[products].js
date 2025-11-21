// pages/dashboard/underwriters/policies/products/[products].js
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import InsuranceProductsOverview from '@components/insurance/InsuranceProductPage';

const ProductsPage = () => {
  const router = useRouter();
  const { products } = router.query;
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Wait for router to be ready with query params
    if (router.isReady) {
      setIsReady(true);
    }
  }, [router.isReady]);

  // Show loading state while router is not ready
  if (!isReady) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Render the InsuranceProductsOverview component
  return <InsuranceProductsOverview />;
};

export default ProductsPage;