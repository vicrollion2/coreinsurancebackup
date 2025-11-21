import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

const ProductCategoryVisibilitySettings = () => {
  const [products, setProducts] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [applyTo, setApplyTo] = useState('agent'); // 'agent', 'broker', 'customer', 'marketer', 'customerService', 'staff'
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [assignedVisibility, setAssignedVisibility] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [visibleCategoriesInTable, setVisibleCategoriesInTable] = useState([]);

  useEffect(() => {
    fetchProductsWithHierarchy();
    fetchAssignedVisibilityData();
  }, []);

  useEffect(() => {
    // Update visible categories whenever assignedVisibility changes
    setVisibleCategoriesInTable(
      products
        .flatMap(mainCategory => [
          mainCategory,
          ...(mainCategory.subcategories || []),
        ])
        .filter(cat =>
          assignedVisibility.some(item =>
            item.id === cat.id &&
            (item.agents == "1" || item.brokers == "1" || item.customers == "1" || 
             item.marketers == "1" || item.customer_service == "1" || item.staff == "1")
          )
        )
    );
  }, [products, assignedVisibility]);

  const fetchProductsWithHierarchy = async () => {
    try {
      const response = await fetchData('products');
      const groupedProducts = response.reduce((acc, product) => {
        const parentId = product.parent_id === null ? 'main' : product.parent_id;
        acc[parentId] = acc[parentId] || [];
        acc[parentId].push(product);
        return acc;
      }, {});

      const hierarchicalProducts = groupedProducts['main'] ? groupedProducts['main'].map(mainCategory => ({
        ...mainCategory,
        subcategories: groupedProducts[mainCategory.id] || [],
      })) : [];

      setProducts(hierarchicalProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      setErrorMessage('Failed to fetch products.');
    }
  };

  const fetchAssignedVisibilityData = async () => {
    try {
      const response = await fetchData('products');
      setAssignedVisibility(response);
    } catch (error) {
      console.error('Error fetching assigned visibility:', error);
      setErrorMessage('Failed to fetch assigned visibility data.');
    }
  };

  const handleCategorySelect = (categoryId, isParent) => {
    setSelectedCategories((prevSelected) => {
      const newSelected = new Set(prevSelected);
      const category = products.find(p => p.id === categoryId) || 
                       products.flatMap(p => p.subcategories).find(sub => sub.id === categoryId);

      if (isParent && category?.subcategories) {
        if (newSelected.has(categoryId)) {
          newSelected.delete(categoryId);
          category.subcategories.forEach(sub => newSelected.delete(sub.id));
        } else {
          newSelected.add(categoryId);
          category.subcategories.forEach(sub => newSelected.add(sub.id));
        }
      } else if (!isParent) {
        if (newSelected.has(categoryId)) {
          newSelected.delete(categoryId);
          const parent = products.find(p => p.subcategories.some(sub => sub.id === categoryId));
          if (parent && parent.subcategories.every(sub => !newSelected.has(sub.id))) {
            newSelected.delete(parent.id);
          }
        } else {
          newSelected.add(categoryId);
          const parent = products.find(p => p.subcategories.some(sub => sub.id === categoryId));
          if (parent) {
            newSelected.add(parent.id);
          }
        }
      } else {
        if (newSelected.has(categoryId)) {
          newSelected.delete(categoryId);
        } else {
          newSelected.add(categoryId);
        }
      }
      return newSelected;
    });
  };

  const handleApplyToChange = (event) => {
    const newApplyTo = event.target.value;
    setApplyTo(newApplyTo);
    if (showForm) {
      const initiallyChecked = new Set();
      products.flatMap(p => [p, ...p.subcategories]).forEach(cat => {
        const visibilityField = getVisibilityFieldName(newApplyTo);
        if (assignedVisibility.find(item => item.id === cat.id && item[visibilityField] == "1")) {
          initiallyChecked.add(cat.id);
        }
      });
      setSelectedCategories(initiallyChecked);
    }
  };

  const getVisibilityFieldName = (role) => {
    switch (role) {
      case 'agent': return 'agents';
      case 'broker': return 'brokers';
      case 'customer': return 'customers';
      case 'marketer': return 'marketers';
      case 'customerService': return 'customer_service';
      case 'staff': return 'staff';
      default: return role;
    }
  };

  const handleSaveVisibility = async () => {
    if (!showForm) return;

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    const token = localStorage.getItem('token');
    const visibilityData = products.flatMap(p => [p, ...p.subcategories]).map(cat => ({
      product_id: cat.id,
      visible: selectedCategories.has(cat.id),
    }));

    try {
      const response = await axios.put(
        `${API_BASE_URL}/products/update-visibility`,
        { 
          visibility_data: visibilityData, 
          apply_to: applyTo 
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      console.log('Visibility updated successfully:', response.data);
      setSuccessMessage(response.data.message || `Category visibility updated successfully for ${getVisibilityLabel(applyTo)}!`);
      setSelectedCategories(new Set());
      await fetchAssignedVisibilityData();
      setShowForm(false);
    } catch (error) {
      console.error('Error updating category visibility:', error);
      setErrorMessage(error.response?.data?.message || 'Failed to update category visibility.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleFormVisibility = () => {
    setShowForm(!showForm);
    setErrorMessage('');
    setSuccessMessage('');
    setSelectedCategories(new Set());
    if (!showForm) {
      const initiallyChecked = new Set();
      products.flatMap(p => [p, ...p.subcategories]).forEach(cat => {
        const visibilityField = getVisibilityFieldName(applyTo);
        if (assignedVisibility.find(item => item.id === cat.id && item[visibilityField] == "1")) {
          initiallyChecked.add(cat.id);
        }
      });
      setSelectedCategories(initiallyChecked);
    }
  };

  const getVisibilityLabel = (type) => {
    switch (type) {
      case 'agent': return 'Agents';
      case 'broker': return 'Brokers';
      case 'customer': return 'Customers';
      case 'marketer': return 'Marketers';
      case 'customerService': return 'Customer Service';
      case 'staff': return 'Staff';
      default: return type;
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
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="card-title">Manage Category Visibility</h5>
                  <button className="btn btn-primary" onClick={toggleFormVisibility}>
                    {showForm ? 'View Visibility' : 'Set Visibility'}
                  </button>
                </div>

                {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
                {successMessage && <div className="alert alert-success">{successMessage}</div>}

                {showForm && (
                  <div className="mb-4">
                    <label htmlFor="applyTo" className="form-label">Set Visibility For:</label>
                    <select
                      className="form-select"
                      id="applyTo"
                      value={applyTo}
                      onChange={handleApplyToChange}
                    >
                      <option value="agent">Agents</option>
                      <option value="broker">Brokers</option>
                      <option value="customer">Customers</option>
                      <option value="marketer">Marketers</option>
                      <option value="customerService">Customer Service</option>
                      <option value="staff">Staff</option>
                    </select>
                    <div className="form-text">Choose who can see the selected categories.</div>

                    <div className="table-responsive border rounded-4 mt-3">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Select</th>
                            <th>Name</th>
                            <th>ID</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((mainCategory) => (
                            <React.Fragment key={mainCategory.id}>
                              <tr style={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>
                                <td>
                                  <input
                                    type="checkbox"
                                    className="form-check-input"
                                    value={mainCategory.id}
                                    checked={selectedCategories.has(mainCategory.id)}
                                    onChange={() => handleCategorySelect(mainCategory.id, true)}
                                  />
                                </td>
                                <td>{mainCategory.name} (Main Category)</td>
                                <td>{mainCategory.id}</td>
                              </tr>
                              {mainCategory.subcategories.map((subcategory) => (
                                <tr key={subcategory.id}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      className="form-check-input ms-4"
                                      value={subcategory.id}
                                      checked={selectedCategories.has(subcategory.id)}
                                      onChange={() => handleCategorySelect(subcategory.id, false)}
                                    />
                                  </td>
                                  <td>{subcategory.name} (Subcategory of {mainCategory.name})</td>
                                  <td>{subcategory.id}</td>
                                </tr>
                              ))}
                            </React.Fragment>
                          ))}
                          {products.length === 0 && (
                            <tr>
                              <td colSpan="3" className="text-center">No categories found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <button
                      className="btn btn-primary mt-3"
                      onClick={handleSaveVisibility}
                      disabled={isSaving}
                      style={{ opacity: isSaving ? 0.6 : 1 }}
                    >
                      {isSaving ? (
                        <>
                          <span className="spinner-border spinner-border-sm mr-2"></span>
                          Saving...
                        </>
                      ) : (
                        `Set Visibility for ${getVisibilityLabel(applyTo)}`
                      )}
                    </button>
                  </div>
                )}

                {!showForm && (
                  <div className="table-responsive border rounded-4">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Category Name</th>
                          <th>Agents</th>
                          <th>Brokers</th>
                          <th>Customers</th>
                          <th>Marketers</th>
                          <th>Customer Service</th>
                          <th>Staff</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleCategoriesInTable.map(cat => (
                          <tr key={cat.id} style={{ fontWeight: cat.parent_id === null ? 'bold' : 'normal' }}>
                            <td>{cat.name}</td>
                            <td>{assignedVisibility.find(item => item.id === cat.id && item.agents == "1") ? 'Yes' : 'No'}</td>
                            <td>{assignedVisibility.find(item => item.id === cat.id && item.brokers == "1") ? 'Yes' : 'No'}</td>
                            <td>{assignedVisibility.find(item => item.id === cat.id && item.customers == "1") ? 'Yes' : 'No'}</td>
                            <td>{assignedVisibility.find(item => item.id === cat.id && item.marketers == "1") ? 'Yes' : 'No'}</td>
                            <td>{assignedVisibility.find(item => item.id === cat.id && item.customer_service == "1") ? 'Yes' : 'No'}</td>
                            <td>{assignedVisibility.find(item => item.id === cat.id && item.staff == "1") ? 'Yes' : 'No'}</td>
                          </tr>
                        ))}
                        {visibleCategoriesInTable.length === 0 && (
                          <tr>
                            <td colSpan="7" className="text-center">No categories with visibility settings found.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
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

export default ProductCategoryVisibilitySettings;