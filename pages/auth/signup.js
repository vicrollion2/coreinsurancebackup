import AuthLayout from '@components/AuthLayout';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { fetchData, API_BASE_URL } from '@utils/api';// Import the helper function
import Modal from '@components/modal';
import axios from 'axios';

const SignupPage = () => {
  const router = useRouter();

  const [departments, setDepartments] = useState([]);
  const [expandedDepartment, setExpandedDepartment] = useState(null); // Track expanded department
  const [underwriterTypes, setUnderwriterTypes] = useState([]);
  const [department, setDepartment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    department: '',
    subunit: '',
    password: '',
    confirmPassword: '',
   
  });
  

  const [modalState, setModalState] = useState({
    showModal: false,
    isSuccess: false,
    message: '',
  });

  // Fetch Departments
  // Fetch Departments
  useEffect(() => {

    console.log('BASE:', process.env.NEXT_PUBLIC_API_BASE_URL);

    
    const fetchDepartments = async () => {
      try {
        const data = await fetchData('departments'); // Fetch from API
        if (data) {
          setDepartments(data); // Store departments
        }
      } catch (error) {
        console.error('Error fetching departments:', error);
      }
    };

    fetchDepartments();
  }, []);

  const handleDepartmentClick = (deptId) => {
    setExpandedDepartment(expandedDepartment === deptId ? null : deptId);
  };

 

  const handleDepartmentChange = (e) => {
    const selectedDepartment = e.target.value;
    setDepartment(selectedDepartment);
    setFormData((prevData) => ({
      ...prevData,
      department: selectedDepartment,
      subunit: '', // Reset subunit when department changes
    }));
  };
  

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubunitChange = (e) => {
    const selectedSubunit = e.target.value;
    setFormData((prevData) => ({
      ...prevData,
      subunit: selectedSubunit,
    }));
  };
  



  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Set loading state to true

    const requestData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      email: formData.email,
      department: Number(formData.department),
      subunit_id: formData.subunit ? Number(formData.subunit) : null,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
    };

    console.log('Request Data:', requestData);

    try {
        const response = await axios.post(`${API_BASE_URL}/signup`, requestData, {
            headers: { 'Content-Type': 'application/json' },
        });

        console.log("Full Response:", response); // Debugging response

        // Ensure response is successful
        if (response?.status === 201 && response?.data?.success) { 
            console.log("✅ Registration successful, showing modal...");

            router.push('/auth/success');

        } else {
            console.log("❌ Unexpected response format", response);
            throw new Error('Unexpected response from server.');
        }

    } catch (error) {
        console.error('❌ Signup Error:', error.response || error);

        setModalState({
            showModal: true,
            isSuccess: false,
            message: error.response?.data?.message || 'An error occurred. Please try again.',
        });

    } finally {
        setIsLoading(false); // Reset loading state
    }
};

  

  const closeModal = () => {
    setModalState({
      showModal: false,
      isSuccess: false,
      message: '',
    });
  };

  return (
    <AuthLayout
      title="Register - Standard Alliance Insurance"
      subtitle="Sign in to your account"
      page="signup"
    >
      {/* Back Button */}
      <div className="d-flex align-items-center mb-4">
        <button
          className="btn btn-outline-primary"
          onClick={() => router.back()}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-250px' }}
        >
          <i className="fa fa-arrow-left"></i>
          Back
        </button>
      </div>

      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="w-100" style={{ maxWidth: '600px' }}>
          <h4 className="mb-1 text-center">Your journey begins here!</h4>
          <p className="mb-5 text-center">Kindly register your information.</p>

          <form id="formAuthentication" className="mb-5 pt-5" onSubmit={handleSubmit}>
            {/* First Name and Last Name */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="text"
                    className="form-control"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Enter your first name"
                    required
                  />
                  <label htmlFor="firstName">First Name</label>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="text"
                    className="form-control"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                   onChange={handleInputChange}
                    placeholder="Enter your last name"
                    required
                  />
                  <label htmlFor="lastName">Last Name</label>
                </div>
              </div>
            </div>

            {/* Phone Number and Email */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="tel"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                   onChange={handleInputChange}
                    placeholder="Enter your phone number"
                    required
                  />
                  <label htmlFor="phone">Phone Number</label>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="form-floating form-floating-outline">
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                   onChange={handleInputChange}
                    placeholder="Enter your email"
                    required
                  />
                  <label htmlFor="email">Email Address</label>
                </div>
              </div>
            </div>

            {/* Department Dropdown */}
<div className="mb-4">

  <select
    id="department"
    name="department"
    className="form-control"
    value={department}
    onChange={handleDepartmentChange}
    required
  >
    <option value="">Choose a Department</option>
    {departments.map((dept) => (
      <option key={dept.id} value={dept.id}>
        {dept.department_name}
      </option>
    ))}
  </select>
</div>

{/* Subunit Dropdown (conditionally shown) */}
{department && departments.find(d => d.id == department)?.subunits?.length > 0 && (
  <div className="mb-4">
    
  <select
  id="subunit"
  name="subunit"
  className="form-control"
  value={formData.subunit}
  onChange={handleSubunitChange} // Use new handler
  required
>
  <option value="">Choose a Subunit</option>
  {departments.find(d => d.id == department)?.subunits.map((sub) => (
    <option key={sub.id} value={sub.id}>
      {sub.subunit_name}
    </option>
  ))}
</select>
  </div>
)}

            {/* Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type="password"
                      id="password"
                      className="form-control"
                      name="password"
                      placeholder="Password"
                      value={formData.password}
                   onChange={handleInputChange}
                      required
                    />
                    <label htmlFor="password">Password</label>
                  </div>
                  <span className="input-group-text cursor-pointer">
                    <i className="ri-eye-off-line"></i>
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="mb-4">
              <div className="form-password-toggle">
                <div className="input-group input-group-merge">
                  <div className="form-floating form-floating-outline">
                    <input
                      type="password"
                      id="confirmPassword"
                      className="form-control"
                      name="confirmPassword"
                      placeholder="Confirm Password"
                      value={formData.confpassword}
                   onChange={handleInputChange}
                      required
                    />
                    <label htmlFor="confirmPassword">Confirm Password</label>
                  </div>
                  <span className="input-group-text cursor-pointer">
                    <i className="ri-eye-off-line"></i>
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button className="btn btn-primary d-grid w-100" disabled={isLoading}>{isLoading ? "Processing..." : "Register"}</button>
          </form>

          <p className="text-center">
            <span>Already have an account?</span>{' '}
            <Link href="/auth/login">
              <span>Log in</span>
            </Link>
          </p>
        </div>
      </div>

      <Modal
        isOpen={modalState.showModal}
        message={modalState.message}
        isSuccess={modalState.isSuccess}
        closeModal={closeModal}
      />
    </AuthLayout>
  );
};

export default SignupPage;
