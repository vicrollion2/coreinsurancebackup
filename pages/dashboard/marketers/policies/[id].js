import DashboardAgent from "@components/layoutagents";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { fetchData, API_BASE_URL } from "@utils/api";

import {
  FaBuilding,
  FaPhone,
  FaMapMarkerAlt,
  FaIdCard,
  FaEnvelope,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaCar,
  FaTag,
  FaClock,
  FaUser,
  FaShieldAlt,
} from "react-icons/fa";

const CustomerDetailsPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    setToken(storedToken);
  }, []);

  useEffect(() => {
    const fetchCustomerDetails = async () => {
      if (!id || !token) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Error fetching customer details:", errorData);
          setError(`Failed to fetch customer details: ${response.status}`);
          return;
        }

        const data = await response.json();
        setCustomerDetails(data);
      } catch (err) {
        console.error("Error fetching customer details:", err);
        setError("An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerDetails();
  }, [id, token]);

  if (loading) {
    return (
      <DashboardAgent>
        <div className="container py-4 text-center">
          <p>Loading customer details...</p>
        </div>
      </DashboardAgent>
    );
  }

  if (error) {
    return (
      <DashboardAgent>
        <div className="container py-4 text-danger text-center">
          <p>{error}</p>
        </div>
      </DashboardAgent>
    );
  }

  if (!customerDetails) {
    return (
      <DashboardAgent>
        <div className="container py-4 text-center text-muted">
          <p>Customer details not found.</p>
        </div>
      </DashboardAgent>
    );
  }

  return (
    <DashboardAgent>
      <div className="container py-4">
        <h2 className="text-primary mb-4 text-center">
          {`${customerDetails.firstname} ${customerDetails.lastname}`}
        </h2>

        <div className="row g-4">
          {/* Basic Information */}
          <div className="col-md-6">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5 className="card-title text-info mb-3">Basic Information</h5>
                <hr className="mb-3" />
                <p>
                  <FaIdCard className="me-2 text-secondary" /> <strong>Name:</strong>{" "}
                  {`${customerDetails.firstname} ${customerDetails.lastname}`}
                </p>
                <p>
                  <FaEnvelope className="me-2 text-secondary" /> <strong>Email:</strong>{" "}
                  {customerDetails.email || "N/A"}
                </p>
                <p>
                  <FaPhone className="me-2 text-secondary" /> <strong>Phone:</strong>{" "}
                  {customerDetails.phone || "N/A"}
                </p>
                <p>
                  <FaUser className="me-2 text-secondary" /> <strong>User Type:</strong>{" "}
                  {customerDetails.user_type || "N/A"}
                </p>
                {customerDetails.company_name && (
                  <p>
                    <FaBuilding className="me-2 text-secondary" /> <strong>Company:</strong>{" "}
                    {customerDetails.company_name}
                  </p>
                )}
                <p>
                  <FaMapMarkerAlt className="me-2 text-secondary" /> <strong>Address:</strong>{" "}
                  {customerDetails.address || "N/A"}
                </p>
                <p>
                  <FaMapMarkerAlt className="me-2 text-secondary" /> <strong>Location:</strong>{" "}
                  {customerDetails.location || "N/A"}
                </p>
                <p>
                  <FaMapMarkerAlt className="me-2 text-secondary" /> <strong>State:</strong>{" "}
                  {customerDetails.state || "N/A"}
                </p>
                <p>
                  <FaMapMarkerAlt className="me-2 text-secondary" /> <strong>Country:</strong>{" "}
                  {customerDetails.country || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Policy Information */}
          {customerDetails.policy_purchases && customerDetails.policy_purchases.length > 0 && (
            <div className="col-md-6">
              <div className="card shadow-sm border-0">
                <div className="card-body">
                  <h5 className="card-title text-info mb-3">Policy Information</h5>
                  <hr className="mb-3" />
                  {customerDetails.policy_purchases.map((policy) => (
                    <div key={policy.policy_purchase_id} className="mb-3 pb-3 border-bottom">
                      <p>
                        <FaTag className="me-2 text-secondary" /> <strong>Policy No:</strong>{" "}
                        {policy.policy_no || "N/A"}
                      </p>
                      <p>
                        <FaCar className="me-2 text-secondary" /> <strong>Product:</strong>{" "}
                        {policy.product_name || "N/A"} ({policy.parent_product_name || "N/A"} -{" "}
                        {policy.grandparent_product_name || "N/A"})
                      </p>
                      <p>
                        <FaShieldAlt className="me-2 text-secondary" /> <strong>Cover:</strong>{" "}
                        {policy.cover_name || "N/A"}
                      </p>
                      <p>
                        <FaMoneyBillWave className="me-2 text-secondary" /> <strong>Amount:</strong>{" "}
                        {policy.amount || "N/A"}
                      </p>
                      <p>
                        <FaCalendarAlt className="me-2 text-secondary" /> <strong>Start Date:</strong>{" "}
                        {policy.start_date || "N/A"}
                      </p>
                      <p>
                        <FaCalendarAlt className="me-2 text-secondary" /> <strong>End Date:</strong>{" "}
                        {policy.end_date || "N/A"}
                      </p>
                      <p>
                        <FaClock className="me-2 text-secondary" /> <strong>Status:</strong>{" "}
                        {policy.status || "N/A"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="col-md-6">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5 className="card-title text-info mb-3">Summary</h5>
                <hr className="mb-3" />
                <p>
                  <strong>Total Policies:</strong> {customerDetails.total_policies || "N/A"}
                </p>
                <p>
                  <strong>Total Transactions:</strong> {customerDetails.total_transactions || "N/A"}
                </p>
                <p>
                  <strong>Total Premium:</strong> {customerDetails.total_premium || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* You can add more styled sections here using Bootstrap classes */}
        </div>
      </div>
    </DashboardAgent>
  );
};

export default CustomerDetailsPage;