import React, { useState, useEffect, useCallback } from "react";
import { API_BASE_URL} from "@utils/api";
import { ApiConstants } from '@utils/niidapi';
import { formatCurrency } from '@components/formatCurrency';
import { fetchData } from '@utils/api';
import { formatPolicyDate } from '@components/formatDate';
import { useRouter } from 'next/router';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

const PolicyPurchaseForm = ({ role = 'agent', initialProductId, onPolicyPurchase }) => {
  const [products, setProducts] = useState([]);
  const router = useRouter();
  const { id = initialProductId } = router.query;
  const [loading, setLoading] = useState(false);
  const [insuranceType, setInsuranceType] = useState([]);
  const [selectedInsurance, setSelectedInsurance] = useState('');
  const [childInsuranceTypes, setChildInsuranceTypes] = useState([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [grandChildInsuranceTypes, setGrandChildInsuranceTypes] = useState([]);
  const [selectedGrandChild, setSelectedGrandChild] = useState('');
  const [covers, setCovers] = useState([]);
  const [selectedCover, setSelectedCover] = useState(null);
  const [showSelectedCover, setShowSelectedCover] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [coverPeriod, setCoverPeriod] = useState('');
  const [extendedCover, setExtendedCover] = useState('');
  const [extendedPricing, setExtendedPricing] = useState('');
  const [showExtendedPolicyModal, setShowExtendedPolicyModal] = useState(false);
  const [selectedCoverType, setSelectedCoverType] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [showModalResponse, setShowModalResponse] = useState(false);
  const [policyResponse, setPolicyResponse] = useState(null);
  const [uploads, setUploads] = useState({});
  const [showModali, setShowModali] = useState(false);
  const [policyRenewalStatus, setPolicyRenewalStatus] = useState(null); // 'within3months', 'expired', 'tooEarly', 'new'
  const [pricingDetails, setPricingDetails] = useState({
    name: '',
    price: '',
    premium: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [showModals, setShowModals] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [addedUsers, setAddedUsers] = useState([]);
  const [policyDetailsList, setPolicyDetailsList] = useState([]);
  const [policyDetails, setPolicyDetails] = useState({
    registrationNo: '',
    model: '',
    color: '',
    year: '',
    insurer: '',
    policyNumber: '',
    startDate: '',
    expiryDate: '',
    issueDate: '',
    engineNumber: '',
    chasisNumber: '',
    vehiclePrice: '',
    vehicleType: '',
    vehicleMake: '',
    newRegistrationNumber: '',
    licenseStatus: '',
    uploadDate: '',
    uploadTime: '',
    coverType: '',
    ecowasbrownCardCertNo: '',
    insuredName: ''
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    addressType: 'home',
    firstName: '',
    lastName: '',
    email: '',
    country: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zipCode: '',
    phoneNumber: '',
    useBillingAddress: false,
  });
  const [corporateFormData, setCorporateFormData] = useState({
    id: '',
    addressType: 'office',
    companyName: '',
    contactPerson: '',
    country: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zipCode: '',
    taxId: '',
    vatNumber: '',
    phoneNumber: '',
    website: '',
    useBillingAddress: false,
  });
  const [filledDetails, setFilledDetails] = useState(null);

  // Dynamic module path for navigation
  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  // Function to check policy status based on expiry date
  const checkPolicyStatus = (data) => {
    try {
      // If no policy exists (LicenseStatus not "OK"), it's a new registration
      if (data.LicenseStatus !== "OK") {
        return 'new';
      }

      // Parse the expiry date string (format: "23 AUGUST 2025")
      const expiryDate = new Date(data.ExpiryDate);
      const currentDate = new Date();
      const threeMonthsFromNow = new Date();
      threeMonthsFromNow.setMonth(currentDate.getMonth() + 3);

      if (expiryDate < currentDate) {
        return 'expired'; // Can renew
      } else if (expiryDate <= threeMonthsFromNow) {
        return 'within3months'; // Can renew early
      } else {
        return 'tooEarly'; // Cannot renew yet (more than 3 months remaining)
      }
    } catch (error) {
      console.error('Error parsing policy data:', error);
      return 'new';
    }
  };

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/users`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        setAllUsers(data.all_users || []);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    fetchUsers();
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await fetchData('products');
        if (Array.isArray(data)) {
          setInsuranceType(data.filter((item) => item.parent_id === null));
          const selectedProduct = data.find((item) => item.id == id);
          if (selectedProduct) {
            setSelectedInsurance(selectedProduct.id);
            if (selectedProduct.children?.length) {
              const firstChild = selectedProduct.children[0];
              setChildInsuranceTypes(selectedProduct.children);
              setSelectedChild(firstChild.id || '');
              if (firstChild.children?.length) {
                const firstGrandChild = firstChild.children[0];
                setGrandChildInsuranceTypes(firstChild.children);
                setSelectedGrandChild(firstGrandChild.id || '');
                setCovers(firstGrandChild?.covers || []);
              } else {
                setGrandChildInsuranceTypes([]);
                setCovers(firstChild?.covers || []);
              }
            } else {
              setChildInsuranceTypes([]);
              setCovers(selectedProduct?.covers || []);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, [id]);


  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      Object.values(uploads).forEach(files => {
        files.forEach(file => {
          if (file.preview) {
            URL.revokeObjectURL(file.preview);
          }
        });
      });
    };
  }, [uploads]);

   // Handlers
   const handleParentChange = (e) => {
    const parentId = e.target.value;
    setSelectedInsurance(parentId);
    setSelectedChild('');
    setSelectedGrandChild('');
    setSelectedCover([]);
    setPricingDetails({ price: '', discountedPrice: '', premium: '' });
    setExtendedCover('N/A');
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
    setSelectedGrandChild('');
    setSelectedCover([]);
    setPricingDetails({ price: '', discountedPrice: '', premium: '' });
    setExtendedCover('N/A');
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
    setPricingDetails({ price: '', discountedPrice: '', premium: '' });
    setExtendedCover('N/A');
    setExtendedPricing(0.00);
    const selected = grandChildInsuranceTypes.find((item) => item.id == grandChildId);
    setCovers(selected?.covers || []);
  };

  const handleCoverSelection = (e) => {
    const coverId = e.target.value;
    const selected = covers.find((cover) => cover.id == coverId);
    setSelectedCover(selected);
    setShowSelectedCover(coverId);
    if (selected) {
      setSelectedCoverType(selected.cover_type);
      setPricingDetails((prev) => ({
        ...prev,
        name: selected.cover_type || 'Unknown Cover',
        price: selected.price || '0',
        premium: selected.premium || 'N/A',
      }));
    }
  };



  const handleInputChanges = (e) => {
    const { name, value } = e.target;
    setPolicyDetails((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (formData.addressType === 'home') {
      setFormData({ ...formData, [name]: value });
    } else {
      setCorporateFormData({ ...corporateFormData, [name]: value });
    }
  };

  const handleRadioChange = (e) => {
    const { value } = e.target;
    setFormData({ ...formData, addressType: value });
  };

  const handleModalOpen = () => setShowModal(true);
  const handleModalClose = () => setShowModal(false);
  const handleModalOpens = () => setShowModals(true);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setAddedUsers((prev) => [...prev, { ...formData, type: formData.addressType }]);
    setFilledDetails(formData.addressType === 'home' ? formData : corporateFormData);
    handleModalClose();
  };

  const handleFormSubmits = (e) => {
    e.preventDefault();
    if (!policyDetails.registrationNo || !policyDetails.model) {
      alert('Please fill in all required details.');
      return;
    }
    if (editingIndex !== null) {
      const updatedPolicies = [...policyDetailsList];
      updatedPolicies[editingIndex] = policyDetails;
      setPolicyDetailsList(updatedPolicies);
    } else {
      const newPolicy = { ...policyDetails, id: Date.now() };
      setPolicyDetailsList((prevList) => [...prevList, newPolicy]);
      setUploads((prevUploads) => ({
        ...prevUploads,
        [newPolicy.id]: [],
      }));
    }
    setPolicyDetails({
      registrationNo: '',
      model: '',
      color: '',
      year: '',
      insurer: '',
      policyNumber: '',
      startDate: '',
      expiryDate: '',
      issueDate: '',
      engineNumber: '',
      chasisNumber: '',
      vehiclePrice: '',
      vehicleType: '',
      vehicleMake: '',
      newRegistrationNumber: '',
      licenseStatus: '',
      uploadDate: '',
      uploadTime: '',
      coverType: '',
      ecowasbrownCardCertNo: '',
      insuredName: ''
    });
    setEditingIndex(null);
    setShowModals(false);
  };

  const handleValidateRegNo = async () => {
    if (!policyDetails.registrationNo) {
      alert('Please enter a registration number.');
      return;
    }

    try {
      setLoading(true);
      const url = `${ApiConstants.niidBaseUrl}Verification?sv=${policyDetails.registrationNo}&st=Registration%20number&un=${ApiConstants.niidUsername}&pw=${ApiConstants.niidPassword}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('API request failed');
      }
      const xmlText = await response.text();
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, "text/xml");
      const jsonString = xmlDoc.getElementsByTagName("string")[0].textContent;
      const data = JSON.parse(jsonString);

      // Check policy status
      const policyStatus = checkPolicyStatus(data);
      setPolicyRenewalStatus(policyStatus);
      
      if (policyStatus === 'tooEarly') {
        alert('Policy renewal is not yet allowed. You can only renew within 3 months of policy expiry.');
        return;
      }

      if (data.LicenseStatus === "OK") {
        // Existing policy found - populate all fields
        setPolicyDetails(prev => ({
          ...prev,
          model: data.VehicleModel || '',
          color: data.Color || '',
          chasisNumber: data.ChassisNumber || '',
          policyNumber: data.PolicyNumber || '',
          startDate: data.IssueDate || '',
          expiryDate: data.ExpiryDate || '',
          issueDate: data.IssueDate || '',
          vehicleType: data.VehicleType || '',
          vehicleMake: data.VehicleMake || '',
          newRegistrationNumber: data.NewRegistrationNumber || data.RegistrationNumber || '',
          licenseStatus: data.LicenseStatus || '',
          uploadDate: data.UploadDate || '',
          uploadTime: data.UploadTime || '',
          coverType: data.CoverType || '',
          ecowasbrownCardCertNo: data.ECOWASBrownCardCertNo || '',
          insuredName: data.InsuredName || ''
        }));
        
        if (policyStatus === 'expired') {
          alert('Policy has expired. Renewal is allowed.');
        } else if (policyStatus === 'within3months') {
          alert('Policy is within 3 months of expiry. Early renewal is allowed.');
        }
      } else {
        // No existing policy found - new registration
        alert('No existing policy found for this registration number. New policy purchase is allowed.');
        // Clear fields for new policy entry
        setPolicyDetails(prev => ({
          ...prev,
          model: '',
          color: '',
          chasisNumber: '',
          policyNumber: '',
          startDate: '',
          expiryDate: '',
          issueDate: '',
          vehicleType: '',
          vehicleMake: '',
          newRegistrationNumber: prev.registrationNo,
          licenseStatus: 'NEW',
          uploadDate: '',
          uploadTime: '',
          coverType: '',
          ecowasbrownCardCertNo: '',
          insuredName: ''
        }));
      }
    } catch (error) {
      console.error('Error validating registration:', error);
      alert('Failed to validate registration. This may be a new registration number.');
      // Treat as new registration if API fails
      setPolicyRenewalStatus('new');
      setPolicyDetails(prev => ({
        ...prev,
        newRegistrationNumber: prev.registrationNo,
        licenseStatus: 'NEW'
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = useCallback((vehicleId, acceptedFiles) => {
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
  }, []);

  const handleDeleteImage = useCallback((vehicleId, imageIndex) => {
    setUploads((prevUploads) => {
      const updatedUploads = { ...prevUploads };
      if (updatedUploads[vehicleId] && updatedUploads[vehicleId][imageIndex]?.preview) {
        URL.revokeObjectURL(updatedUploads[vehicleId][imageIndex].preview);
      }
      updatedUploads[vehicleId] = updatedUploads[vehicleId].filter((_, i) => i !== imageIndex);
      return updatedUploads;
    });
  }, []);

  const handleExtendCover = () => {
    const newAmount = parseFloat(extendedCover);
    if (isNaN(newAmount) || newAmount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }
    if (!selectedCover || newAmount < parseFloat(pricingDetails.price)) {
      alert(`The new cover amount must be at least ${formatCurrency(pricingDetails.price)} before deductions.`);
      setExtendedCover(0.00);
      setExtendedPricing(0.00);
      return;
    }
    const deductedAmount = newAmount * 0.005;
    setExtendedCover(newAmount.toFixed(2));
    setPricingDetails((prev) => ({
      ...prev,
      premium: deductedAmount || 'N/A',
    }));
    setExtendedPricing(deductedAmount);
    setShowModali(false);
  };

  const handleCancel = () => {
    setExtendedCover(0);
    setShowModali(false);
  };


  
  // Paystack Integration
  const initializePaystackPayment = async ({
    filledDetails,
    policyDetailsList,
    selectedCover,
    paymentMethod,
    extendedCover,
    extendedPricing,
    coverPeriod,
    selectedChild,
    id,
    modulePath,
    pricingDetails,
    policyRenewalStatus
  }) => {
    if (!filledDetails?.email) {
      alert('Customer email is required for payment.');
      return;
    }
    if (!paymentMethod || paymentMethod !== 'Online') {
      alert('Please select Online payment method.');
      return;
    }
    if (!coverPeriod) {
      alert('Cover period is required.');
      return;
    }
    if (!selectedCover) {
      alert('Cover selection is required.');
      return;
    }
    if (!policyDetailsList || !Array.isArray(policyDetailsList) || policyDetailsList.length === 0) {
      console.error('Invalid policyDetailsList:', policyDetailsList);
      alert('No policy details available.');
      return;
    }
  
    try {
      setLoading(true);
      const amount = parseFloat(extendedPricing || pricingDetails.premium) * 100;
      const metadata = {
        custom_fields: [
          { display_name: 'Policy Details', variable_name: 'policyDetails', value: JSON.stringify(policyDetailsList) },
          { display_name: 'Selected Cover', variable_name: 'selectedCover', value: JSON.stringify(selectedCover) },
          { display_name: 'Payment Method', variable_name: 'paymentMethod', value: paymentMethod || '' },
          { display_name: 'Extended Cover', variable_name: 'extendedCover', value: extendedCover || '' },
          { display_name: 'Extended Pricing', variable_name: 'extendedPricing', value: extendedPricing || '' },
          { display_name: 'Cover Period', variable_name: 'coverPeriod', value: coverPeriod || '' },
          { display_name: 'Selected Child', variable_name: 'selectedChild', value: selectedChild || '' },
          { display_name: 'Agent ID', variable_name: 'agentId', value: JSON.parse(localStorage.getItem('user'))?.id || '' },
          { display_name: 'Cover ID', variable_name: 'coverId', value: id || '' },
          { display_name: 'Renewal Status', variable_name: 'renewalStatus', value: policyRenewalStatus || '' }
        ]
      };
      console.log('Metadata sent to Paystack:', metadata);
  
      const response = await axios.post('/api/paystack/initialize', {
        email: filledDetails.email,
        amount,
        callback_url: `${window.location.origin}${modulePath}/callback`,
        metadata
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}` // Include if required by your proxy endpoint
        }
      });
  
      if (response.data.success) {
        window.location.href = response.data.data.authorization_url;
      } else {
        throw new Error('Failed to initialize payment');
      }
    } catch (error) {
      console.error('Error initializing Paystack:', error.response?.data || error.message);
      alert('Failed to initialize payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };



  
  const handleBuyPolicy = async () => {
    console.log('handleBuyPolicy called with:', { paymentMethod, policyRenewalStatus });
  
    if (policyRenewalStatus === 'tooEarly') {
      alert('Cannot purchase policy: Policy renewal is not yet allowed. You can only renew within 3 months of policy expiry.');
      return;
    }
  
    if (paymentMethod === 'Online') {
      await initializePaystackPayment({
        filledDetails,
        policyDetailsList,
        selectedCover,
        paymentMethod,
        extendedCover,
        extendedPricing,
        coverPeriod,
        selectedChild,
        id,
        modulePath,
        pricingDetails,
        policyRenewalStatus,
      });
      return;
    }
  
    setLoading(true);
    const user = JSON.parse(localStorage.getItem('user'));
    const agentId = user?.id;
    const coverId = id;
    try {
      const formData = new FormData();
      formData.append('filledDetails', JSON.stringify(filledDetails));
      formData.append('selectedCover', JSON.stringify(selectedCover));
      formData.append('policyDetails', JSON.stringify(policyDetailsList));
      formData.append('paymentMethod', paymentMethod);
      formData.append('extendedCover', extendedCover);
      formData.append('extendedPricing', extendedPricing);
      formData.append('coverPeriod', coverPeriod);
      formData.append('selectedChild', selectedChild);
      formData.append('agentId', agentId);
      formData.append('coverId', coverId);
      formData.append('renewalStatus', policyRenewalStatus || 'new');
  
      Object.entries(uploads).forEach(([vehicleId, files]) => {
        files.forEach((fileObj, index) => {
          formData.append(`vehicle_${vehicleId}_image_${index}`, fileObj.file);
        });
      });
  
      console.log('Sending to /policy-purchases:', formData);
  
      const response = await fetch(`${API_BASE_URL}/policy-purchases`, {
        method: 'POST',
        body: formData,
      });
  
      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`HTTP error! Status: ${response.status} - ${errorBody}`);
      }
  
      const responseData = await response.json();
      setPolicyResponse(responseData);
      if (extendedCover && extendedCover !== 'N/A') {
        setShowExtendedPolicyModal(true);
      } else {
        setShowModalResponse(true);
      }
      if (onPolicyPurchase) {
        onPolicyPurchase(responseData);
      }
    } catch (error) {
      console.error('Error purchasing policy:', error.message);
      alert('Error purchasing policy. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const handleEditPolicy = (index) => {
    setPolicyDetails(policyDetailsList[index]);
    setEditingIndex(index);
    setShowModals(true);
  };

  const DropzoneComponent = ({ vehicle, uploads, handleDrop, handleDeleteImage }) => {
    const { getRootProps, getInputProps } = useDropzone({
      onDrop: (files) => handleDrop(vehicle.id, files),
      accept: 'image/*',
      multiple: true,
    });

    return (
      <div className="mt-4 container">
        <h5 className="text-md font-semibold mb-3 text-gray-700">
          {vehicle.model} - {vehicle.registrationNo}
        </h5>
        <div {...getRootProps()} className="border border-dashed border-secondary p-4 rounded text-center cursor-pointer">
          <input {...getInputProps()} />
          <p className="text-muted">📂 Drag & drop images here, or click to select files</p>
        </div>
        <div className="mt-4">
          <div className="card mb-3 shadow-sm">
            <div className="card-body">
              <div className="row">
                {uploads[vehicle.id]?.map((image, index) => (
                  <div key={index} className="col-md-3 position-relative mb-3">
                    <img src={image.preview} alt="uploaded" className="img-fluid rounded" style={{ height: '100px', objectFit: 'cover' }} />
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

  return (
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
              disabled={loading || policyRenewalStatus === 'tooEarly'}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...
                </>
              ) : policyRenewalStatus === 'tooEarly' ? (
                'Renewal Not Yet Available'
              ) : policyRenewalStatus === 'within3months' ? (
                'Renew Policy (Early)'
              ) : policyRenewalStatus === 'expired' ? (
                'Renew Expired Policy'
              ) : policyRenewalStatus === 'new' ? (
                'Buy New Policy'
              ) : extendedCover && extendedCover !== 'N/A' ? (
                'Send for Inquiries'
              ) : (
                'Buy Policy'
              )}
            </button>
          </div>
        </div>

        {policyRenewalStatus === 'within3months' && (
          <div className="alert alert-warning" role="alert">
            <i className="ri-alert-line"></i>
            <strong>Early Renewal:</strong> This policy is within 3 months of expiry. Early renewal is allowed.
          </div>
        )}

        {policyRenewalStatus === 'expired' && (
          <div className="alert alert-info" role="alert">
            <i className="ri-information-line"></i>
            <strong>Policy Renewal:</strong> This policy has expired and can be renewed.
          </div>
        )}

        {policyRenewalStatus === 'tooEarly' && (
          <div className="alert alert-danger" role="alert">
            <i className="ri-error-warning-line"></i>
            <strong>Renewal Not Available:</strong> Policy renewal is not yet allowed. You can only renew within 3 months of policy expiry.
          </div>
        )}

        {policyRenewalStatus === 'new' && (
          <div className="alert alert-success" role="alert">
            <i className="ri-check-line"></i>
            <strong>New Policy:</strong> No existing policy found. New policy purchase is available.
          </div>
        )}

        <div className="row">
          <div className="col-12 col-lg-8">
            <div className="card mb-6">
              <div className="card-header">
                <h5 className="card-title mb-0">Choose Policy</h5>
              </div>
              <div className="card-body">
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



            <div className="card mb-6">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title m-0">Customer Details</h5>
                <h6 className="m-0">
                  <button
                    className="btn btn-success"
                    onClick={handleModalOpen}
                    style={{ fontSize: '20px', padding: '0.5rem 1rem' }}
                  >
                    <i className="ri-add-line"></i>
                  </button>
                </h6>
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
                      .filter(
                        (user) =>
                          `${user.firstname ?? ''} ${user.lastname ?? ''}`
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                          (user.email ?? '').toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      .map((user) => {
                        const isIndividual = user.user_type === 'individual' || (user.firstname && user.lastname);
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
                                  addressType: 'home',
                                  firstName: user.firstname || '',
                                  lastName: user.lastname || '',
                                  email: user.email || '',
                                  phoneNumber: user.phone || '',
                                  country: user.country || '',
                                  address1: user.address || '',
                                  city: user.location || '',
                                  state: user.state || '',
                                  zipCode: '',
                                  useBillingAddress: false,
                                };
                                setFormData(updatedForm);
                                selectedDetails = updatedForm;
                              } else {
                                const updatedCorporateForm = {
                                  ...corporateFormData,
                                  id: user.id,
                                  addressType: 'office',
                                  companyName: user.company_name || '',
                                  contactPerson: `${user.firstname} ${user.lastname}`,
                                  country: user.country || '',
                                  address1: user.company_address || '',
                                  address2: '',
                                  city: user.location || '',
                                  state: user.state || '',
                                  zipCode: '',
                                  taxId: user.company_registration_number || '',
                                  vatNumber: '',
                                  phoneNumber: user.company_phone || '',
                                  website: user.company_website || '',
                                  useBillingAddress: false,
                                };
                                setCorporateFormData(updatedCorporateForm);
                                selectedDetails = updatedCorporateForm;
                              }
                              setFilledDetails(selectedDetails);
                              setSearchTerm('');
                            }}
                          >
                            {isIndividual ? `${user.firstname} ${user.lastname}` : user.company_name} ({user.email})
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
                    onClick={handleModalOpens}
                    style={{ fontSize: '20px', padding: '0.5rem 1rem' }}
                  >
                    <i className="ri-add-line"></i>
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
                        {policy.insuredName && <p className="me-3"><strong>Insured Name:</strong> {policy.insuredName}</p>}
                        {policy.vehicleType && <p className="me-3"><strong>Vehicle Type:</strong> {policy.vehicleType}</p>}
                        {policy.vehicleMake && <p className="me-3"><strong>Vehicle Make:</strong> {policy.vehicleMake}</p>}
                        {policy.policyNumber && <p className="me-3"><strong>Policy No:</strong> {policy.policyNumber}</p>}
                        {policy.expiryDate && <p className="me-3"><strong>Expiry Date:</strong> {policy.expiryDate}</p>}
                        {selectedChild == 3 && (
                          <p className="me-3"><strong>Vehicle Price:</strong> {formatCurrency(policy.vehiclePrice)}</p>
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
            <div className="card mb-6">
              <div className="card-header">
                <h5 className="card-title mb-0">Pricing</h5>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-3">
                  <span>TPPD:</span>
                  <span>{formatCurrency(pricingDetails.price) || 'N/A'}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Premium:</span>
                  <span>{formatCurrency(pricingDetails.premium) || 'N/A'}</span>
                </div>
                {selectedChild != 3 && selectedCover && (
                  <>
                    <div className="d-flex justify-content-between mt-3">
                      <span>Extend Cover:</span>
                      <span>{extendedCover ? formatCurrency(extendedCover) : 'N/A'}</span>
                    </div>
                    <button className="btn btn-primary mt-3" onClick={() => setShowModali(true)}>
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
                <div className="d-flex justify-content-between mb-3">
                  <span>Method of Payment</span>
                  <div style={{ width: '150px' }}>
                    <select
                      className="form-select"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="">Select</option>
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span>Total Cover Period</span>
                  <div style={{ width: '150px' }}>
                    <select
                      className="form-select"
                      value={coverPeriod}
                      onChange={(e) => setCoverPeriod(e.target.value)}
                    >
                      <option value="">Select</option>
                      {[...Array(10)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1} Year{i + 1 > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {filledDetails && (
              <div className="card mb-6">
                <div className="card-header">
                  <h5 className="card-title mb-0">User Details</h5>
                </div>
                <div className="card-body">
                  <p><strong>Customer Type:</strong> {filledDetails.addressType === 'home' ? 'Individual' : 'Corporate'}</p>
                  {filledDetails.addressType === 'home' ? (
                    <>
                      <p><strong>First Name:</strong> {filledDetails.firstName}</p>
                      <p><strong>Last Name:</strong> {filledDetails.lastName}</p>
                      <p><strong>Email:</strong> {filledDetails.email}</p>
                      <p><strong>Phone:</strong> {filledDetails.phoneNumber}</p>
                      <p><strong>Country:</strong> {filledDetails.country}</p>
                      <p><strong>Address Line 1:</strong> {filledDetails.address1}</p>
                      <p><strong>Address Line 2:</strong> {filledDetails.address2}</p>
                      <p><strong>City:</strong> {filledDetails.city}</p>
                      <p><strong>State:</strong> {filledDetails.state}</p>
                      <p><strong>Zip Code:</strong> {filledDetails.zipCode}</p>
                      <p><strong>Use Billing Address:</strong> {filledDetails.useBillingAddress ? 'Yes' : 'No'}</p>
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
                      <p><strong>Use Billing Address:</strong> {filledDetails.useBillingAddress ? 'Yes' : 'No'}</p>
                    </>
                  )}
                  <button className="btn btn-warning mt-3" onClick={handleModalOpen}>
                    Edit Details
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {selectedChild == 3 && (
          <div className="container mt-4">
            <div className="mt-4">
              {policyDetailsList.map((vehicle) => (
                <DropzoneComponent
                  key={vehicle.id}
                  vehicle={vehicle}
                  uploads={uploads}
                  handleDrop={handleDrop}
                  handleDeleteImage={handleDeleteImage}
                />
              ))}
            </div>
          </div>
        )}

        {showModal && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} aria-modal="true">
            <div className="modal-dialog modal-lg modal-simple modal-add-new-address">
              <div className="modal-content">
                <div className="modal-header">
                  <button type="button" className="btn-close" onClick={handleModalClose} aria-label="Close"></button>
                </div>
                <div className="modal-body p-3">
                  <div className="text-center mb-4">
                    <h4 className="address-title mb-2">Add Customer</h4>
                    <p className="address-subtitle">Fill form appropriately to add Customer</p>
                  </div>
                  <form onSubmit={handleFormSubmit} className="row g-3">
                    <div className="col-12">
                      <div className="row g-3">
                        <div className="col-md mb-md-0">
                          <div className={`custom-option custom-option-basic ${formData.addressType === 'home' ? 'active' : ''}`}>
                            <label className="custom-option-content" htmlFor="customRadioHome">
                              <input
                                name="customRadioTemp"
                                className="form"
                                type="radio"
                                value="home"
                                id="customRadioHome"
                                checked={formData.addressType === 'home'}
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
                        <div className="col-md mb-md-0">
                          <div className={`custom-option custom-option-basic ${formData.addressType === 'office' ? 'active' : ''}`}>
                            <label className="custom-option-content" htmlFor="customRadioOffice">
                              <input
                                name="customRadioTemp"
                                className="form"
                                type="radio"
                                value="office"
                                id="customRadioOffice"
                                checked={formData.addressType === 'office'}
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
                    {formData.addressType === 'office' ? (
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
                        <div className="col-12 mt-4">
                          <div className="form-check form-switch">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id="billingAddress"
                              checked={corporateFormData.useBillingAddress}
                              onChange={(e) =>
                                setCorporateFormData({ ...corporateFormData, useBillingAddress: e.target.checked })
                              }
                            />
                            <label htmlFor="billingAddress">Use as a billing address?</label>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="col-12 col-md-6">
                          <div className="form-floating form-floating-outline">
                            <input
                              type="text"
                              id="modalAddressFirstName"
                              name="firstName"
                              className="form-control"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              placeholder="John"
                            />
                            <label htmlFor="modalAddressFirstName">First Name</label>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-floating form-floating-outline">
                            <input
                              type="text"
                              id="modalAddressLastName"
                              name="lastName"
                              className="form-control"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              placeholder="Doe"
                            />
                            <label htmlFor="modalAddressLastName">Last Name</label>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-floating form-floating-outline">
                            <input
                              type="text"
                              id="modalAddressEmail"
                              name="email"
                              className="form-control"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="johndoe@gmail.com"
                            />
                            <label htmlFor="modalAddressEmail">Email</label>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-floating form-floating-outline">
                            <input
                              type="text"
                              id="modalAddressPhoneNumber"
                              name="phoneNumber"
                              className="form-control"
                              value={formData.phoneNumber}
                              onChange={handleInputChange}
                              placeholder="23480000000"
                            />
                            <label htmlFor="modalAddressPhoneNumber">Phone Number</label>
                          </div>
                        </div>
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
                        <div className="col-12 mt-4">
                          <div className="form-check form-switch">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id="billingAddress"
                              checked={formData.useBillingAddress}
                              onChange={(e) => setFormData({ ...formData, useBillingAddress: e.target.checked })}
                            />
                            <label htmlFor="billingAddress">Use as a billing address?</label>
                          </div>
                        </div>
                      </>
                    )}
                    <div className="col-12 mt-4 d-flex flex-wrap justify-content-center gap-3">
                      <button type="submit" className="btn btn-primary">
                        Submit
                      </button>
                      <button type="reset" className="btn btn-outline-secondary" onClick={handleModalClose}>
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
          <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} aria-modal="true">
            <div className="modal-dialog modal-lg modal-simple">
              <div className="modal-content shadow-lg p-4">
                <button
                  type="button"
                  className="btn-close position-absolute top-0 end-0 m-3"
                  onClick={() => setShowModalResponse(false)}
                  aria-label="Close"
                ></button>
                <div className="modal-body text-center">
                  <h4 className="text-primary fw-bold">Policy Purchased Successfully</h4>
                  <p className="text-muted">Here are the details of your new policy:</p>
                </div>
                <div className="bg-light p-3 rounded mt-3">
                  <h5 className="text-dark">Policy Information</h5>
                  <p><strong>Policy No:</strong> {policyResponse.policy.policy_no}</p>
                  <p><strong>NAICOM No:</strong> {policyResponse.policy.naicom_no || 'N/A'}</p>
                  <p><strong>Start Date:</strong> {formatPolicyDate(policyResponse.policy.start_date)}</p>
                  <p><strong>End Date:</strong> {formatPolicyDate(policyResponse.policy.end_date)}</p>
                </div>
                <div className="bg-light p-3 rounded mt-3">
                  <h5 className="text-dark">Vehicle Details</h5>
                  {policyResponse.policy.policy_details && (
                    (() => {
                      const policyDetails = JSON.parse(policyResponse.policy.policy_details);
                      const vehicle = policyDetails[0];
                      return (
                        <>
                          <p><strong>Registration No:</strong> {vehicle?.registrationNo || 'N/A'}</p>
                          <p><strong>Model:</strong> {vehicle?.model || 'N/A'}</p>
                          <p><strong>Color:</strong> {vehicle?.color || 'N/A'}</p>
                          <p><strong>Year:</strong> {vehicle?.year || 'N/A'}</p>
                          <p><strong>Engine No:</strong> {vehicle?.engineNumber || 'N/A'}</p>
                          <p><strong>Chassis No:</strong> {vehicle?.chasisNumber || 'N/A'}</p>
                          {vehicle?.insuredName && <p><strong>Insured Name:</strong> {vehicle.insuredName}</p>}
                          {vehicle?.vehicleType && <p><strong>Vehicle Type:</strong> {vehicle.vehicleType}</p>}
                          {vehicle?.vehicleMake && <p><strong>Vehicle Make:</strong> {vehicle.vehicleMake}</p>}
                          {vehicle?.policyNumber && <p><strong>Previous Policy No:</strong> {vehicle.policyNumber}</p>}
                          {selectedChild == 3 && vehicle?.vehiclePrice && (
                            <p><strong>Vehicle Price:</strong> {formatCurrency(vehicle.vehiclePrice)}</p>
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
                      setShowModalResponse(false);
                      router.push(`${modulePath}/policies/managepolicy`);
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showExtendedPolicyModal && (
          <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} aria-modal="true">
            <div className="modal-dialog modal-lg modal-simple">
              <div className="modal-content shadow-lg p-4">
                <button
                  type="button"
                  className="btn-close position-absolute top-0 end-0 m-3"
                  onClick={() => setShowExtendedPolicyModal(false)}
                  aria-label="Close"
                ></button>
                <div className="modal-body text-center">
                  <h4 className="text-primary fw-bold">Extended Policy Request Submitted</h4>
                  <p className="text-muted">Your extended policy request has been submitted. A staff member will review it and get back to you.</p>
                </div>
                <div className="text-center mt-4">
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowExtendedPolicyModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showModali && selectedChild !== 3 && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Extend Cover</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModali(false)}></button>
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

        {showModals && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} aria-modal="true">
            <div className="modal-dialog modal-lg modal-simple modal-add-new-policy">
              <div className="modal-content">
                <div className="modal-header">
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModals(false)}
                    aria-label="Close"
                  ></button>
                </div>
                <div className="modal-body p-3">
                  <div className="text-center mb-4">
                    <h4 className="policy-title mb-2">Add New Policy</h4>
                    <p className="policy-subtitle">Enter the motor policy details</p>
                  </div>
                  <form onSubmit={handleFormSubmits} className="row g-3">
                    <div className="col-12 d-flex align-items-end">
                      <div className="form-floating form-floating-outline flex-grow-1 me-2">
                        <input
                          type="text"
                          id="registrationNo"
                          name="registrationNo"
                          className="form-control"
                          value={policyDetails.registrationNo}
                          onChange={handleInputChanges}
                          placeholder="Enter Registration No"
                          required
                        />
                        <label htmlFor="registrationNo">Registration No</label>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleValidateRegNo}
                        disabled={loading}
                      >
                        {loading ? (
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        ) : (
                          'Validate'
                        )}
                      </button>
                    </div>
                    
                    {policyDetails.insuredName && (
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="insuredName"
                            name="insuredName"
                            className="form-control"
                            value={policyDetails.insuredName}
                            onChange={handleInputChanges}
                            readOnly
                          />
                          <label htmlFor="insuredName">Insured Name</label>
                        </div>
                      </div>
                    )}
                    
                    <div className="col-12">
                      <div className="form-floating form-floating-outline">
                        <input
                          type="text"
                          id="model"
                          name="model"
                          className="form-control"
                          value={policyDetails.model}
                          onChange={handleInputChanges}
                          required
                        />
                        <label htmlFor="model">Car Model</label>
                      </div>
                    </div>
                    
                    {policyDetails.vehicleType && (
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="vehicleType"
                            name="vehicleType"
                            className="form-control"
                            value={policyDetails.vehicleType}
                            onChange={handleInputChanges}
                            readOnly
                          />
                          <label htmlFor="vehicleType">Vehicle Type</label>
                        </div>
                      </div>
                    )}
                    
                    {policyDetails.vehicleMake && (
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="vehicleMake"
                            name="vehicleMake"
                            className="form-control"
                            value={policyDetails.vehicleMake}
                            onChange={handleInputChanges}
                            readOnly
                          />
                          <label htmlFor="vehicleMake">Vehicle Make</label>
                        </div>
                      </div>
                    )}
                    
                   
                    <div className="col-12">
                      <div className="form-floating form-floating-outline">
                        <input
                          type="text"
                          id="chasisNumber"
                          name="chasisNumber"
                          className="form-control"
                          value={policyDetails.chasisNumber}
                          onChange={handleInputChanges}
                          required
                        />
                        <label htmlFor="chasisNumber">Chassis Number</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-floating form-floating-outline">
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="color"
                            name="color"
                            className="form-control"
                            value={policyDetails.color}
                            onChange={handleInputChanges}
                            readOnly
                          />
                          <label htmlFor="policyNumber">Car Color</label>
                        </div>
                      </div>
                       
                   
                      </div>
                    </div>
                    
                    
                    {policyDetails.policyNumber && (
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="policyNumber"
                            name="policyNumber"
                            className="form-control"
                            value={policyDetails.policyNumber}
                            onChange={handleInputChanges}
                            readOnly
                          />
                          <label htmlFor="policyNumber">Previous Policy Number</label>
                        </div>
                      </div>
                    )}
                    
                    {policyDetails.expiryDate && (
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="text"
                            id="expiryDate"
                            name="expiryDate"
                            className="form-control"
                            value={policyDetails.expiryDate}
                            onChange={handleInputChanges}
                            readOnly
                          />
                          <label htmlFor="expiryDate">Policy Expiry Date</label>
                        </div>
                      </div>
                    )}
                    
                    <div className="col-12">
                      <div className="form-floating form-floating-outline">
                        <input
                          type="date"
                          id="startDate"
                          name="startDate"
                          className="form-control"
                          value={policyDetails.startDate}
                          onChange={handleInputChanges}
                          required
                        />
                        <label htmlFor="startDate">New Policy Start Date</label>
                      </div>
                    </div>
                    
                    {selectedChild == 3 && (
                      <div className="col-12">
                        <div className="form-floating form-floating-outline">
                          <input
                            type="number"
                            id="vehiclePrice"
                            name="vehiclePrice"
                            className="form-control"
                            value={policyDetails.vehiclePrice || ''}
                            onChange={handleInputChanges}
                            required
                          />
                          <label htmlFor="vehiclePrice">Vehicle Price</label>
                        </div>
                      </div>
                    )}
                    
                    <div className="col-12 mt-4 d-flex flex-wrap justify-content-center gap-3">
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
    </div>
  );
};

export default PolicyPurchaseForm;