import React, { useState, useEffect } from 'react';
import DashboardLayout from "@components/layout";

import { formatCurrency } from '@components/formatCurrency'; 

import { fetchData, API_BASE_URL, } from '@utils/api';

import { formatPolicyDate } from "@components/formatDate";

import { useRouter } from 'next/router';



const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const router = useRouter();
  const { id } = router.query; // Retrieve the ID from the URL

  const [loading, setLoading] = useState(false);
  const [insuranceType, setInsuranceType] = useState([]);
  const [selectedInsurance, setSelectedInsurance] = useState("");
  const [childInsuranceTypes, setChildInsuranceTypes] = useState([]);
  const [selectedChild, setSelectedChild] = useState("");
  const [grandChildInsuranceTypes, setGrandChildInsuranceTypes] = useState([]);
  const [selectedGrandChild, setSelectedGrandChild] = useState("");
  const [covers, setCovers] = useState([]);
  const [selectedCover, setSelectedCover] = useState([]);
  const [showSelectedCover, setShowSelectedCover] = useState("");
  const [paymentMethod, setPaymentMethod] = useState('');
  const [coverPeriod, setCoverPeriod] = useState('');

  const [selectedCoverType, setSelectedCoverType] = useState(""); // New state for cover_type

  const [showModalResponse, setShowModalResponse] = useState(false);
  const [policyResponse, setPolicyResponse] = useState(null);

  const [pricingDetails, setPricingDetails] = useState({
    name: '',
    price: '',
    premium: '',
  });
  const [showModal, setShowModal] = useState(false);

  const [showModals, setShowModals] = useState(false);
  const [modalType, setModalType] = useState('');
 // const [formData, setFormData] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [addedUsers, setAddedUsers] = useState([]);

 

  const [policyDetails, setPolicyDetails] = useState({
    location: "",
    numBuildings: "",
    sumInsured: "",
    riskClass: "",
    capitalIncrease: false,
    escalatorClause: false,
    fireExtinguishers: false,
    longTermAgreement: false,
    sprinklersDiscount: false
  });


  const handleInputChanges = (e) => {
  const { name, value } = e.target;
  setPolicyDetails((prevState) => ({
    ...prevState,
    [name]: value,
  }));
};




  useEffect(() => {
    // Simulated API data fetching
    const fetchProducts = async () => {
      try {
        const data = await fetchData("products"); // Fetch API
        if (Array.isArray(data)) {
          setInsuranceType(data.filter((item) => item.parent_id === null));

          const selectedProduct = data.find((item) => item.id == id);

          if (selectedProduct) {
            setSelectedInsurance(selectedProduct.id);

            // If product has children, set them
            if (selectedProduct.children?.length) {
              setChildInsuranceTypes(selectedProduct.children);
              setSelectedChild(selectedProduct.children[0]?.id || "");
            }
          }
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();
  }, []);

  const handleParentChange = (e) => {
    const parentId = e.target.value;
    setSelectedInsurance(parentId);
    setSelectedChild("");
    setSelectedGrandChild("");
    setSelectedCover([]);
    setPricingDetails({ price: "", discountedPrice: "", premium: "" });

    const selected = insuranceType.find((item) => item.id == parentId);
    if (selected?.children?.length) {
      setChildInsuranceTypes(selected.children);
      setCovers([]);
    } else {
      setChildInsuranceTypes([]);
      setCovers(selected?.covers || []);
    }
  };

  const handleChildChange = (e) => {
    const childId = e.target.value;
    setSelectedChild(childId);
    setSelectedGrandChild("");
    setSelectedCover([]);
    setPricingDetails({ price: "", discountedPrice: "", premium: "" });

    const selected = childInsuranceTypes.find((item) => item.id == childId);
    if (selected?.children?.length) {
      setGrandChildInsuranceTypes(selected.children);
      setCovers([]);
    } else {
      setGrandChildInsuranceTypes([]);
      setCovers(selected?.covers || []);
    }
  };

  const handleGrandChildChange = (e) => {
    const grandChildId = e.target.value;
    setSelectedGrandChild(grandChildId);
    setSelectedCover([]);
    setPricingDetails({ price: "", discountedPrice: "", premium: "" });

    const selected = grandChildInsuranceTypes.find((item) => item.id == grandChildId);
    setCovers(selected?.covers || []);
  };

  const handleCoverSelection = (e) => {
    const coverId = e.target.value;
    
  
    const selected = covers.find((cover) => cover.id == coverId);

    setSelectedCover(selected);


    setShowSelectedCover(coverId);
    
    console.log("Selected Cover:", selected); // Debugging
  
    if (selected) {
        setSelectedCoverType(selected.cover_type); 
      setPricingDetails((prev) => ({
        ...prev,  // Ensure existing state values are not lost
        name: selected.cover_type || "Unknown Cover",
        price: selected.price || "0",
        premium: selected.premium || "N/A",
      }));
  
      console.log("Updated Pricing Details:", {
        name: selected.cover_type || "Unknown Cover",
        price: selected.price || "0",
        premium: selected.premium || "N/A",
      });
    }
  };

  

  const [selectedAddressType, setSelectedAddressType] = useState('home');  // Default to "home"

  const [filledDetails, setFilledDetails] = useState(null); // Stores the submitted address details

  const [fillDetails, setFillDetails] = useState(null); // Stores the submitted address details

  

  const [formData, setFormData] = useState({
    id: "",
    addressType: "home", // Default to "home"
    firstName: "",
    lastName: "",
    email: "",
    country: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    zipCode: "",
    useBillingAddress: false,
  });
  

  const [corporateFormData, setCorporateFormData] = useState({
    id: "",
    addressType: "office", // Default to "office"
    companyName: "",
    contactPerson: "",
    country: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    zipCode: "",
    taxId: "",
    vatNumber: "",
    phoneNumber: "",
    website: "",
    useBillingAddress: false,
  });
  

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (formData.addressType === "home") {
      setFormData({ ...formData, [name]: value });
    } else {
      setCorporateFormData({ ...corporateFormData, [name]: value });
    }
  };

  const handleRadioChange = (e) => {
    const { value } = e.target;

    if (value === "home") {
      setFormData({ ...formData, addressType: "home" });
    } else {
      setFormData({ ...formData, addressType: "office" });
    }
  };


  const handleModalOpen = () => {
    setShowModal(true);
  };

  // Function to handle closing modal
  const handleModalClose = () => {
    setShowModal(false);
  };
  // Handle Modal Open
 

 



  // Handle Form Submission
  const handleFormSubmit = (e) => {
    e.preventDefault();
    setAddedUsers((prev) => [...prev, { ...formData, type: modalType }]);

    setFilledDetails(formData.addressType === "home" ? formData : corporateFormData);

    console.log(filledDetails);


    handleModalClose();
  };




  const handleModalOpens = () => {
    setShowModals(true);
  };


  const handleFormSubmits = (e) => {
    e.preventDefault();


    setFillDetails(policyDetails);

    if (selectedChild == 3 && policyDetails.vehiclePrice) {
        const vehiclePrice = parseFloat(policyDetails.vehiclePrice) || 0;
        setPricingDetails((prev) => ({
            ...prev, // Preserve existing state
            name: selectedCoverType || "Unknown Cover",
            price: vehiclePrice, // Ensure it's a number
            premium: vehiclePrice * 0.05, // Calculate 5% premium
        }));
    }

    setShowModals(false);
  };


  const handleBuyPolicy = async () => {

    setLoading(true); // Set loading to true when request starts
  
    try {
   
  
      console.log("Selected Data:", filledDetails);
  
      const policyData = {
        filledDetails,
        selectedCover,
        policyDetails,
        paymentMethod,
        coverPeriod,
      };

      const response = await fetch(`${API_BASE_URL}/policy-purchases`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(policyData),
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
  
      const responseData = await response.json();
      console.log("Success:", responseData);

      setPolicyResponse(responseData); // Save response
      setShowModalResponse(true); // Show modal

    } catch (error) {
      console.error("Error purchasing policy:", error);
    } finally {
      setLoading(false); // Reset loading state after request finishes
    }
  };
  

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="app-ecommerce">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-6 row-gap-4">
            <div className="d-flex flex-column justify-content-center">
              <h4 className="mb-1">Choose Policy</h4>
              <p className="mb-0">Simulate different types of insurance including Fire and Special Perils Insurance</p>
            </div>
            <div className="d-flex align-content-center flex-wrap gap-4">
              <button className="btn btn-outline-secondary">Discard</button>
              <button className="btn btn-outline-primary">Save draft</button>
              <button
      type="button"
      className="btn btn-primary"
      onClick={handleBuyPolicy}
      disabled={loading} // Disable button while loading
    >
      {loading ? (
        <>
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          ></span>{" "}
          Processing...
        </>
      ) : (
        "Buy Policy"
      )}
    </button>
            </div>
          </div>

          <div className="row">
            <div className="col-12 col-lg-8">
              <div className="card mb-6">
                <div className="card-header">
                  <h5 className="card-title mb-0">Choose Policy</h5>
                </div>
                <div className="card-body">
                  {/* Insurance Type */}
                  <div className="form-floating mb-5">
                  <select
          className="form-control"
          
          
          value={selectedInsurance}
          onChange={handleParentChange} 
        >
          <option value="">Select Policy</option>
          {insuranceType.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
                    <label>Policy</label>
                  </div>

                {/* Child Insurance Dropdown */}
            {childInsuranceTypes.length > 0 && (
              <div className="form-floating mb-5">
                <select className="form-control" value={selectedChild} onChange={handleChildChange}>
                  <option value="">Select Class</option>
                  {childInsuranceTypes.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.name}
                    </option>
                  ))}
                </select>
                <label>Select Class</label>
              </div>
            )}

            {/* Grandchild Insurance Dropdown */}
            {grandChildInsuranceTypes.length > 0 && (
              <div className="form-floating mb-5">
                <select className="form-control" value={selectedGrandChild} onChange={handleGrandChildChange}>
                  <option value="">Select Type</option>
                  {grandChildInsuranceTypes.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.name}
                    </option>
                  ))}
                </select>
                <label>Policy Type</label>
              </div>
            )}

            {/* Covers Dropdown */}
            {covers.length > 0 && (
              <div className="form-floating mb-5">
                <select className="form-control" value={showSelectedCover} onChange={handleCoverSelection}>
                  <option value="">Select Cover</option>
                  {covers.map((cover) => (
                    <option key={cover.id} value={cover.id}>
                      {cover.cover_type}
                    </option>
                  ))}
                </select>
                <label>Available Covers</label>
              </div>
            )}

                
                </div>
              </div>

             {/* Add User Section */}
