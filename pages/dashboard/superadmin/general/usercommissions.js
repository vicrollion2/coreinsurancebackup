import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const CommissionSettings = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [commissions, setCommissions] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
const [editCommissionId, setEditCommissionId] = useState(null);


const [commissionData, setCommissionData] = useState({
  name: '',
  type: 'product',
  percentage: '',
  description: '',
  productId: '',
  userId: '', // for when type is "user"
});


  useEffect(() => {
    fetchCommissions();
    fetchProducts();
   
  }, []);

  const fetchCommissions = async () => {
    try {
      const response = await fetchData('commissions/users');
      const filtered = response.data.filter((item) => item.user_id !== null);
      console.log('Filtered commissions:', filtered);
      setCommissions(filtered);
    } catch (error) {
      console.error("Error fetching commissions:", error);
    }
  };
  
  


  const handleToggleCreateCommission = () => {
    if (isEditing) {
      setIsEditing(false);
      setTimeout(() => {
        setIsCreating(false);
      }, 0); // delay to let editing reset first
    } else {
      setIsCreating((prev) => !prev);
    }
    setCommissionData({
      name: '',
      type: 'product',
      percentage: '',
      description: '',
      productId: '',   // Ensure these are reset
      userId: '',       // Reset userId as well
    });
  };

  const toSentenceCase = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };
  
 

  const fetchUsersByRole = async (role) => {
    try {
      const response = await fetchData('staff'); // replace with actual endpoint
      const allStaff = response;
  
      let roleFilter = "";
      if (role === "agent") roleFilter = "Agents";
      else if (role === "broker") roleFilter = "Brokers";
   
  
      const filteredUsers = allStaff.filter(
        (staff) => toSentenceCase(staff.role?.name || "") === toSentenceCase(roleFilter)
      );
  
      setUsers(filteredUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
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
  
  
  
  

  const handleSaveCommission = async (e) => {
    e.preventDefault();
    setIsSaving(true);
  
    const token = localStorage.getItem('token');
  
    const data = {
      name: commissionData.name,
      type: commissionData.userType,
      commission_rate: commissionData.percentage,
      description: commissionData.description,
      product_id: commissionData.productId,
      user_id: commissionData.userId,
    };
  
    try {
      let response;
  
      if (isEditing) {
        // Updating existing commission
        response = await axios.put(
          `${API_BASE_URL}/commissions/users/${commissionData.id}`, // assumes you store ID in commissionData
          data,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );
  
        await fetchCommissions(); // refresh with updated data from server
  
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
  
        await fetchCommissions(); // refresh with updated data from server

      }
  
      // Reset state after saving
      setIsCreating(false);
      setIsEditing(false);
      setCommissionData({
        name: '',
        type: 'product',
        percentage: '',
        description: '',
        productId: '',
        userId: '',
        id: '', // optional, in case you store it
      });
  
    } catch (error) {
      console.error("Error saving commission:", error);
    } finally {
      setIsSaving(false);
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
                {!(isCreating || isEditing)  ? (
                  <>
                    <div className="d-flex justify-content-between mb-4">
                      <h5 className="card-title">{isEditing ? "Edit Commission" : "Create Commission"}</h5>
                      <button className="btn btn-primary" onClick={handleToggleCreateCommission}>
                        Add User Commission
                      </button>
                    </div>
                    <div className="table-responsive border rounded-4">
                      <table className="table">
                      <thead>
    <tr>
      <th>Name</th>
      <th>User</th> {/* New column for user's name */}
      <th>Role</th> {/* New column for role */}
      <th>Product</th>
      <th>Type</th>
      <th>Percentage</th>
      <th>Description</th>
      <th className="text-center">Actions</th>
    </tr>
  </thead>
  <tbody>
    {commissions.length > 0 ? (
      commissions.map((item, index) => (
        <tr key={index}>
          <td>{item.name}</td>
          <td>
            {item.user_id && item.user
              ? `${item.user.firstname} ${item.user.lastname}`
              : 'N/A'}
          </td>
          <td>{item.user?.role?.name || 'N/A'}</td>
          <td>{item.product?.name || 'N/A'}</td>
          <td>{item.type}</td>
          <td>{item.commission_rate}%</td>
          <td>{item.description}</td>
                                <td className="actions-btns text-center">
                                <button
  className="btn btn-sm btn-outline-primary"
  onClick={() => {
    setCommissionData({
      id: item.id,
      name: item.name,
      type: item.user_id ? 'user' : 'product', // Set type to user or product based on user_id
      percentage: item.commission_rate,
      description: item.description,
      productId: item.product_id || '',
      userId: item.user_id || '', // Ensure userId is passed correctly
      userType: item.type === 'product' ? item.type : item.type, // Set userType only for product commissions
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
                              <td colSpan="5" className="text-center">No commission settings found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <>
                  <div className="d-flex justify-content-between mb-4">
  <h5 className="card-title">Create User Commission</h5>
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
        onChange={(e) => setCommissionData({ ...commissionData, type: e.target.value })}
        disabled
      >
        <option value="user">User Commission</option>
      </select>
    </div>
  </div>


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
                          </div>

  <div className="form-row mb-4">
    {/* User Type always shown */}
    <div className="form-group col-md-6">
      <label htmlFor="userTypeSelect">User Type</label>
      <select
        className="form-control"
        id="userTypeSelect"
        value={commissionData.userType}
        onChange={(e) => {
          const selectedType = e.target.value;
          setCommissionData({ ...commissionData, userType: selectedType, userId: "" });
          fetchUsersByRole(selectedType);
        }}
      >
        <option value="">Select User Type</option>
        <option value="agent">Agent</option>
        <option value="broker">Broker</option>
     
      </select>
    </div>

    {/* User dropdown (only shows if userType is selected) */}
    {commissionData.userType && (
      <div className="form-group col-md-6 mt-4">
        <label htmlFor="userSelect">User</label>
        <select
          className="form-control"
          id="userSelect"
          value={commissionData.userId}
          onChange={(e) => setCommissionData({ ...commissionData, userId: e.target.value })}
        >
          <option value="">Select User</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name || `${user.firstname} ${user.lastname}`}
            </option>
          ))}
        </select>
      </div>
    )}
  </div>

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
