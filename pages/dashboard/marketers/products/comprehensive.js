import React, { useState, useEffect, useCallback } from 'react';
import DashboardAgent from '@components/layoutagents';

import { formatCurrency } from '@components/formatCurrency'; 

import { fetchData, API_BASE_URL, } from '@utils/api';

import { formatPolicyDate } from "@components/formatDate";

import { useRouter } from 'next/router';

import { useDropzone } from "react-dropzone";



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
  const [extendedCover, setExtendedCover] = useState("");
  const [extendedPricing, setExtendedPricing] = useState("");
  const [showExtendedPolicyModal, setShowExtendedPolicyModal] = useState(false);
  const [allUsers, setAllUsers] = useState([]);

  const [selectedCoverType, setSelectedCoverType] = useState(""); // New state for cover_type

  const [showModalResponse, setShowModalResponse] = useState(false);
  const [policyResponse, setPolicyResponse] = useState(null);

  const [label, setLabel] = useState("");
  const [imageGroups, setImageGroups] = useState([]);

  const [uploads, setUploads] = useState([]);

  const [showModali, setShowModali] = useState(false);

  const [vehicleUploads, setVehicleUploads] = useState({}); // Store images per vehicle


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

  const [policyDetailsList, setPolicyDetailsList] = useState([]);

 

  const [policyDetails, setPolicyDetails] = useState({
    registrationNo: "",
    model: "",
    color: "",
    year: "",
    insurer: "",
    policyNumber: "",
    startDate: "",
    engineNumber: "",
    chasisNumber:"",
  });


  const handleInputChanges = (e) => {
  const { name, value } = e.target;
  setPolicyDetails((prevState) => ({
    ...prevState,
    [name]: value,
  }));
};

const convertToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

 // Function to handle OK button (Check first, then Deduct 5%)
 const handleExtendCover = () => {
  const newAmount = parseFloat(extendedCover);
  
  if (isNaN(newAmount) || newAmount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  // Ensure the new amount is at least the original price before deduction
  if (newAmount < pricingDetails.price || selectedCover == "") {
    alert(`The new cover amount must be at least ${formatCurrency(pricingDetails.price)} before deductions.`);
    setExtendedCover(0.00);
    setExtendedPricing(0.00);
    return;
  }

  const deductedAmount = newAmount * 0.005; // Deduct 5%

  console.log("Original Amount:", newAmount);
  console.log("After 5% Deduction:", deductedAmount);

  setExtendedCover(newAmount.toFixed(2)); // Save deducted amount

  setPricingDetails((prev) => ({
    ...prev,  // Ensure existing state values are not lost
    premium: deductedAmount || "N/A",
  }));

  setExtendedPricing(deductedAmount);
  
  setShowModali(false); // Close modal
};


useEffect(() => {
  const fetchProducts = async () => {
    try {
      const data = await fetchData("products");
      if (Array.isArray(data)) {
        setInsuranceType(data.filter((item) => item.parent_id === null));

        const selectedProduct = data.find((item) => item.id == id);

        if (selectedProduct) {
          setSelectedInsurance(selectedProduct.id);

          // If product has children (Child level)
          if (selectedProduct.children?.length) {
            const firstChild = selectedProduct.children[0];
            setChildInsuranceTypes(selectedProduct.children);
            setSelectedChild(firstChild.id || "");

            // If child has children (Grandchild level)
            if (firstChild.children?.length) {
              const firstGrandChild = firstChild.children[0];
              setGrandChildInsuranceTypes(firstChild.children);
              setSelectedGrandChild(firstGrandChild.id || "");

              // If grandchild has covers
              setCovers(firstGrandChild?.covers || []);
            } else {
              // If child has covers
              setGrandChildInsuranceTypes([]);
              setCovers(firstChild?.covers || []);
            }
          } else {
            // If parent has no children but has covers
            setChildInsuranceTypes([]);
            setCovers(selectedProduct?.covers || []);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };
  fetchProducts();
}, []);


 useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token"); // Or use context/auth hook
        const response = await fetch(`${API_BASE_URL}/users`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        setAllUsers(data.all_users || []);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };
  
    fetchUsers();
  }, []);


  const handleParentChange = (e) => {
    const parentId = e.target.value;
    setSelectedInsurance(parentId);
    setSelectedChild("");
    setSelectedGrandChild("");
    setSelectedCover([]);
    setPricingDetails({ price: "", discountedPrice: "", premium: "" });
    setExtendedCover("N/A");
    setExtendedPricing(0.00);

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
    setExtendedCover("N/A");
    setExtendedPricing(0.00);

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
    setExtendedCover("N/A");
    setExtendedPricing(0.00);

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

  const [editingIndex, setEditingIndex] = useState(null);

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
  
    if (!policyDetails.registrationNo || !policyDetails.model) {
      alert("Please fill in all required details.");
      return;
    }


  
    if (editingIndex !== null) {
      // Update existing policy
      const updatedPolicies = [...policyDetailsList];
      updatedPolicies[editingIndex] = policyDetails;
      setPolicyDetailsList(updatedPolicies);
    } else {
      // Assign a new unique ID to the policy
      const newPolicy = { ...policyDetails, id: Date.now() };
  
      // Add new policy to list
      setPolicyDetailsList((prevList) => [...prevList, newPolicy]);
  
      // Ensure new policy has an empty upload list
      setUploads((prevUploads) => ({
        ...prevUploads,
        [newPolicy.id]: [], // This ensures a fresh empty drop zone
      }));
    }
  
    // Reset form fields
    setPolicyDetails({
      registrationNo: "",
      model: "",
      color: "",
      year: "",
      insurer: "",
      policyNumber: "",
      startDate: "",
      engineNumber: "",
      chasisNumber: "",
      vehiclePrice: "",
    });
  
    setEditingIndex(null);
    setShowModals(false);
  };
  

const handleDrop = (vehicleId, acceptedFiles) => {
    setUploads((prevUploads) => ({
      ...prevUploads,
      [vehicleId]: [
        ...(prevUploads[vehicleId] || []),
        ...acceptedFiles.map((file) => ({
          file,
          preview: URL.createObjectURL(file),
        })),
      ],
    }));
  };

  const handleCancel = () => {
    setExtendedCover(0); // Reset to 0
    setShowModali(false); // Close modal
  };
  

  const DropzoneComponent = ({ vehicle, uploads, handleDrop, handleDeleteImage }) => {
    const { getRootProps, getInputProps } = useDropzone({
      onDrop: (files) => handleDrop(vehicle.id, files),
      accept: "image/*",
      multiple: true,
    });
  
    return (
      <div className="mt-4 container">
        {/* Vehicle Name & Registration No */}
        <h5 className="text-md font-semibold mb-3 text-gray-700">
          {vehicle.model} - {vehicle.registrationNo}
        </h5>
  
        {/* Drop Zone */}
        <div {...getRootProps()} className="border border-dashed border-secondary p-4 rounded text-center cursor-pointer">
          <input {...getInputProps()} />
          <p className="text-muted">📂 Drag & drop images here, or click to select files</p>
        </div>
  
        {/* Uploaded Images Section */}
        <div className="mt-4">
          <div className="card mb-3 shadow-sm">
            <div className="card-body">
              <div className="row">
                {uploads[vehicle.id]?.map((image, index) => (
                  <div key={index} className="col-md-3 position-relative">
                    <img src={image.preview} alt="uploaded" className="img-fluid rounded" />
                    {/* Delete Button - Always Visible */}
                    <button
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1"
                      onClick={() => handleDeleteImage(vehicle.id, index)}
                    >
                      ✖
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  
  
  
  
  
  
  
  

  const handleDeleteImage = (vehicleId, imageIndex) => {
    setUploads((prevUploads) => ({
      ...prevUploads,
      [vehicleId]: prevUploads[vehicleId].filter((_, i) => i !== imageIndex),
    }));
  };

  const handleBuyPolicy = async () => {
    setLoading(true); // Start loading

    console.log("Uploads Before Sending:", uploads);

        // Get agent ID from localStorage
  const user = JSON.parse(localStorage.getItem('user'));
  const agentId = user?.id;
  const coverId = id;

  console.log("Current cover ID:", coverId);
    
    try {
        // Validate required fields
   
       
        if (!selectedCover) throw new Error("Cover selection is required.");
        if (!policyDetailsList || policyDetailsList.length === 0) throw new Error("No policy details available.");

        

        // Create FormData
        const formData = new FormData();
        
        // Append other fields
        formData.append("filledDetails", JSON.stringify(filledDetails));  
        formData.append("selectedCover", JSON.stringify(selectedCover));  
        formData.append("policyDetails", JSON.stringify(policyDetailsList));  
        formData.append("paymentMethod", paymentMethod);  
        formData.append("extendedCover", extendedCover);
        formData.append("extendedPricing", extendedPricing);
        formData.append("selectedChild", selectedChild);
        formData.append("agentId", agentId);
        formData.append("coverId", coverId);
   



    console.log("Sending data...");

    // Debugging FormData (since console.log(formData) doesn't work)
    for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
    }

        // Make the API request
        const response = await fetch(`${API_BASE_URL}/policy-purchases`, {
            method: "POST",
            body: formData, // No need to set Content-Type, it will be auto-set
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`HTTP error! Status: ${response.status} - ${errorBody}`);
        }

        const responseData = await response.json();

       setPolicyResponse(responseData);
       // setShowModalResponse(true);

        if (extendedCover && extendedPricing) {
          setShowExtendedPolicyModal(true);  // Show the extended policy feedback modal
      } else {
          setShowModalResponse(true);  // Show the default success modal
      }

        console.log("Success:", responseData);
      
    } catch (error) {
        console.error("Error purchasing policy:", error.message);
    } finally {
        setLoading(false); // Stop loading
    }
};


  const handleEditPolicy = (index) => {
    setPolicyDetails(policyDetailsList[index]); // Load selected policy
    setEditingIndex(index); // Track which policy is being edited
    setShowModals(true); // Open modal
  };
  
  

  return (
    <DashboardAgent>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="app-ecommerce">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-6 row-gap-4">
            <div className="d-flex flex-column justify-content-center">
              <h4 className="mb-1">Choose Policy</h4>
              <p className="mb-0">Simulate different types of insurance including Motor Insurance</p>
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
  ) : extendedCover && extendedCover !== "N/A" ? (
    "Send for Inquiries" // Change text if extendedCover is provided
  ) : (
    "Buy Policy" // Default text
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
    {allUsers
      .filter((user) =>
        `${user.firstname ?? ""} ${user.lastname ?? ""}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email ?? "").toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map((user) => {
        const isIndividual =
          user.user_type === "individual" ||
          (user.firstname && user.lastname);

        return (
          <li
            key={user.id}
            className="list-group-item list-group-item-action"
            onClick={() => {
  let selectedDetails;

  if (isIndividual) {
    const updatedForm = {
      ...formData,
      id: user.id,
      addressType: "home",
      firstName: user.firstname || "",
      lastName: user.lastname || "",
      email: user.email || "",
      phoneNumber: user.phone || "",
      country: user.country || "",
      address1: user.address || "",
      city: user.location || "",
      state: user.state || "",
      zipCode: "",
      useBillingAddress: false,
    };
    setFormData(updatedForm);
    selectedDetails = updatedForm;
  } else {
    const updatedCorporateForm = {
      ...corporateFormData,
      id: user.id,
      addressType: "office",
      companyName: user.company_name || "",
      contactPerson: `${user.firstname} ${user.lastname}`,
      country: user.country || "",
      address1: user.company_address || "",
      address2: "",
      city: user.location || "",
      state: user.state || "",
      zipCode: "",
      taxId: user.company_registration_number || "",
      vatNumber: "",
      phoneNumber: user.company_phone || "",
      website: user.company_website || "",
      useBillingAddress: false,
    };
    setCorporateFormData(updatedCorporateForm);
    selectedDetails = updatedCorporateForm;
  }

  setAddedUsers((prev) => [...prev, { ...formData, type: modalType }]);
  setFilledDetails(selectedDetails); // Store for final use

  setSearchTerm(""); // Clear search
}}

          >
            {isIndividual
              ? `${user.firstname} ${user.lastname}`
              : user.company_name}{" "}
            ({user.email})
          </li>
        );
      })}
  </ul>
)}
  </div>

 
</div>




<div className="card mb-6">
<div className="card-header d-flex justify-content-between align-items-center">
  <h5 className="card-title m-0">Policy Details</h5>
  <h6 className="m-0">
    <button
      className="btn btn-success"
      onClick={handleModalOpens} // Open the modal for a new policy
      style={{ fontSize: '20px', padding: '0.5rem 1rem' }}
    >
      <i className="ri-add-line"></i> {/* Add Icon */}
    </button>
  </h6>
</div>

<div className="card-body">
  {policyDetailsList.length > 0 ? (
    policyDetailsList.map((policy, index) => (
      <div key={index} className="bg-light p-2 rounded mb-2">
        <h5 className="text-dark mb-2">Policy #{index + 1}</h5>
        <div className="d-flex flex-wrap">
          <p className="me-3"><strong>Reg No:</strong> {policy.registrationNo}</p>
          <p className="me-3"><strong>Model:</strong> {policy.model}</p>
          <p className="me-3"><strong>Color:</strong> {policy.color}</p>
          <p className="me-3"><strong>Year:</strong> {policy.year}</p>
          <p className="me-3"><strong>Engine No:</strong> {policy.engineNumber}</p>
          <p className="me-3"><strong>Chassis No:</strong> {policy.chasisNumber}</p>
          {id == 3 && (
            <p className="me-3"><strong>Vehicle Price:</strong> ₦{parseFloat(policy.vehiclePrice).toLocaleString()}</p>
          )}
        </div>
        <button className="btn btn-warning mt-2" onClick={() => handleEditPolicy(index)}>
          <i className="ri-edit-line"></i> Edit
        </button>
      </div>
    ))
  ) : (
    <p>No policy details available. Click Add to enter details.</p>
  )}
</div>


</div>
</div>


            

            <div className="col-12 col-lg-4">
              {/* Pricing Section */}
              {/* Pricing Section 
              <div className="card mb-6">
                <div className="card-header">
                  <h5 className="card-title mb-0">Pricing</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-3">
                    <span>TPPD:</span>
                    <span>{formatCurrency(pricingDetails.price) || 'N/A'}</span>
                  </div>
                   {/*<div className="d-flex justify-content-between mb-3">
                    <span>Discounted Price:</span>
                    <span>${pricingDetails.discountedPrice || 'N/A'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Premium:</span>
                    <span>{formatCurrency(pricingDetails.premium) || 'N/A'}</span>
                  </div>
                  {selectedChild != 3 && selectedCover != ""  && (
            <>
                  <div className="d-flex justify-content-between mt-3">
            <span>Extend Cover:</span>
            <span>{extendedCover ? formatCurrency(extendedCover) : "N/A"}</span>
          </div>
          <button
            className="mt-3"
            variant="primary"
            onClick={() => setShowModali(true)}
          >
            Click to Extend Cover
          </button>
          </>
          )}
      
                </div>
              </div>

              <div className="card mb-6">
  <div className="card-header">
    <h5 className="card-title mb-0">Payment</h5>
  </div>
  <div className="card-body">
    {/* Payment Method Dropdown 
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

    {/* Total Cover Period Dropdown 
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

        {id == 3 && (
        <div className="container mt-4">
     
      
      <div className="mt-4">
       
 {/* Dropzones for each vehicle */}

{policyDetailsList.map((vehicle) => {
        return (
          <DropzoneComponent
            key={vehicle.id}
            vehicle={vehicle}
            uploads={uploads}
            handleDrop={handleDrop}
            handleDeleteImage={handleDeleteImage}
          />
        );
      })}

      </div>
    </div>
        )}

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
                            name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="johndoe@gmail.com"
                        
                          />
                          <label htmlFor="modalAddressTaxId">Email</label>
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
                  <h4 className="text-primary fw-bold">Information Sent for Review</h4>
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
  {policyResponse.policy.policy_details && (
    (() => {
      const policyDetails = JSON.parse(policyResponse.policy.policy_details);
      const vehicle = policyDetails[0]; // Get the first vehicle details

      return (
        <>
          <p><strong>Registration No:</strong> {vehicle?.registrationNo || "N/A"}</p>
          <p><strong>Model:</strong> {vehicle?.model || "N/A"}</p>
          <p><strong>Color:</strong> {vehicle?.color || "N/A"}</p>
          <p><strong>Year:</strong> {vehicle?.year || "N/A"}</p>
          <p><strong>Engine Number:</strong> {vehicle?.engineNumber || "N/A"}</p>
          <p><strong>Chassis Number:</strong> {vehicle?.chasisNumber || "N/A"}</p>
          {/* Show Vehicle Price only if selectedChild is 3 */}
          {id == 3 && vehicle?.vehiclePrice && (
            <p><strong>Vehicle Price:</strong> ₦{vehicle.vehiclePrice.toLocaleString()}</p>
          )}
        </>
      );
    })()
  )}
</div>


                <div className="text-center mt-4">
                <button
              className="btn btn-primary"
              onClick={() => {
                setShowModalResponse(false); // Close the modal
                router.push('/dashboard/agents/policies/managepolicy'); // Navigate using Next.js router
              }}
            >
              Close
            </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModalResponse && <div className="modal-backdrop fade show"></div>}

      {showExtendedPolicyModal && (
    <div key={showExtendedPolicyModal} className="modal fade show d-block" aria-modal="true">
        <div className="modal-dialog modal-lg modal-simple">
            <div className="modal-content shadow-lg p-4">
                <button
                    type="button"
                    className="btn-close position-absolute top-0 end-0 m-3"
                    onClick={() => setShowExtendedPolicyModal(false)}  // Close modal
                    aria-label="Close"
                ></button>
                <div className="modal-body text-center">
                    <h4 className="text-primary fw-bold">Extended Policy Request Submitted</h4>
                    <p className="text-muted">Your extended policy request has been submitted. A staff member will review it and get back to you.</p>
                </div>
            </div>
        </div>
    </div>
)}


      {/* Modal for Extended Cover (only if selectedChild !== 3) */}
      {showModali && id !== 3 && (
        <div className="modal fade show" style={{ display: "block" }} aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Extend Cover</h5>
                <button className="close" onClick={() => setShowModali(false)}>
                  &times;
                </button>
              </div>
              <div className="modal-body">
                <label>New Cover Amount</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter new amount"
                  value={extendedCover}
                  onChange={(e) => setExtendedCover(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleExtendCover}>
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop (closes modal when clicked outside) */}
      {showModal && id !== 3 && (
        <div className="modal-backdrop fade show" onClick={() => setShowModal(false)}></div>)}


      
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
                  <p className="policy-subtitle">Enter the motor policy details</p>
                </div>

                <form onSubmit={handleFormSubmits} className="row g-5">
                  <div className="col-12">
                    <label className="form-label" htmlFor="registrationNo">Registration No:</label>
                    <input
                      type="text"
                      id="registrationNo"
                      name="registrationNo"
                      className="form-control"
                      value={policyDetails.registrationNo}
                      onChange={handleInputChanges}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label" htmlFor="model">Car Model:</label>
                    <input
                      type="text"
                      id="model"
                      name="model"
                      className="form-control"
                      value={policyDetails.model}
                      onChange={handleInputChanges}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label" htmlFor="endDate">Engine Number</label>
                    <input
                      type="text"
                      id="engineNumber"
                      name="engineNumber"
                      className="form-control"
                      value={policyDetails.engineNumber}
                      onChange={handleInputChanges}
                      required
                    />
                  </div>


                  <div className="col-12">
                    <label className="form-label" htmlFor="endDate">Chasis Number</label>
                    <input
                      type="text"
                      id="chasisNumber"
                      name="chasisNumber"
                      className="form-control"
                      value={policyDetails.chasisNumber}
                      onChange={handleInputChanges}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label" htmlFor="color">Car Color:</label>
                    <select
                      id="color"
                      name="color"
                      className="form-control"
                      value={policyDetails.color}
                      onChange={handleInputChanges}
                      required
                    >
                      <option value="">Select Color</option>
                      <option value="Red">Red</option>
                      <option value="Blue">Blue</option>
                      <option value="Black">Black</option>
                      <option value="White">White</option>
                      <option value="Silver">Silver</option>
                      <option value="Gray">Gray</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label" htmlFor="year">Year:</label>
                    <select
                      id="year"
                      name="year"
                      className="form-control"
                      value={policyDetails.year}
                      onChange={handleInputChanges}
                      required
                    >
                      <option value="">Select Year</option>
                      {Array.from({ length: 20 }, (_, i) => 2023 - i).map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>

                

                  <div className="col-12">
                    <label className="form-label" htmlFor="startDate">Start Date:</label>
                    <input
                      type="date"
                      id="startDate"
                      name="startDate"
                      className="form-control"
                      value={policyDetails.startDate}
                      onChange={handleInputChanges}
                      required
                    />
                  </div>


                  {/* Conditional Vehicle Price Field */}
      
              <div className="col-12">
                <label className="form-label" htmlFor="vehiclePrice">Vehicle Price:</label>
                <input
                  type="number"
                  id="vehiclePrice"
                  name="vehiclePrice"
                  className="form-control"
                  value={policyDetails.vehiclePrice || ""}
                  onChange={handleInputChanges}
                  required
                />
              </div>
     


                 

                  <div className="col-12 mt-6 d-flex flex-wrap justify-content-center gap-4 row-gap-4">
                    <button type="submit" className="btn btn-primary">
                      Submit
                    </button>
                    <button
                      type="reset"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowModals(false)}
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

      </div>
      </DashboardAgent>
  );
};

export default ProductPage;