<div className="card mb-6">
<div class="card-header d-flex justify-content-between align-items-center">
                      <h5 class="card-title m-0">Customer Details</h5>
                      <h6 class="m-0"><a href="#"> <button
      className="btn btn-success"
      onClick={handleModalOpen} // Open the modal
      style={{ fontSize: '20px', padding: '0.5rem 1rem' }}
    >
      <i className="ri-add-line"></i> {/* Add Icon */}
    </button></a></h6>
                    </div>
 
  <div className="card-body">
    <input
      type="text"
      className="form-control mb-3"
      placeholder="Search client"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
    {searchTerm && (
      <ul className="list-group mb-4">
        {filteredUsers.map((user) => (
          <li
            key={user.id}
            className="list-group-item"
            onClick={() => setFormData({ ...formData, userId: user.id, userName: user.name })}
          >
            {user.name} ({user.email})
          </li>
        ))}
      </ul>
    )}
  </div>

 
</div>




<div className="card mb-6">
<div class="card-header d-flex justify-content-between align-items-center">
                      <h5 class="card-title m-0">Fire and Special Perils Details</h5>
                      <h6 class="m-0"><a href="#"> <button
      className="btn btn-success"
      onClick={handleModalOpens} // Open the modal
      style={{ fontSize: '20px', padding: '0.5rem 1rem' }}
    >
      <i className="ri-add-line"></i> {/* Add Icon */}
    </button></a></h6>
                    </div>
 
  <div className="card-body">
 
          {/* Display filled policy details if available */}
          {fillDetails ? (
            <div>
             
            <p><strong>Building Location:</strong> {fillDetails.location}</p>
          <p><strong>Number of Buildings:</strong> {fillDetails.numBuildings}</p>
          <p><strong>Sum Insured:</strong> {formatCurrency(fillDetails.sumInsured)}</p>
          <p><strong>Risk Class:</strong> {fillDetails.riskClass}</p>

          <p><strong>Capital Additional Clause:</strong> {fillDetails.capitalIncrease ? "Yes" : "No"}</p>
          <p><strong>Escalators Clause:</strong> {fillDetails.escalatorClause ? "Yes" : "No"}</p>
          <p><strong>Fire Extinguishing Appliances Discount:</strong> {fillDetails.fireExtinguishers ? "Yes" : "No"}</p>
          <p><strong>Long Term Agreement:</strong> {fillDetails.longTermAgreement ? "Yes" : "No"}</p>
          <p><strong>Sprinklers Installation Discount:</strong> {fillDetails.sprinklersDiscount ? "Yes" : "No"}</p>
           
             
              <button className="btn btn-warning mt-3" onClick={handleModalOpens}>
                Edit Details
              </button>
            </div>
          ) : (
            <p>No policy details available. Click "Add" to enter details.</p>
          )}
       
  </div>
