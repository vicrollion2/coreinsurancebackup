import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const CreateUser = () => {
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    product_id: '',
    role: '', 
    subunit: '', 
    password: '',
    confirmPassword: '',
    document: null,
  });

  const [staffData, setStaffData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 
  const [currentPage, setCurrentPage] = useState(1); 
  const itemsPerPage = 10; 
  const [viewUsers, setViewUsers] = useState(true); 
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState(''); 
  const [editingUser, setEditingUser] = useState(null); 
  const [products, setProducts] = useState([]); 
  const [loadingProducts, setLoadingProducts] = useState(false); // New state for product loading
  const [productError, setProductError] = useState(null); // New state for product error
  const [errorMessage, setErrorMessage] = useState(null); // Added for general error messages


  const fetchProducts = async () => {
    setLoadingProducts(true);
    setProductError(null);
    try {
      const response = await fetchData('products'); 
      console.log('Products fetched successfully:', response);

      const mainProducts = response.filter(product => product.parent_id === null);

      const productsWithChildren = mainProducts.map(mainProduct => {
        const children = response.filter(product => product.parent_id === mainProduct.id);
        return {
          mainProduct,
          children
        };
      });

      console.log('Main products with their children:', productsWithChildren);

      setProducts(productsWithChildren);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProductError('Failed to load products.');
    } finally {
      setLoadingProducts(false);
    }
  };

  // Get the selected department object based on userData.department
  const selectedDepartment = departments.find(
    (dept) => dept.id === parseInt(userData.department)
  );

  // Check if the selected department is "Underwriting"
  const isUnderwritingDepartment = selectedDepartment?.department_name === 'Underwriting';


  // Effect to conditionally fetch products when department changes
  useEffect(() => {
    // Only fetch products if the selected department is "Underwriting"
    if (isUnderwritingDepartment) {
      fetchProducts();
    } else {
      setProducts([]); // Clear products if department changes away from Underwriting
      setUserData(prev => ({ ...prev, product_id: '' })); // Clear selected product
    }
  }, [userData.department, isUnderwritingDepartment]); // Re-run when department changes or underwriting status changes

  // Fetch staff data
  useEffect(() => {
    const getStaffData = async () => {
      try {
        setLoading(true); 
        const data = await fetchData('staff'); 
        console.log("Fetched staff data:", data); 

        if (Array.isArray(data)) {
          setStaffData(data); 
        } else if (data && data.staff) {
          setStaffData(data.staff); 
        } else {
          setStaffData([]); 
          setError('No staff data available');
        }
      } catch (error) {
        console.error('Error fetching staff data:', error); 
        setError('Failed to load staff data');
      } finally {
        setLoading(false); 
      }
    };

    getStaffData();
  }, []);

  // Fetch departments and roles
  useEffect(() => {
    const getDepartments = async () => {
      try {
        const departmentsData = await fetchData('departments');
        setDepartments(departmentsData); 
      } catch (error) {
        console.error('Error fetching departments:', error);
      }
    };

    const getRoles = async () => {
      try {
        const rolesData = await fetchData('roles');
        setRoles(rolesData); 
      } catch (error) {
        console.error('Error fetching roles:', error);
      }
    };

    getDepartments();
    getRoles();
  }, []);

  // Filter staff data based on search query
  const filteredStaffData = staffData.filter((staff) => {
    const fullName = `${staff.firstname} ${staff.lastname}`.toLowerCase();
    const email = staff.email.toLowerCase();
    const role = staff.role?.name?.toLowerCase();
    const department = staff.department?.department_name?.toLowerCase();
    const subunit = staff.subunit?.subunit_name?.toLowerCase();
  
    return (
      fullName.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      (role && role.includes(searchQuery.toLowerCase())) ||
      (department && department.includes(searchQuery.toLowerCase())) ||
      (subunit && subunit.includes(searchQuery.toLowerCase()))
    );
  });
  

  // Paginate staff data
  const paginateData = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredStaffData.slice(startIndex, endIndex);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value); 
    setCurrentPage(1); 
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    if (name === 'department') {
      setUserData((prevData) => ({
        ...prevData,
        subunit: '', 
        product_id: '', // Also clear product_id when department changes
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setUserData((prevData) => ({
      ...prevData,
      document: file,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); 
    setErrorMessage(null); // Clear previous error messages
    
    const formData = new FormData(); // Use FormData for file uploads
    formData.append('firstName', userData.firstName);
    formData.append('lastName', userData.lastName);
    formData.append('email', userData.email);
    formData.append('phone', userData.phone);
    formData.append('department', userData.department); // Send department ID
    formData.append('subunit_id', userData.subunit || ''); // Send subunit ID, or empty string if null
    formData.append('role_id', userData.role);
    formData.append('password', userData.password);
    formData.append('password_confirmation', userData.confirmPassword);
    if (userData.document) {
        formData.append('document', userData.document);
    }
    if (isUnderwritingDepartment && userData.product_id) {
        formData.append('product_id', userData.product_id);
    }


    try {
      const response = await axios.post(`${API_BASE_URL}/signupstaff`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }, // Important for FormData
      });
    
      const result = response.data;
    
      if (response.status === 201 && result.success) {
        alert('User created successfully!');
        setUserData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          department: '',
          product_id: '',
          role: '',
          subunit: '',
          password: '',
          confirmPassword: '',
          document: null,
        });
        setEditingUser(null); // Clear editing user state
        setViewUsers(true); 
        const data = await fetchData('staff');
        setStaffData(data);
      } else {
        console.error('Error creating user:', result.message || 'Unknown error');
        setErrorMessage(result.message || 'Unknown error');
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to create user. Please try again later.');
    } finally {
      setSaving(false); 
    }
  }    

  const handleEdit = (staff) => {
    setUserData({
      ...userData,
      firstName: staff.firstname,
      lastName: staff.lastname,
      email: staff.email,
      phone: staff.phone,
      department: staff.department?.id || "", 
      subunit: staff.subunit?.id || "",      
      role: staff.role?.id || "",
      product_id: staff.product_id || '', // Populate product_id for editing
      document: null,
      password: '',
      confirmPassword: '',
    });
    setEditingUser(staff);
    setViewUsers(false);
  };
  

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);
  
    const formData = new FormData();
    formData.append('firstName', userData.firstName);
    formData.append('lastName', userData.lastName);
    formData.append('email', userData.email);
    formData.append('phone', userData.phone);
    formData.append('department', userData.department);
    formData.append('subunit_id', userData.subunit || '');
    formData.append('role_id', userData.role);
    if (userData.document) {
        formData.append('document', userData.document);
    }
    if (isUnderwritingDepartment && userData.product_id) {
        formData.append('product_id', userData.product_id);
    }

    // --- IMPORTANT CHANGE FOR PUT/PATCH WITH FormData ---
    // Laravel needs a '_method' field to interpret a POST request as a PUT/PATCH
    formData.append('_method', 'PUT'); // Add this line

    // Only include password fields if filled
    if (userData.password) { 
      formData.append('password', userData.password);
      formData.append('password_confirmation', userData.confirmPassword);
    }
  
    try {
      // Change the axios method to POST, but include the '_method' field
      const response = await axios.post(
        `${API_BASE_URL}/updateuser/${editingUser.id}`,
        formData,
        // No 'headers' option needed here; Axios handles multipart/form-data automatically.
      );
  
      const result = response.data;
  
      if (response.status === 200 && result.success) {
        alert('User updated successfully!');
        setUserData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          department: '',
          product_id: '',
          role: '',
          subunit: '',
          password: '',
          confirmPassword: '',
          document: null,
        });
        setEditingUser(null);
        setViewUsers(true);
        const data = await fetchData('staff');
        setStaffData(data);
      } else {
        setErrorMessage(result.message || 'Unknown error');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to update user. Please try again later.');
    } finally {
      setSaving(false);
    }
  };
  

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <SidebarNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                <div className="d-flex justify-content-between mb-4">
                  <h5 className="card-title">{viewUsers ? 'Users List' : 'Create User'}</h5>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setViewUsers(!viewUsers);
                      // Reset form data when toggling to "Create User"
                      if (viewUsers) {
                        setUserData({
                          firstName: '',
                          lastName: '',
                          email: '',
                          phone: '',
                          department: '',
                          product_id: '',
                          role: '',
                          subunit: '',
                          password: '',
                          confirmPassword: '',
                          document: null,
                        });
                        setEditingUser(null); // Clear editing user when switching to create mode
                      }
                    }}
                  >
                    {viewUsers ? 'Create User' : 'View Users'}
                  </button>
                </div>

                {viewUsers && (
                  <div className="mb-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search Users by Name"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                  </div>
                )}

                {viewUsers && (
                  <div className="table-responsive border rounded-4">
                    <div className="pagination-controls d-flex justify-content-between mb-3">
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </button>
                      <span>Page {currentPage}</span>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage * itemsPerPage >= filteredStaffData.length}
                      >
                        Next
                      </button>
                    </div>

                    <div className="mb-3 text-muted">
                      <strong>Total Users: </strong>{filteredStaffData.length}
                    </div>

                    {loading ? (
                      <div className="text-center">
                        <p>Loading...</p>
                      </div>
                    ) : error ? (
                      <div className="text-center text-danger">
                        <p>{error}</p>
                      </div>
                    ) : (
                      <table className="table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>First Name</th>
                            <th>Last Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Department</th>
                            <th>Sub Unit</th>
                            <th className="text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginateData().map((staff, index) => (
                            <tr key={staff.id}>
                              <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                              <td>{staff.firstname}</td>
                              <td>{staff.lastname}</td>
                              <td>{staff.email}</td>
                              <td>{staff.role?.name}</td>
                              <td>{staff.department?.department_name || 'N/A'}</td>
                              <td>{staff.subunit?.subunit_name || 'N/A'}</td>
                              <td className="actions-btns">
                                <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(staff)}>Edit</button>
                                {/* Implement delete functionality if needed */}
                                <button className="btn btn-sm btn-outline-danger ml-2">Delete</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}

                {!viewUsers && (
                  <div className="card mt-4">
                    <div className="card-body">
                      <h5 className="card-title">{editingUser ? 'Edit User' : 'Create New User'}</h5>
                      {errorMessage && (
                        <div className="alert alert-danger" role="alert">
                          {errorMessage}
                        </div>
                      )}
                      <form
                        onSubmit={editingUser ? handleUpdate : handleSave}
                        encType="multipart/form-data"
                      >
                        <div className="row mb-6">
                          <div className="col-md-6">
                            <label htmlFor="firstName">First Name</label>
                            <input
                              type="text"
                              className="form-control"
                              id="firstName"
                              name="firstName"
                              value={userData.firstName}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                          <div className="col-md-6">
                            <label htmlFor="lastName">Last Name</label>
                            <input
                              type="text"
                              className="form-control"
                              id="lastName"
                              name="lastName"
                              value={userData.lastName}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                        </div>
                        <div className="row mb-6">
                          <div className="col-md-6">
                            <label htmlFor="email">Email</label>
                            <input
                              type="email"
                              className="form-control"
                              id="email"
                              name="email"
                              value={userData.email}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                          <div className="col-md-6">
                            <label htmlFor="phone">Phone</label>
                            <input
                              type="tel"
                              className="form-control"
                              id="phone"
                              name="phone"
                              value={userData.phone}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                        </div>
                        <div className="row mb-6">
                          <div className="col-md-6">
                            <label htmlFor="department">Department</label>
                            <select
                              id="department"
                              name="department"
                              className="form-control"
                              value={userData.department}
                              onChange={handleInputChange}
                              required
                            >
                              <option value="">Select Department</option>
                              {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                  {dept.department_name}
                                </option>
                              ))}
                            </select>
                          </div>

                          {userData.department && departments.find(d => d.id === parseInt(userData.department))?.subunits?.length > 0 && (
                            <div className="col-md-6">
                              <label htmlFor="subunit">Subunit</label>
                              <select
                                id="subunit"
                                name="subunit"
                                className="form-control"
                                value={userData.subunit}
                                onChange={handleInputChange}
                              >
                                <option value="">Select Subunit</option>
                                {departments
                                  .find((dept) => dept.id === parseInt(userData.department))
                                  ?.subunits?.map((subunit) => (
                                    <option key={subunit.id} value={subunit.id}>
                                      {subunit.subunit_name}
                                    </option>
                                  ))}
                              </select>
                            </div>
                          )}
                        </div>

                        <div className="row mb-6">
                          <div className="col-md-6">
                            <label htmlFor="role">Role</label>
                            <select
                              id="role"
                              name="role"
                              className="form-control"
                              value={userData.role}
                              onChange={handleInputChange}
                              required
                            >
                              <option value="">Select Role</option>
                              {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                  {role.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="row mb-6">
                          <div className="col-md-6">
                            <label htmlFor="password">Password</label>
                            <input
                              type="password"
                              className="form-control"
                              id="password"
                              name="password"
                              value={userData.password}
                              onChange={handleInputChange}
                              required={!editingUser} 
                            />
                          </div>
                          <div className="col-md-6">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                              type="password"
                              className="form-control"
                              id="confirmPassword"
                              name="confirmPassword"
                              value={userData.confirmPassword}
                              onChange={handleInputChange}
                              required={!editingUser} 
                            />
                          </div>
                        </div>

                        {/* Conditional Products Dropdown */}
                        {isUnderwritingDepartment && (
                          <div className="mb-6">
                            <label htmlFor="product_id" className="block text-sm font-medium text-gray-700">Assign Product</label>
                            {loadingProducts ? (
                              <p>Loading products...</p>
                            ) : productError ? (
                              <p className="text-danger">{productError}</p>
                            ) : (
                              <select
                                name="product_id"
                                id="product_id"
                                value={userData.product_id}
                                onChange={handleInputChange}
                                className="form-control"
                                required={isUnderwritingDepartment} 
                              >
                                <option value="">Select a Product</option>
                                {products.map((group) => (
                                  <React.Fragment key={group.mainProduct.id}>
                                    <option value={group.mainProduct.id} className="font-bold">
                                      {group.mainProduct.name} (Main)
                                    </option>
                                    {group.children.map(childProduct => (
                                      <option key={childProduct.id} value={childProduct.id} className="ml-4">
                                        &nbsp;&nbsp;&nbsp;&nbsp;{childProduct.name}
                                      </option>
                                    ))}
                                  </React.Fragment>
                                ))}
                              </select>
                            )}
                          </div>
                        )}

                        <div className="row mb-6">
                          <div className="col-md-6">
                            <label htmlFor="document">Upload Document</label>
                            <input
                              type="file"
                              className="form-control"
                              id="document"
                              name="document"
                              onChange={handleFileChange} // Use the new dedicated handler
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={saving}
                        >
                          {saving ? 'Saving...' : (editingUser ? 'Update User' : 'Save User')}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CreateUser;