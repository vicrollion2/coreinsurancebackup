
import React, { useState, useEffect } from 'react';
import DashboardAgent from '@components/layoutagents';
import KYCInsuranceForm from '@components/insurance/KYCInsuranceForm';

const KYCPage = () => {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch specific parent products from API
  useEffect(() => {
    const fetchParents = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/products/specific-parents`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch parent products');
        }

        const data = await response.json();
        
        if (Array.isArray(data)) {
          setParents(data);
          console.log('Fetched parent products:', data);
        }
      } catch (error) {
        console.error("Error fetching parents:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchParents();
  }, []);

  const handleFormSubmit = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/otherinsurances`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        alert('KYC Application submitted successfully!');
        // Optionally redirect or reset form
      } else {
        const errorData = await response.json();
        console.error('Submission error:', errorData);
        throw new Error(errorData.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error submitting KYC:', error);
      alert(`Error submitting application: ${error.message}`);
    }
  };

  return (
    <DashboardAgent>
      <div className="content-wrapper">
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="row">
            <div className="col-12">
              <div className="card mb-4 bg-gradient-primary text-white">
                <div className="card-body text-center py-5">
                  <h1 className="display-6 fw-bold mb-3">Insurance KYC Application</h1>
                  <p className="lead mb-0">
                    Complete Know Your Customer information for insurance policy application
                  </p>
                </div>
              </div>
              <KYCInsuranceForm
                parents={parents}
                onSubmit={handleFormSubmit}
                showUserSearch={true}
                loading={loading}
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardAgent>
  );
};

export default KYCPage;