</div>
</div>


            

            <div className="col-12 col-lg-4">
              {/* Pricing Section */}
              {/* Pricing Section */}
              <div className="card mb-6">
                <div className="card-header">
                  <h5 className="card-title mb-0">Pricing</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-3">
                    <span>Cover:</span>
                    <span>{formatCurrency(pricingDetails.price) || 'N/A'}</span>
                  </div>
                   {/*<div className="d-flex justify-content-between mb-3">
                    <span>Discounted Price:</span>
                    <span>${pricingDetails.discountedPrice || 'N/A'}</span>
                  </div>*/}
                  <div className="d-flex justify-content-between">
                    <span>Premium:</span>
                    <span>{formatCurrency(pricingDetails.premium) || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="card mb-6">
  <div className="card-header">
    <h5 className="card-title mb-0">Payment</h5>
  </div>
  <div className="card-body">
    {/* Payment Method Dropdown */}
    <div className="d-flex justify-content-between mb-3">
      <span>Method of Payment</span>
      <div style={{ width: "150px" }}>
        <select
          className="form-select"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="">Select</option>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="transfer">Transfer</option>
          <option value="cheque">Cheque</option>
          <option value="debit_note">Debit Note</option>
        </select>
      </div>
    </div>

    {/* Total Cover Period Dropdown */}
    <div className="d-flex justify-content-between mb-3">
      <span>Total Cover Period</span>
      <div style={{ width: "150px" }}>
        <select
          className="form-select"
          value={coverPeriod}
          onChange={(e) => setCoverPeriod(e.target.value)}
        >
          <option value="">Select</option>
          {[...Array(10)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1} Year{i + 1 > 1 ? "s" : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  </div>
</div>



              {/* User Info Display Section */}
              {addedUsers.length > 0 && (
                <div className="card mb-6">
                  <div className="card-header">
                    <h5 className="card-title mb-0">User Details</h5>
                  </div>
                  <div className="card-body">
                    <ul className="list-group">
                       {/* Show filled details */}
  {filledDetails && (
        <div className="card mb-6">
          <div className="card-header">
           
          </div>
          <div className="card-body">
            <p><strong>Customer Type:</strong> {filledDetails.addressType === "home" ? "Individual" : "Corporate"}</p>
            {filledDetails.addressType === "home" ? (
              <>
                <p><strong>First Name:</strong> {filledDetails.firstName}</p>
                <p><strong>Last Name:</strong> {filledDetails.lastName}</p>
                <p><strong>Country:</strong> {filledDetails.country}</p>
                <p><strong>Address Line 1:</strong> {filledDetails.address1}</p>
                <p><strong>Address Line 2:</strong> {filledDetails.address2}</p>
                <p><strong>City:</strong> {filledDetails.city}</p>
                <p><strong>State:</strong> {filledDetails.state}</p>
                <p><strong>Zip Code:</strong> {filledDetails.zipCode}</p>
                <p><strong>Use Billing Address:</strong> {filledDetails.useBillingAddress ? "Yes" : "No"}</p>
              </>
            ) : (
              <>
                <p><strong>Company Name:</strong> {filledDetails.companyName}</p>
                <p><strong>Contact Person:</strong> {filledDetails.contactPerson}</p>
                <p><strong>Tax ID:</strong> {filledDetails.taxId}</p>
                <p><strong>VAT Number:</strong> {filledDetails.vatNumber}</p>
                <p><strong>Phone Number:</strong> {filledDetails.phoneNumber}</p>
                <p><strong>Website:</strong> {filledDetails.website}</p>
                <p><strong>Country:</strong> {filledDetails.country}</p>
                <p><strong>Address Line 1:</strong> {filledDetails.address1}</p>
                <p><strong>Address Line 2:</strong> {filledDetails.address2}</p>
                <p><strong>City:</strong> {filledDetails.city}</p>
                <p><strong>State:</strong> {filledDetails.state}</p>
                <p><strong>Zip Code:</strong> {filledDetails.zipCode}</p>
                <p><strong>Use Billing Address:</strong> {filledDetails.useBillingAddress ? "Yes" : "No"}</p>
              </>
            )}
            <button className="btn btn-warning mt-3" onClick={handleModalOpen}>
              Edit Details
            </button>
          </div>
        </div>
      )}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {showModal && (
        <div className="modal fade show" style={{ display: 'block' }} aria-modal="true">
          <div className="modal-dialog modal-lg modal-simple modal-add-new-address">
            <div className="modal-content">
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              ></button>
              <div className="modal-body p-0">
                <div className="text-center mb-6">
                  <h4 className="address-title mb-2">Add Customer</h4>
                  <p className="address-subtitle">Fill form appropriately to add Customer</p>
                </div>

                <form onSubmit={handleFormSubmit} className="row g-5">
                  {/* Address Type Radios */}
                  <div className="col-12">
                    <div className="row g-5">
                      {/* Home Radio */}
                      <div className="col-md mb-md-0">
                        <div
                          className={`custom-option custom-option-basic ${
                            formData.addressType === "home" ? "active" : ""
                          }`}
                        >
                          <label className="custom-option-content" htmlFor="customRadioHome">
                            <input
                              name="customRadioTemp"
                              className="form"
                              type="radio"
                              value="home"
                              id="customRadioHome"
                              checked={formData.addressType === "home"}
                              onChange={handleRadioChange}
                            />
                            <span className="custom-option-header">
                              <span className="h6 mb-0 d-flex align-items-center">
                                <i className="ri-home-smile-2-line ri-20px me-1"></i>Individual
                              </span>
                            </span>
                            <span className="custom-option-body">
                              <small>Delivery time (9am – 9pm)</small>
                            </span>
                          </label>
                        </div>
                      </div>

                      {/* Office Radio */}
                      <div className="col-md mb-md-0">
                        <div
                          className={`custom-option custom-option-basic ${
                            formData.addressType === "office" ? "active" : ""
                          }`}
                        >
                          <label className="custom-option-content" htmlFor="customRadioOffice">
                            <input
                              name="customRadioTemp"
                              className="form"
                              type="radio"
                              value="office"
                              id="customRadioOffice"
                              checked={formData.addressType === "office"}
                              onChange={handleRadioChange}
                            />
                            <span className="custom-option-header">
                              <span className="h6 mb-0 d-flex align-items-center">
                                <i className="ri-building-line ri-20px me-1"></i>Corporate
                              </span>
                            </span>
                            <span className="custom-option-body">
                              <small>Delivery time (9am – 5pm)</small>
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Common Fields */}
                 

                  {/* Corporate Fields for Office */}
                  {formData.addressType === "office" && (
                    <>
                      <div className="col-12 col-md-6">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="modalAddressCompanyName"
                            name="companyName"
                            className="form-control"
                            value={corporateFormData.companyName}
                            onChange={handleInputChange}
                            placeholder="Company Name"
                          />
                          <label htmlFor="modalAddressCompanyName">Company Name</label>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="modalAddressContactPerson"
                            name="contactPerson"
                            className="form-control"
                            value={corporateFormData.contactPerson}
                            onChange={handleInputChange}
                            placeholder="Contact Person"
                          />
                          <label htmlFor="modalAddressContactPerson">Contact Person</label>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="modalAddressTaxId"
                            name="taxId"
                            className="form-control"
                            value={corporateFormData.taxId}
                            onChange={handleInputChange}
                            placeholder="Tax ID"
                          />
                          <label htmlFor="modalAddressTaxId">Tax ID</label>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="modalAddressVatNumber"
                            name="vatNumber"
                            className="form-control"
                            value={corporateFormData.vatNumber}
                            onChange={handleInputChange}
                            placeholder="VAT Number"
                          />
                          <label htmlFor="modalAddressVatNumber">VAT Number</label>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="modalAddressPhoneNumber"
                            name="phoneNumber"
                            className="form-control"
                            value={corporateFormData.phoneNumber}
                            onChange={handleInputChange}
                            placeholder="Phone Number"
                          />
                          <label htmlFor="modalAddressPhoneNumber">Phone Number</label>
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="modalAddressWebsite"
                            name="website"
                            className="form-control"
                            value={corporateFormData.website}
                            onChange={handleInputChange}
                            placeholder="Website"
                          />
                          <label htmlFor="modalAddressWebsite">Website</label>
                        </div>
                      </div>

                      <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <select
                        id="modalAddressCountry"
                        name="country"
                        className="select2 form-select"
                        value={corporateFormData.country}
                        onChange={handleInputChange}
                      >
                        <option value="">Select</option>
                        <option value="Australia">Australia</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Nigeria">Nigeria</option>
                      </select>
                      <label htmlFor="modalAddressCountry">Country</label>
                    </div>
                  </div>


                   {/* Address Line 1 */}
                   <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressAddress1"
                        name="address1"
                        className="form-control"
                        value={corporateFormData.address1}
                        onChange={handleInputChange}
                        placeholder="12, Business Park"
                      />
                      <label htmlFor="modalAddressAddress1">Address Line 1</label>
                    </div>
                  </div>

                  {/* Address Line 2 */}
                  <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressAddress2"
                        name="address2"
                        className="form-control"
                        value={corporateFormData.address2}
                        onChange={handleInputChange}
                        placeholder="Mall Road"
                      />
                      <label htmlFor="modalAddressAddress2">Address Line 2</label>
                    </div>
                  </div>

                  {/* City & State */}
                  <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressCity"
                        name="city"
                        className="form-control"
                        value={corporateFormData.city}
                        onChange={handleInputChange}
                        placeholder="Los Angeles"
                      />
                      <label htmlFor="modalAddressCity">City</label>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressState"
                        name="state"
                        className="form-control"
                        value={corporateFormData.state}
                        onChange={handleInputChange}
                        placeholder="California"
                      />
                      <label htmlFor="modalAddressState">State</label>
                    </div>
                  </div>

                  {/* Zip Code */}
                  <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressZipCode"
                        name="zipCode"
                        className="form-control"
                        value={corporateFormData.zipCode}
                        onChange={handleInputChange}
                        placeholder="99950"
                      />
                      <label htmlFor="modalAddressZipCode">Zip Code</label>
                    </div>
                  </div>

                  {/* Billing Address Checkbox */}
                  <div className="col-12 mt-6">
                    <div className="form-check form-switch">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="billingAddress"
                        checked={corporateFormData.useBillingAddress}
                        onChange={(e) =>
                          setFormData({ ...corporateFormData, useBillingAddress: e.target.checked })
                        }
                      />
                      <label htmlFor="billingAddress">Use as a billing address?</label>
                    </div>
                  </div>
                    </>
                  )}


                  {formData.addressType === "home" && (
                    <>
                    <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressZipCode"
                        name="firstName"
                        className="form-control"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="John"
                      />
                      <label htmlFor="modalAddressZipCode">First Name</label>
                    </div>
                  </div>

                  {/* Billing Address Checkbox */}
                  <div className="col-12 col-md-6">
                  <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressZipCode"
                        name="lastName"
                        className="form-control"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Doe"
                      />
                      <label htmlFor="modalAddressZipCode">Last Name</label>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressAddress1"
                        name="phoneno"
                        className="form-control"
                        value={formData.phoneno}
                        onChange={handleInputChange}
                        placeholder="23480000000"
                      />
                      <label htmlFor="modalAddressAddress1">Phone Number</label>
                    </div>
                  </div>


                  <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressAddress1"
                        name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="johndoe@gmail.com"
                      />
                      <label htmlFor="modalAddressAddress1">Email</label>
                    </div>
                  </div>
                  {/* Country */}
                  <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <select
                        id="modalAddressCountry"
                        name="country"
                        className="select2 form-select"
                        value={formData.country}
                        onChange={handleInputChange}
                      >
                        <option value="">Select</option>
                        <option value="Australia">Australia</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Nigeria">Nigeria</option>
                      </select>
                      <label htmlFor="modalAddressCountry">Country</label>
                    </div>
                  </div>

                  {/* Address Line 1 */}
                  <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressAddress1"
                        name="address1"
                        className="form-control"
                        value={formData.address1}
                        onChange={handleInputChange}
                        placeholder="12, Business Park"
                      />
                      <label htmlFor="modalAddressAddress1">Address Line 1</label>
                    </div>
                  </div>

                  {/* Address Line 2 */}
                  <div className="col-12">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressAddress2"
                        name="address2"
                        className="form-control"
                        value={formData.address2}
                        onChange={handleInputChange}
                        placeholder="Mall Road"
                      />
                      <label htmlFor="modalAddressAddress2">Address Line 2</label>
                    </div>
                  </div>

                  {/* City & State */}
                  <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressCity"
                        name="city"
                        className="form-control"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Los Angeles"
                      />
                      <label htmlFor="modalAddressCity">City</label>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressState"
                        name="state"
                        className="form-control"
                        value={formData.state}
                        onChange={handleInputChange}
                        placeholder="California"
                      />
                      <label htmlFor="modalAddressState">State</label>
                    </div>
                  </div>

                  {/* Zip Code */}
                  <div className="col-12 col-md-6">
                    <div className="form-floating form-floating-outline">
                      <input
                        type="text"
                        id="modalAddressZipCode"
                        name="zipCode"
                        className="form-control"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        placeholder="99950"
                      />
                      <label htmlFor="modalAddressZipCode">Zip Code</label>
                    </div>
                  </div>

                  {/* Billing Address Checkbox */}
                  <div className="col-12 mt-6">
                    <div className="form-check form-switch">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="billingAddress"
                        checked={formData.useBillingAddress}
                        onChange={(e) =>
                          setFormData({ ...formData, useBillingAddress: e.target.checked })
                        }
                      />
                      <label htmlFor="billingAddress">Use as a billing address?</label>
                    </div>
                  </div>

                  </>
                  )}

                  {/* Submit & Cancel Buttons */}
                  <div className="col-12 mt-6 d-flex flex-wrap justify-content-center gap-4 row-gap-4">
                    <button type="submit" className="btn btn-primary">
                      Submit
                    </button>
                    <button
                      type="reset"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}


      {showModalResponse && policyResponse && (
        <div className="modal fade show d-block" aria-modal="true">
          <div className="modal-dialog modal-lg modal-simple">
            <div className="modal-content shadow-lg p-4">
              <button
                type="button"
                className="btn-close position-absolute top-0 end-0 m-3"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              ></button>
              <div className="modal-body">
                <div className="text-center mb-4">
                  <h4 className="text-primary fw-bold">Policy Purchased Successfully</h4>
                  <p className="text-muted">Here are the details of your new policy:</p>
                </div>

                <div className="bg-light p-3 rounded">
                  <h5 className="text-dark">Policy Information</h5>
                  <p><strong>Policy No:</strong> {policyResponse.policy.policy_no}</p>
                  <p><strong>NAICOM No:</strong> {policyResponse.policy.naicom_no || "N/A"}</p>
                  <p><strong>Start Date:</strong> {formatPolicyDate(policyResponse.policy.start_date)}</p>
                  <p><strong>End Date:</strong> {formatPolicyDate(policyResponse.policy.end_date)}</p>
                </div>

                <div className="bg-light p-3 rounded mt-3">
                  <h5 className="text-dark">Vehicle Details</h5>
                  <p><strong>Registration No:</strong> {JSON.parse(policyResponse.policy.policy_details).registrationNo}</p>
                  <p><strong>Model:</strong> {JSON.parse(policyResponse.policy.policy_details).model}</p>
                  <p><strong>Color:</strong> {JSON.parse(policyResponse.policy.policy_details).color}</p>
                  <p><strong>Year:</strong> {JSON.parse(policyResponse.policy.policy_details).year}</p>
                  <p><strong>Engine Number:</strong> {JSON.parse(policyResponse.policy.policy_details).engineNumber}</p>
                  <p><strong>Chassis Number:</strong> {JSON.parse(policyResponse.policy.policy_details).chasisNumber}</p>
                  {/* Show Vehicle Price only if selectedChild is 3 */}
  {selectedChild == 3 && (
    <p><strong>Vehicle Price:</strong> ₦{(JSON.parse(policyResponse.policy.policy_details).vehiclePrice).toLocaleString()}</p>
  )}
                </div>

                <div className="text-center mt-4">
                  <button className="btn btn-primary" onClick={() => setShowModalResponse(false)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModalResponse && <div className="modal-backdrop fade show"></div>}


      {/* Modal Form */}
      {showModals && (
        <div className="modal fade show" style={{ display: 'block' }} aria-modal="true">
          <div className="modal-dialog modal-lg modal-simple modal-add-new-policy">
            <div className="modal-content">
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowModals(false)}
                aria-label="Close"
              ></button>
              <div className="modal-body p-0">
                <div className="text-center mb-6">
                  <h4 className="policy-title mb-2">Add New Policy</h4>
                  <p className="policy-subtitle">Enter details</p>
                </div>

                <form onSubmit={(e) => handleFormSubmits(e, policyDetails)} className="row g-5">
      {/* Building Location */}
      <div className="col-12">
        <label className="form-label" htmlFor="location">Building Location:</label>
        <input
          type="text"
          id="location"
          name="location"
          className="form-control"
          value={policyDetails.location}
          onChange={handleInputChanges}
          required
        />
      </div>

      {/* Number of Buildings */}
      <div className="col-12">
        <label className="form-label" htmlFor="numBuildings">Number of Buildings:</label>
        <input
          type="number"
          id="numBuildings"
          name="numBuildings"
          className="form-control"
          value={policyDetails.numBuildings}
          onChange={handleInputChanges}
          required
        />
      </div>

      {/* Sum Insured */}
      <div className="col-12">
        <label className="form-label" htmlFor="sumInsured">Sum Insured:</label>
        <input
          type="number"
          id="sumInsured"
          name="sumInsured"
          className="form-control"
          value={policyDetails.sumInsured}
          onChange={handleInputChanges}
          required
        />
      </div>

      {/* Class Selection */}
      <div className="col-12">
        <label className="form-label" htmlFor="riskClass">Select Risk Class:</label>
        <select
          id="riskClass"
          name="riskClass"
          className="form-control"
          value={policyDetails.riskClass}
          onChange={handleInputChanges}
          required
        >
          <option value="">-- Select Class --</option>
          <option value="Class I">Class I - Banks, Offices, Private Dwellings, Schools (Modern buildings)</option>
          <option value="Class II">Class II - Older buildings, combustible partitions, above 5 storeys</option>
          <option value="Class III">Class III - Low-hazard industries (Cement, Breweries, Warehouses)</option>
          <option value="Class IV">Class IV - Medium risk (Plastic moulding, Soap factories, Restaurants)</option>
          <option value="Class V">Class V - High fire hazard (Flour Mills, Paint Factories, Textile Spinning)</option>
          <option value="Class VI">Class VI - Extreme hazard (Foam factories, Sawmills, Woodworking)</option>
        </select>
      </div>

      {/* Additional Perils */}
      <div className="col-12">
        <label className="form-label">Additional Perils:</label>
        <div className="form-check">
          <input type="checkbox" id="capitalIncrease" name="capitalIncrease" className="form-check-input" 
            checked={policyDetails.capitalIncrease} onChange={handleInputChanges} />
          <label className="form-check-label" htmlFor="capitalIncrease">
            Capital Additional Clause (5%-10% increase on Sum Insured)
          </label>
        </div>
        <div className="form-check">
          <input type="checkbox" id="escalatorClause" name="escalatorClause" className="form-check-input" 
            checked={policyDetails.escalatorClause} onChange={handleInputChanges} />
          <label className="form-check-label" htmlFor="escalatorClause">
            Escalators Clause
          </label>
        </div>
      </div>

      {/* Available Premium Discounts */}
      <div className="col-12">
        <label className="form-label">Premium Discounts:</label>
        <div className="form-check">
          <input type="checkbox" id="fireExtinguishers" name="fireExtinguishers" className="form-check-input" 
            checked={policyDetails.fireExtinguishers} onChange={handleInputChanges} />
          <label className="form-check-label" htmlFor="fireExtinguishers">
            Fire Extinguishing Appliances Discount (5% - 15%)
          </label>
        </div>
        <div className="form-check">
          <input type="checkbox" id="longTermAgreement" name="longTermAgreement" className="form-check-input" 
            checked={policyDetails.longTermAgreement} onChange={handleInputChanges} />
          <label className="form-check-label" htmlFor="longTermAgreement">
            Long Term Agreement (5% for 3 years, 7.5% for 5 years)
          </label>
        </div>
        <div className="form-check">
          <input type="checkbox" id="sprinklersDiscount" name="sprinklersDiscount" className="form-check-input" 
            checked={policyDetails.sprinklersDiscount} onChange={handleInputChanges} />
          <label className="form-check-label" htmlFor="sprinklersDiscount">
            Sprinklers Installation Discount (12.5% - 25%)
          </label>
        </div>
      </div>

      {/* Submit & Cancel Buttons */}
      <div className="col-12 mt-4 d-flex justify-content-center gap-4">
        <button type="submit" className="btn btn-primary">Submit</button>
        <button type="reset" className="btn btn-outline-secondary" onClick={() => setShowModals(false)}>
          Cancel
        </button>
      </div>
    </form>
              </div>
            </div>
          </div>
        </div>
      )}

      </div>
    </DashboardLayout>
  );
};

export default ProductPage;
