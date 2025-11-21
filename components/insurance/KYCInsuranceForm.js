import React, { useState, useEffect } from 'react';

import { API_BASE_URL } from '@utils/api';

const KYCInsuranceForm = ({ 
  parents = [],
  onSubmit, 
  initialData = {},
  showUserSearch = true,
  loading = false,
  productCategories = [],
  selectedCategory = 'all',
  onCategoryChange = null,
  showCategoryFilter = false
}) => {
  const [formData, setFormData] = useState({
    // Personal Information
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    marital_status: '',
    nationality: 'Nigerian',
    state_of_origin: '',
    lga: '',
    // Identity Documents
    bvn: '',
    passport_number: '',
    drivers_license: '',
    voters_card: '',
    // Address Information
    address: '',
    city: '',
    state: '',
    country: 'Nigeria',
    postal_code: '',
    // Insurance Details
    product_id: '',
    sum_insured: '',
    start_date: '',
    end_date: '',
    // Additional KYC
    means_of_identification: '',
    id_number: '',
    issue_date: '',
    expiry_date: '',
    nin: '',
    tax_identification_number: '',
    ...initialData
  });

  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [selectedParent, setSelectedParent] = useState('');
  const [subProducts, setSubProducts] = useState([]);
  const [subLoading, setSubLoading] = useState(false);

  // Means of identification options
  const identificationTypes = [
    { value: 'nin', label: 'National Identity Number (NIN)' },
    { value: 'international_passport', label: 'International Passport' },
    { value: 'drivers_license', label: "Driver's License" },
    { value: 'voters_card', label: "Voter's Card" },
    { value: 'national_id', label: 'National ID Card' },
  ];

  const manualChildrenMap = {
    79: [ // Group Life Insurance (parent_id: 79)
      { id: 80, name: 'GROUP STANDARD LIFE ACCUMULATOR SCHEME' },
      { id: 82, name: 'Group Life Assurance' }
    ]
  };

  // Fetch sub-products when parent changes
  useEffect(() => {
    if (!selectedParent) {
      setSubProducts([]);
      return;
    }

    // Check if we have manual children for this parent
  if (manualChildrenMap[selectedParent]) {
    console.log('Using manual children for parent:', selectedParent);
    setSubProducts(manualChildrenMap[selectedParent]);
    return;
  }

    const fetchSubProducts = async () => {
      try {
        setSubLoading(true);
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/products/${selectedParent}/children`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch sub-products');
        }

        const data = await response.json();
        
        if (Array.isArray(data)) {
          setSubProducts(data);
          console.log(`Fetched sub-products for parent ${selectedParent}:`, data);
        }
      } catch (error) {
        console.error("Error fetching sub-products:", error);
        setSubProducts([]);
      } finally {
        setSubLoading(false);
      }
    };

    fetchSubProducts();
  }, [selectedParent]);

  // Search users when search term changes (with debounce)
  useEffect(() => {
    const searchUsers = async () => {
      if (!searchTerm.trim()) {
        setFilteredUsers([]);
        setIsUserDropdownOpen(false);
        return;
      }

      try {
        setIsSearchingUsers(true);
        const token = localStorage.getItem('token');
        const response = await fetch(
          `${API_BASE_URL}/clients/search?query=${encodeURIComponent(searchTerm)}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          setFilteredUsers(data || []);
          setIsUserDropdownOpen(true);
        } else {
          setFilteredUsers([]);
        }
      } catch (error) {
        console.error('Error searching users:', error);
        setFilteredUsers([]);
      } finally {
        setIsSearchingUsers(false);
      }
    };

    const timeoutId = setTimeout(searchUsers, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Handle user selection from dropdown
  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setFormData(prev => ({
      ...prev,
      firstname: user.firstname || '',
      lastname: user.lastname || '',
      email: user.email || '',
      phone: user.phone || '',
      dob: user.dob || '',
      address: user.address || '',
      state: user.state || '',
      country: user.country || '',
      location: user.location || '',
      company_name: user.company_name || '',
      company_address: user.company_address || '',
      company_phone: user.company_phone || '',
      company_email: user.company_email || '',
      company_registration_number: user.company_registration_number || '',
    }));
    setSearchTerm('');
    setIsUserDropdownOpen(false);
    setFilteredUsers([]);
  };

  // Clear selected user
  const handleClearUser = () => {
    setSelectedUser(null);
    setFormData(prev => ({
      ...prev,
      firstname: '',
      lastname: '',
      email: '',
      phone: '',
      address: '',
      dob: '',
      state: '',
      country: 'Nigeria',
      location: '',
      company_name: '',
      company_address: '',
      company_phone: '',
      company_email: '',
      company_registration_number: '',
    }));
    setSearchTerm('');
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle parent selection
  const handleParentChange = (e) => {
    const parentId = e.target.value;
    setSelectedParent(parentId);
    setFormData(prev => ({ ...prev, product_id: '' }));
    console.log('Selected parent ID:', parentId);
  };

  // Handle search input focus
  const handleSearchFocus = () => {
    if (searchTerm.trim() && filteredUsers.length > 0) {
      setIsUserDropdownOpen(true);
    }
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      type: file.type,
      size: file.size
    }));
    setUploadedImages(prev => [...prev, ...newImages]);
  };

  // Remove uploaded image
  const removeImage = (index) => {
    setUploadedImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedParent) {
      alert('Please select an insurance category');
      setIsLoading(false);
      return;
    }
    if (!formData.product_id) {
      alert('Please select a specific product');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    
    try {
      const submitData = new FormData();
      
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          submitData.append(key, formData[key]);
        }
      });
      
      // Append parent_id and policy_type explicitly
      submitData.append('parent_id', selectedParent);
      submitData.append('policy_type', 'other_insurance');
      
      uploadedImages.forEach((image, index) => {
        submitData.append(`images[${index}]`, image.file);
      });
      
      // Log FormData for debugging
      console.log('FormData being sent:', Object.fromEntries(submitData));
      
      if (onSubmit) {
        await onSubmit(submitData);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert(`Error submitting form: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const showAdditionalIdFields = formData.means_of_identification && 
    formData.means_of_identification !== 'nin';

  return (
    <div className="container-fluid">
      <form onSubmit={handleSubmit}>
        {showUserSearch && (
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">🔍 Search Existing Customer</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-8">
                  <div className="form-group">
                    <label className="form-label">Search by Name, Email, or Phone</label>
                    <div className="dropdown">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Type to search customers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={handleSearchFocus}
                        onBlur={() => setTimeout(() => setIsUserDropdownOpen(false), 200)}
                      />
                      {isUserDropdownOpen && (
                        <div className="dropdown-menu show w-100" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                          {isSearchingUsers ? (
                            <div className="dropdown-item text-muted">
                              <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                              Searching users...
                            </div>
                          ) : filteredUsers.length === 0 ? (
                            <div className="dropdown-item text-muted">
                              {searchTerm ? 'No customers found' : 'Start typing to search...'}
                            </div>
                          ) : (
                            filteredUsers.map(user => (
                              <button
                                key={user.id}
                                type="button"
                                className="dropdown-item"
                                onClick={() => handleUserSelect(user)}
                              >
                                <div className="d-flex justify-content-between align-items-start">
                                  <div>
                                    <strong>{user.firstname} {user.lastname}</strong>
                                    <br />
                                    <small className="text-muted">
                                      📧 {user.email} • 📞 {user.phone || 'No phone'}
                                    </small>
                                    {user.address && (
                                      <div>
                                        <small className="text-muted">
                                          🏠 {user.address}
                                        </small>
                                      </div>
                                    )}
                                    {user.location && (
                                      <div>
                                        <small className="text-muted">
                                          📍 {user.location}
                                        </small>
                                      </div>
                                    )}
                                    {user.user_type && (
                                      <div>
                                        <small className="text-muted">
                                          👤 {user.user_type}
                                        </small>
                                      </div>
                                    )}
                                  </div>
                                  <small className="text-primary ms-2">
                                    Select
                                  </small>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                    <small className="form-text text-muted">
                      Type customer name, email, or phone number to search
                    </small>
                  </div>
                </div>
              </div>
              
              {selectedUser && (
                <div className="alert alert-success mt-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>✅ Selected Customer:</strong> {selectedUser.firstname} {selectedUser.lastname} 
                      <br />
                      <small>
                        📧 {selectedUser.email} • 📞 {selectedUser.phone || 'No phone'}
                        {selectedUser.address && ` • 🏠 ${selectedUser.address}`}
                        {selectedUser.location && ` • 📍 ${selectedUser.location}`}
                        {selectedUser.user_type && ` • 👤 ${selectedUser.user_type}`}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={handleClearUser}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">👤 Personal Information *</h5>
            <small className="text-muted">Required fields</small>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">First Name *</label>
                  <input
                    type="text"
                    name="firstname"
                    className="form-control"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Last Name *</label>
                  <input
                    type="text"
                    name="lastname"
                    className="form-control"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-md-4 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    name="dob"
                    className="form-control"
                    value={formData.dob}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="col-md-4 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Gender</label>
                  <select
                    name="gender"
                    className="form-control"
                    value={formData.gender}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>
              <div className="col-md-4 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Marital Status</label>
                  <select
                    name="marital_status"
                    className="form-control"
                    value={formData.marital_status}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Status</option>
                    <option value="single">Single</option>
                    <option value="married">Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                  </select>
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Nationality</label>
                  <input
                    type="text"
                    name="nationality"
                    className="form-control"
                    value={formData.nationality}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">🆔 Identity *</h5>
            <small className="text-muted">Required fields</small>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">Means of Identification *</label>
                  <select
                    name="means_of_identification"
                    className="form-control"
                    value={formData.means_of_identification}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Identification Type</option>
                    {identificationTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">Bank Verification Number (BVN)</label>
                  <input
                    type="text"
                    name="bvn"
                    className="form-control"
                    value={formData.bvn}
                    onChange={handleInputChange}
                    maxLength="11"
                    placeholder="11-digit BVN"
                  />
                </div>
              </div>
            </div>
            {formData.means_of_identification === 'nin' && (
              <div className="row mt-3">
                <div className="col-md-6 col-lg-4">
                  <div className="form-group mb-3">
                    <label className="form-label">National Identity Number (NIN) *</label>
                    <input
                      type="text"
                      name="nin"
                      className="form-control"
                      value={formData.nin}
                      onChange={handleInputChange}
                      placeholder="11-digit NIN"
                      required
                    />
                  </div>
                </div>
              </div>
            )}
            {showAdditionalIdFields && (
              <div className="row mt-3">
                <div className="col-md-6 col-lg-4">
                  <div className="form-group mb-3">
                    <label className="form-label">ID Number *</label>
                    <input
                      type="text"
                      name="id_number"
                      className="form-control"
                      value={formData.id_number}
                      onChange={handleInputChange}
                      required={showAdditionalIdFields}
                    />
                  </div>
                </div>
                <div className="col-md-6 col-lg-4">
                  <div className="form-group mb-3">
                    <label className="form-label">Issue Date *</label>
                    <input
                      type="date"
                      name="issue_date"
                      className="form-control"
                      value={formData.issue_date}
                      onChange={handleInputChange}
                      required={showAdditionalIdFields}
                    />
                  </div>
                </div>
                <div className="col-md-6 col-lg-4">
                  <div className="form-group mb-3">
                    <label className="form-label">Expiry Date *</label>
                    <input
                      type="date"
                      name="expiry_date"
                      className="form-control"
                      value={formData.expiry_date}
                      onChange={handleInputChange}
                      required={showAdditionalIdFields}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">🏠 Address Information *</h5>
            <small className="text-muted">Required fields</small>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-12">
                <div className="form-group mb-3">
                  <label className="form-label">Residential Address *</label>
                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter your complete address"
                    required
                  />
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-md-4 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    name="city"
                    className="form-control"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    required
                  />
                </div>
              </div>
              <div className="col-md-4 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    name="state"
                    className="form-control"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    required
                  />
                </div>
              </div>
              <div className="col-md-4 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Postal Code</label>
                  <input
                    type="text"
                    name="postal_code"
                    className="form-control"
                    value={formData.postal_code}
                    onChange={handleInputChange}
                    placeholder="Postal code"
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="form-group mb-3">
                  <label className="form-label">Country *</label>
                  <input
                    type="text"
                    name="country"
                    className="form-control"
                    value={formData.country}
                    onChange={handleInputChange}
                    placeholder="Country"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">📄 Insurance Details *</h5>
            <small className="text-muted">Required fields</small>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">Select Insurance Category *</label>
                  <select
                    className="form-control"
                    value={selectedParent}
                    onChange={handleParentChange}
                    disabled={loading}
                    required
                  >
                    <option value="">{loading ? 'Loading categories...' : 'Choose a category...'}</option>
                    {parents.map(parent => (
                      <option key={parent.id} value={parent.id}>
                        {parent.name}
                      </option>
                    ))}
                  </select>
                  {loading && (
                    <small className="form-text text-muted">
                      Loading categories from API...
                    </small>
                  )}
                </div>
              </div>
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">Select Specific Product *</label>
                  <select
                    name="product_id"
                    className="form-control"
                    value={formData.product_id}
                    onChange={handleInputChange}
                    disabled={!selectedParent || subLoading || subProducts.length === 0}
                    required
                  >
                    <option value="">
                      {subLoading ? 'Loading...' : 
                       selectedParent ? (subProducts.length ? 'Choose a product...' : 'No products available') : 
                       'Select category first'}
                    </option>
                    {subProducts.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">Sum Insured (₦)</label>
                  <input
                    type="number"
                    name="sum_insured"
                    className="form-control"
                    value={formData.sum_insured}
                    onChange={handleInputChange}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">Start Date</label>
                  <input
                    type="date"
                    name="start_date"
                    className="form-control"
                    value={formData.start_date}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-4">
                <div className="form-group mb-3">
                  <label className="form-label">End Date</label>
                  <input
                    type="date"
                    name="end_date"
                    className="form-control"
                    value={formData.end_date}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">📎 Document Upload</h5>
            <small className="text-muted">Optional - Upload supporting documents</small>
          </div>
          <div className="card-body">
            <div className="form-group mb-3">
              <label className="form-label">Upload Supporting Documents</label>
              <input
                type="file"
                className="form-control"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileUpload}
              />
              <small className="form-text text-muted">
                Upload multiple documents (Passport photo, ID cards, proof of address, etc.) - Max 10MB per file
              </small>
            </div>
            {uploadedImages.length > 0 && (
              <div className="mt-3">
                <h6>Uploaded Documents ({uploadedImages.length}):</h6>
                <div className="row">
                  {uploadedImages.map((image, index) => (
                    <div key={index} className="col-md-3 col-lg-2 mb-3">
                      <div className="card h-100">
                        {image.type.startsWith('image/') ? (
                          <img
                            src={image.preview}
                            alt={`Preview ${index}`}
                            className="card-img-top"
                            style={{ height: '120px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div className="card-img-top d-flex align-items-center justify-content-center bg-light"
                               style={{ height: '120px' }}>
                            <span className="text-muted">📄 Document</span>
                          </div>
                        )}
                        <div className="card-body p-2">
                          <small className="card-text d-block text-truncate" title={image.name}>
                            {image.name}
                          </small>
                          <small className="text-muted">
                            {(image.size / 1024 / 1024).toFixed(2)} MB
                          </small>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger w-100 mt-1"
                            onClick={() => removeImage(index)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hidden inputs */}
        <input type="hidden" name="parent_id" value={selectedParent} />
        <input type="hidden" name="policy_type" value="other_insurance" />

        <div className="text-center mb-5">
          <button
            type="submit"
            className="btn btn-primary btn-lg px-5"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Submitting...
              </>
            ) : (
              'Submit KYC Application'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default KYCInsuranceForm;