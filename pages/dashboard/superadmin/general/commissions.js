import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const CommissionSettings = () => {
  // State variables for managing UI and data
  const [isCreating, setIsCreating] = useState(false); // Controls visibility of create form
  const [commissions, setCommissions] = useState([]); // List of commissions displayed in the table
  const [isSaving, setIsSaving] = useState(false); // Indicates if an API save operation is in progress
  const [users, setUsers] = useState([]); // List of users (staff) for potential user-based commissions
  const [products, setProducts] = useState([]); // List of main products and their child products
  const [isEditing, setIsEditing] = useState(false); // Controls visibility of edit form

  // State for the commission data being created or edited
  const [commissionData, setCommissionData] = useState({
    name: '',
    type: 'product', // Default commission type
    percentage: '',
    description: '',
    productId: '', // Stores the ID of the selected product
    userId: '',    // Stores the ID of the selected user (if type is 'user')
    userType: '',  // Stores the type of user (agent, broker, staff)
    id: null,      // Stores the ID of the commission when editing
  });

  // useEffect hook to fetch initial data when the component mounts
  useEffect(() => {
    fetchCommissions();
    fetchProducts();
    fetchUsers();
  }, []); // Empty dependency array ensures this runs only once on mount

  // Function to fetch commission data from the API
  const fetchCommissions = async () => {
    try {
      const response = await fetchData('commissions/users');
      // Filter commissions where user_id is null (assuming these are general product commissions)
      const filtered = response.data.filter(item => item.user_id === null);
      console.log('Filtered commissions (user_id is null):', filtered);
      setCommissions(filtered);
    } catch (error) {
      console.error("Error fetching commissions:", error);
    }
  };

  // Function to toggle between viewing commissions and creating/editing a commission
  const handleToggleCreateCommission = () => {
    // If currently editing, reset editing state first
    if (isEditing) {
      setIsEditing(false);
      // Small delay to ensure editing state fully resets before changing creating state
      setTimeout(() => {
        setIsCreating(false);
      }, 0);
    } else {
      // Toggle create mode
      setIsCreating((prev) => !prev);
    }
    // Reset commission form data
    setCommissionData({
      name: '',
      type: 'product',
      percentage: '',
      description: '',
      productId: '',
      userId: '',
      userType: '',
      id: null,
    });
  };

  // Function to fetch user (staff) data from the API
  const fetchUsers = async () => {
    try {
      const response = await fetchData('staff'); // Replace with your actual endpoint
      console.log('Staff fetched successfully:', response);
      setUsers(response);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  // Function to fetch product data from the API
  const fetchProducts = async () => {
    try {
      const response = await fetchData('products'); // Replace with your actual endpoint
      console.log('Raw Products fetched successfully:', response);

      // MODIFIED: Filter to get only main products (where parent_id is null)
      const mainProducts = response.filter(product => product.parent_id === null);
      console.log('Main Products only:', mainProducts);
      setProducts(mainProducts); // Set state with only main products

    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Function to handle saving (create or update) a commission
  const handleSaveCommission = async (e) => {
    e.preventDefault(); // Prevent default form submission behavior
    setIsSaving(true); // Set saving state to true to show loading indicator

    const token = localStorage.getItem('token'); // Get authorization token

    // Prepare data payload for API request
    const data = {
      name: commissionData.name,
      type: commissionData.userType, // This seems to be for the user type, not the commission type itself. Confirm with backend.
      commission_rate: commissionData.percentage,
      description: commissionData.description,
      product_id: commissionData.productId, // This should be the ID of the selected product
      user_id: commissionData.userId, // This should be the ID of the selected user
    };

    console.log('Saving data:', data); // Log the data being sent

    try {
      let response;

      if (isEditing && commissionData.id) {
        // Updating existing commission
        response = await axios.put(
          `${API_BASE_URL}/commissions/users/${commissionData.id}`,
          data,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );
        console.log('Commission updated successfully:', response.data);
      } else {
        // Creating new commission
        response = await axios.post(
          `${API_BASE_URL}/commissions/users`,
          data,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );
        console.log('Commission created successfully:', response.data);
      }

      await fetchCommissions(); // Refresh the list of commissions after saving

      // Reset state after successful save/update
      setIsCreating(false);
      setIsEditing(false);
      setCommissionData({
        name: '',
        type: 'product',
        percentage: '',
        description: '',
        productId: '',
        userId: '',
        userType: '',
        id: null,
      });

    } catch (error) {
      console.error("Error saving commission:", error);
      // More detailed error logging:
      if (error.response) {
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
      } else if (error.request) {
        console.error("Error request:", error.request);
      } else {
        console.error("Error message:", error.message);
      }
    } finally {
      setIsSaving(false); // Reset saving state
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
                {!(isCreating || isEditing) ? ( // Display table view
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">Product Commissions</h5> {/* Adjusted title */}
                      <button className="btn btn-primary" onClick={handleToggleCreateCommission}>
                        Add Product Commission
                      </button>
                    </div>
                    <div className="table-responsive border rounded-4">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Product</th>
                            <th>User Type</th> {/* Changed from 'Type' as it refers to user type */}
                            <th>Percentage</th>
                            <th>Description</th>
                            <th className="text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {commissions.length > 0 ? (
                            commissions.map((item, index) => (
                              <tr key={item.id || index}> {/* Use item.id for key if available, else index */}
                                <td>{item.name}</td>
                                <td>{item.product?.name || 'N/A'}</td>
                                <td>
                                  {/* This logic for displaying 'Type' needs careful review based on your backend structure */}
                                  {item.user_id && item.user && item.user.role
                                    ? `${item.user.role.name} (${item.user.firstname} ${item.user.lastname})`
                                    : (item.type || 'N/A')} {/* Fallback if item.type is missing */}
                                </td>
                                <td>{item.commission_rate}%</td>
                                <td>{item.description}</td>
                                <td className="actions-btns text-center">
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => {
                                      // Populate form for editing
                                      setCommissionData({
                                        id: item.id,
                                        name: item.name,
                                        // Determine 'type' state based on 'user_id' from fetched item
                                        type: item.user_id ? 'user' : 'product',
                                        percentage: item.commission_rate,
                                        description: item.description,
                                        // Crucial: Ensure product_id is a string if your select options have string values
                                        productId: String(item.product_id || ''), // Convert to string
                                        userId: String(item.user_id || ''),     // Convert to string
                                        userType: item.type || '', // Assuming item.type directly gives 'agent', 'broker', 'staff'
                                      });
                                      setIsEditing(true);
                                      setIsCreating(false); // Reset creating state if editing
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button className="btn btn-sm btn-outline-danger ml-2">Delete</button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="6" className="text-center">No commission settings found</td> {/* Adjusted colspan */}
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : ( // Display create/edit form
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">{isEditing ? "Edit Product Commission" : "Create Product Commission"}</h5> {/* Dynamic title */}
                      <button className="btn btn-outline-secondary" onClick={handleToggleCreateCommission}>
                        View Commissions
                      </button>
                    </div>

                    <form onSubmit={handleSaveCommission} className="create-commission-form">
                      <div className="form-row mb-4">
                        <div className="form-group col-md-6 mb-4">
                          <label htmlFor="commissionName">Name</label>
                          <input
                            type="text"
                            className="form-control"
                            id="commissionName"
                            value={commissionData.name}
                            onChange={(e) => setCommissionData({ ...commissionData, name: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group col-md-6 mb-4">
                          <label htmlFor="commissionType">Type</label>
                          <select
                            className="form-control"
                            id="commissionType"
                            value={commissionData.type}
                            onChange={(e) => {
                              // When commission type changes, reset product and user IDs if necessary
                              setCommissionData({
                                ...commissionData,
                                type: e.target.value,
                                productId: '', // Reset productId if type changes
                                userId: '',    // Reset userId if type changes
                              });
                            }}
                          >
                            <option value="product">Product Commission</option>
                            {/* If you plan to add 'user' commissions later, enable this: */}
                            {/* <option value="user">User Commission</option> */}
                          </select>
                        </div>
                      </div>

                      {/* Conditional rendering for product selection when type is 'product' */}
                      {commissionData.type === 'product' && (
                        <div className="form-row mb-4">
                          <div className="form-group col-md-6">
                            <label htmlFor="productSelect">Product</label>
                            <select
                              className="form-control"
                              id="productSelect"
                              value={commissionData.productId}
                              onChange={(e) => {
                                console.log('Selected Product ID:', e.target.value);
                                setCommissionData({ ...commissionData, productId: e.target.value });
                              }}
                            >
                              <option value="">Select Product</option>
                              {/* MODIFIED: Iterate directly over the filtered main products array */}
                              {products.map((product) => (
                                <option key={product.id} value={String(product.id)}> {/* Ensure value is a string */}
                                  {product.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* User Type selection (appears for product commissions based on your existing code) */}
                          <div className="form-group col-md-6 mt-4">
                            <label htmlFor="userTypeSelect">User Type</label>
                            <select
                              className="form-control"
                              id="userTypeSelect"
                              value={commissionData.userType}
                              onChange={(e) => setCommissionData({ ...commissionData, userType: e.target.value })}
                            >
                              <option value="">Select User Type</option>
                              <option value="agent">Agent</option>
                              <option value="broker">Broker</option>
                              <option value="staff">Staff</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Conditional rendering for user selection if type is 'user' (currently commented out type option) */}
                      {/* {commissionData.type === 'user' && (
                        <div className="form-row mb-4">
                          <div className="form-group col-md-6">
                            <label htmlFor="userSelect">User</label>
                            <select
                              className="form-control"
                              id="userSelect"
                              value={commissionData.userId}
                              onChange={(e) => setCommissionData({ ...commissionData, userId: e.target.value })}
                            >
                              <option value="">Select User</option>
                              {users.map((user) => (
                                <option key={user.id} value={String(user.id)}>
                                  {user.firstname} {user.lastname} ({user.role?.name})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )} */}

                      <div className="form-row mb-4">
                        <div className="form-group col-md-6">
                          <label htmlFor="percentage">Percentage (%)</label>
                          <input
                            type="number"
                            className="form-control"
                            id="percentage"
                            value={commissionData.percentage}
                            onChange={(e) => setCommissionData({ ...commissionData, percentage: e.target.value })}
                            required
                            min="0"
                            max="100"
                          />
                        </div>
                        <div className="form-group col-md-6 mt-4">
                          <label htmlFor="description">Description</label>
                          <textarea
                            className="form-control"
                            id="description"
                            value={commissionData.description}
                            onChange={(e) => setCommissionData({ ...commissionData, description: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="form-row mb-4">
                        <div className="col-md-12 text-right">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSaving}
                            style={{ opacity: isSaving ? 0.6 : 1 }}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm mr-2"></span>
                                Saving...
                              </>
                            ) : (
                              "Save Commission"
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CommissionSettings;
