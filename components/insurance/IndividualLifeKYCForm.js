import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://yourdomain.com/api';

const frequencies = [
  { value: 'single', label: 'Single' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'half-yearly', label: 'Half-Yearly' },
  { value: 'annually', label: 'Annually' },
];

const terms = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} Year${i + 1 > 1 ? 's' : ''}`,
}));

const salaryProtectionTerms = Array.from({ length: 9 }, (_, i) => ({
  value: i + 2,
  label: `${i + 2} Year${i + 2 > 1 ? 's' : ''}`,
}));

const flexibleTerms = [6, 9, 12, 15, 18, 21, 24].map(term => ({
  value: term,
  label: `${term} Year${term > 1 ? 's' : ''}`,
}));

const cappyTerms = Array.from({ length: 5 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} Year${i + 1 > 1 ? 's' : ''}`,
}));

const flexibleVariants = [
  { value: '25_25_50', label: '25% + 25% + 50% (Standard)' },
  { value: '25_25_75', label: '25% + 25% + 75% (Enhanced)' },
  { value: '25_25_100', label: '25% + 25% + 100% (Maximum)' },
];

const calculationTypes = [
  { value: 'sum_assured', label: 'Calculate from Sum Assured' },
  { value: 'premium', label: 'Calculate from Premium' },
];

const identificationTypes = [
  { value: 'international_passport', label: 'International Passport' },
  { value: 'drivers_license', label: "Driver's License" },
  { value: 'voters_card', label: "Voter's Card" },
  { value: 'national_id', label: 'National ID Card' },
];

// Function to format product name for display only
const formatProductName = (productName) => {
  if (productName === 'FLEXIBLE ENDOWMENT') {
    return 'Flexible Endowment Plans';
  }
  return productName;
};

const IndividualLifeKYCForm = ({ onSubmit, initialData = {} }) => {
  const router = useRouter();
  const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(part => part !== '') : [];
  const modulePath = pathParts[0] === 'dashboard' && pathParts.length > 1 ? `/${pathParts[0]}/${pathParts[1]}` : (pathParts[0] === 'dashboard' ? `/${pathParts[0]}` : '');

  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    gender: '',
    marital_status: '',
    nationality: 'Nigerian',
    state_of_origin: '',
    lga: '',
    bvn: '',
    nin: '',
    drivers_license: '',
    voters_card: '',
    address: '',
    city: '',
    state: '',
    country: 'Nigeria',
    postal_code: '',
    product_id: '',
    product_name: '',
    start_date: '',
    means_of_identification: '',
    id_number: '',
    issue_date: '',
    expiry_date: '',
    age: '',
    policyholder_age: '',
    frequency: '',
    sum_assured: '',
    term: '',
    premium: '',
    premium_payable: '',
    payment_amount: '',
    child_name: '',
    child_gender: '',
    variant: '',
    calculation_type: 'sum_assured',
    annual_salary: '',
    coverage_percentage: '100',
    ...initialData
  });

  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteData, setQuoteData] = useState(null);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [parents, setParents] = useState([]);
  const [subProducts, setSubProducts] = useState([]);
  const [selectedParent, setSelectedParent] = useState('');
  const [subLoading, setSubLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Online');
  const [policyResponse, setPolicyResponse] = useState(null);
  const [showModalResponse, setShowModalResponse] = useState(false);

  const calculateCappySavings = (premiumAmount, frequency, term) => {
    const monthlyPremium = 20000;
    const annualPremium = 240000;
    
    let totalSavings = 0;
    let paymentSchedule = [];
    const totalMonths = term * 12;
    
    if (frequency === 'monthly') {
      if (premiumAmount < monthlyPremium) {
        throw new Error(`Minimum monthly premium for Cappy Savings is ₦${monthlyPremium.toLocaleString()}`);
      }
      
      if (totalMonths < 12) {
        throw new Error('Minimum savings duration for Cappy Savings is 12 months (1 year)');
      }
      
      totalSavings = premiumAmount * totalMonths;
      
      for (let month = 1; month <= totalMonths; month++) {
        const cumulative = premiumAmount * month;
        paymentSchedule.push({
          period: `Month ${month}`,
          amount: premiumAmount,
          cumulative: cumulative,
          accessible: month >= 12
        });
      }
      
    } else if (frequency === 'single') {
      if (premiumAmount < annualPremium) {
        throw new Error(`Minimum lump sum premium for Cappy Savings is ₦${annualPremium.toLocaleString()}`);
      }
      
      totalSavings = premiumAmount * term;
      
      for (let year = 1; year <= term; year++) {
        const cumulative = premiumAmount * year;
        paymentSchedule.push({
          period: `Year ${year}`,
          amount: premiumAmount,
          cumulative: cumulative,
          accessible: year >= 1
        });
      }
    } else {
      throw new Error('Cappy Savings only supports Monthly or Single payment frequency');
    }
    
    return {
      totalSavings,
      paymentSchedule,
      minimumMonthly: monthlyPremium,
      minimumAnnual: annualPremium,
      accessAvailable: totalMonths >= 12,
      totalMonths: totalMonths,
      monthlyAmount: frequency === 'monthly' ? premiumAmount : 0,
      annualAmount: frequency === 'single' ? premiumAmount : 0
    };
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('Auth Token:', token ? 'Present' : 'Missing');
  }, []);

  useEffect(() => {
    const fetchParents = async () => {
      try {
        setLoading(true);
        console.log('Fetching parents from:', `${API_BASE_URL}/individual-life-parents`);
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await fetch(`${API_BASE_URL}/individual-life-parents`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('Parent fetch status:', response.status);
        const result = await response.json();
        console.log('Parent fetch response:', result);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${result.message || 'Failed to fetch parent products'}`);
        }

        if (result.success) {
          setParents(result.data);
          if (result.data.length > 0) {
            setSelectedParent(result.data[0].id);
          } else {
            console.warn('No parent products found');
          }
        } else {
          throw new Error(result.message || 'Failed to fetch parent products');
        }
      } catch (error) {
        console.error('Error fetching parents:', error.message);
        setError(error.message);
        setParents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchParents();
  }, []);

  useEffect(() => {
    if (!selectedParent) {
      setSubProducts([]);
      console.log('No parent selected, clearing sub-products');
      return;
    }

    const fetchSubProducts = async () => {
      try {
        setSubLoading(true);
        console.log('Fetching sub-products for parent ID:', selectedParent);
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await fetch(`${API_BASE_URL}/individual-life-children/${selectedParent}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('Sub-products fetch status:', response.status);
        const result = await response.json();
        console.log('Sub-products fetch response:', result);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${result.message || 'Failed to fetch sub-products'}`);
        }

        if (result.success) {
          setSubProducts(result.data);
        } else {
          throw new Error(result.message || 'Failed to fetch sub-products');
        }
      } catch (error) {
        console.error('Error fetching sub-products:', error.message);
        setSubProducts([]);
      } finally {
        setSubLoading(false);
      }
    };

    fetchSubProducts();
  }, [selectedParent]);

  useEffect(() => {
    if (formData.product_name) {
      setFormData(prev => ({
        ...prev,
        premium: '',
        sum_assured: '',
        premium_payable: '',
        variant: '',
        annual_salary: '',
        coverage_percentage: '100'
      }));
    }
  }, [formData.product_name]);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchTerm.trim()) {
        setFilteredUsers([]);
        setIsUserDropdownOpen(false);
        console.log('Search term empty, clearing user dropdown');
        return;
      }

      try {
        setIsSearchingUsers(true);
        console.log('Searching users with query:', searchTerm);
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }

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

        console.log('User search status:', response.status);
        const data = await response.json();
        console.log('User search response:', data);

        if (response.ok) {
          setFilteredUsers(data || []);
          setIsUserDropdownOpen(true);
        } else {
          setFilteredUsers([]);
          console.warn('No users found or error in search response');
        }
      } catch (error) {
        console.error('Error searching users:', error.message);
        setFilteredUsers([]);
      } finally {
        setIsSearchingUsers(false);
      }
    };

    const timeoutId = setTimeout(searchUsers, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleUserSelect = (user) => {
    console.log('Selected user:', user);
    setSelectedUser(user);
    setFormData(prev => ({
      ...prev,
      firstname: user.firstname || '',
      lastname: user.lastname || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      state: user.state || '',
      country: user.country || 'Nigeria',
      lga: user.lga || '',
      nationality: user.nationality || 'Nigerian',
      means_of_identification: user.means_of_identification || '',
      id_number: user.id_number || '',
      bvn: user.bvn || '',
      nin: user.nin || '',
    }));
    setSearchTerm('');
    setIsUserDropdownOpen(false);
    setFilteredUsers([]);
  };

  const handleClearUser = () => {
    console.log('Clearing selected user');
    setSelectedUser(null);
    setFormData(prev => ({
      ...prev,
      firstname: '',
      lastname: '',
      email: '',
      phone: '',
      address: '',
      state: '',
      country: 'Nigeria',
      lga: '',
      nationality: 'Nigerian',
      means_of_identification: '',
      id_number: '',
      bvn: '',
      nin: '',
    }));
    setSearchTerm('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleParentChange = (e) => {
    const parentId = e.target.value;
    console.log('Parent changed to ID:', parentId);
    setSelectedParent(parentId);
    setFormData(prev => ({ 
      ...prev, 
      product_id: '', 
      product_name: '',
      age: '',
      policyholder_age: '',
      frequency: '',
      sum_assured: '',
      term: '',
      premium: '',
      premium_payable: '',
      child_name: '',
      child_gender: '',
      variant: '',
      annual_salary: '',
      coverage_percentage: '100'
    }));
  };

  const handleProductChange = (e) => {
    const selectedProduct = subProducts.find(p => p.id === parseInt(e.target.value));
    console.log('Selected product:', selectedProduct);
    
    setFormData(prev => ({
      ...prev,
      product_id: e.target.value,
      product_name: selectedProduct ? selectedProduct.name : '',
      premium: '',
      sum_assured: '',
      premium_payable: '',
      age: '',
      policyholder_age: '',
      frequency: '',
      term: '',
      child_name: '',
      child_gender: '',
      variant: '',
      annual_salary: '',
      coverage_percentage: '100'
    }));
  };

  const handleSearchFocus = () => {
    if (searchTerm.trim() && filteredUsers.length > 0) {
      setIsUserDropdownOpen(true);
      console.log('Search input focused, showing dropdown');
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      type: file.type,
      size: file.size
    }));
    console.log('Files uploaded:', newImages.map(img => img.name));
    setUploadedImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    console.log('Removing image at index:', index);
    setUploadedImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const saveFormDataForCallback = () => {
    const paymentFormData = {
      ...formData,
      parent_id: selectedParent,
      product_id: formData.product_id,
      product_name: formData.product_name,
      age: formData.age || formData.policyholder_age,
      term: formData.term,
      frequency: formData.frequency,
      payment_amount: quoteData?.premium || formData.premium,
      sum_assured: quoteData?.sum_assured || formData.sum_assured,
      premium: quoteData?.premium || formData.premium,
      start_date: formData.start_date || new Date().toISOString().split('T')[0],
      uploaded_images_count: uploadedImages.length,
      variant: formData.variant,
      annual_salary: formData.annual_salary,
      coverage_percentage: formData.coverage_percentage,
    };

    localStorage.setItem('individualLifeFormData', JSON.stringify(paymentFormData));
    console.log('Form data saved for callback:', paymentFormData);
  };

  const initializePaystackPayment = async () => {
    if (!formData.email) {
      alert('Customer email is required for payment.');
      return;
    }
    if (!formData.product_id) {
      alert('Product selection is required.');
      return;
    }
    if (!quoteData || !quoteData.premium) {
      alert('Please get a quote first.');
      return;
    }

    try {
      setLoading(true);

      saveFormDataForCallback();

      const policyDetailsList = [{
        firstname: formData.firstname,
        lastname: formData.lastname,
        email: formData.email,
        phone: formData.phone,
        product_name: formData.product_name,
        product_id: formData.product_id,
        age: formData.age || formData.policyholder_age,
        term: formData.term,
        frequency: formData.frequency,
        payment_amount: quoteData.premium,
        sum_assured: quoteData.sum_assured,
        premium: quoteData.premium,
        start_date: formData.start_date || new Date().toISOString().split('T')[0],
        child_name: formData.child_name,
        child_gender: formData.child_gender,
        variant: formData.variant,
        annual_salary: formData.annual_salary,
        coverage_percentage: formData.coverage_percentage,
        ...formData
      }];

      const selectedCover = {
        id: formData.product_id,
        product_id: formData.product_id,
        product_name: formData.product_name,
        cover_type: formData.product_name,
        price: 0,
        premium: parseFloat(quoteData.premium)
      };

      const amount = parseFloat(quoteData.premium) * 100;

      const metadata = {
        custom_fields: [
          { display_name: 'Policy Details', variable_name: 'policyDetails', value: JSON.stringify(policyDetailsList) },
          { display_name: 'Selected Cover', variable_name: 'selectedCover', value: JSON.stringify(selectedCover) },
          { display_name: 'Payment Method', variable_name: 'paymentMethod', value: paymentMethod },
          { display_name: 'Cover Period', variable_name: 'coverPeriod', value: formData.term || '1' },
          { display_name: 'Agent ID', variable_name: 'agentId', value: JSON.parse(localStorage.getItem('user'))?.id || '' },
          { display_name: 'Cover ID', variable_name: 'coverId', value: formData.product_id },
          { display_name: 'Product ID', variable_name: 'product_id', value: formData.product_id },
          { display_name: 'Renewal Status', variable_name: 'renewalStatus', value: 'new' },
          { display_name: 'Policy Type', variable_name: 'policyType', value: 'individual_life' },
          { display_name: 'Sum Assured', variable_name: 'sumAssured', value: quoteData.sum_assured || '0' },
          { display_name: 'Premium', variable_name: 'premium', value: quoteData.premium || '0' },
          { display_name: 'Variant', variable_name: 'variant', value: formData.variant || '' },
          { display_name: 'Annual Salary', variable_name: 'annualSalary', value: formData.annual_salary || '0' },
          { display_name: 'Coverage Percentage', variable_name: 'coveragePercentage', value: formData.coverage_percentage || '100' },
          { display_name: 'Coverage Amount', variable_name: 'coverageAmount', value: quoteData.coverage_amount || '0' },
          { display_name: 'Product Type', variable_name: 'productType', value: formData.product_name === 'Cappy Savings Plan' ? 'savings_plan' : 'insurance' },
          { display_name: 'Savings Type', variable_name: 'savingsType', value: formData.frequency },
          { display_name: 'Savings Term', variable_name: 'savingsTerm', value: formData.term },
          { display_name: 'Total Projected Savings', variable_name: 'totalSavings', value: quoteData.total_savings || '0' },
          { display_name: 'Access Rule', variable_name: 'accessRule', value: '12_months_minimum' }
        ]
      };

      console.log('Life Insurance Metadata sent to Paystack:', metadata);

      const response = await axios.post('/api/paystack/initialize', {
        email: formData.email,
        amount: amount,
        callback_url: `${window.location.origin}${modulePath}/IndividualLifePaymentCallback`,
        metadata: metadata
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.data.success) {
        console.log('Paystack initialization successful, redirecting...');
        window.location.href = response.data.data.authorization_url;
      } else {
        throw new Error('Failed to initialize payment');
      }
    } catch (error) {
      console.error('Error initializing Paystack:', error.response?.data || error.message);
      alert('Failed to initialize payment. Please try again.');
      localStorage.removeItem('individualLifeFormData');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    console.log('Submitting Individual Life form with data:', formData);

    try {
      const submitData = new FormData();

      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });

      if (quoteData) {
        submitData.append('sum_assured', quoteData.sum_assured || quoteData.total_savings || '0');
        submitData.append('premium_amount', quoteData.premium);
        submitData.append('payment_amount', quoteData.premium);
        submitData.append('premium', quoteData.premium);
        submitData.append('calculated_rate', quoteData.rate || 'N/A');
        if (quoteData.variant) {
          submitData.append('variant', quoteData.variant);
        }
        if (quoteData.annual_salary) {
          submitData.append('annual_salary', quoteData.annual_salary);
        }
        if (quoteData.coverage_amount) {
          submitData.append('coverage_amount', quoteData.coverage_amount);
        }
      }

      submitData.append('product_category', 'individual_life');
      submitData.append('application_type', 'individual');
      submitData.append('payment_method', paymentMethod);
      submitData.append('policy_type', 'individual_life');
      submitData.append('parent_id', selectedParent);

      uploadedImages.forEach((image, index) => {
        submitData.append(`images[${index}]`, image.file);
      });

      console.log('FormData being sent:');
      for (let [key, value] of submitData.entries()) {
        console.log(`${key}:`, value);
      }

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_BASE_URL}/individual-life-applications`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submitData,
      });

      console.log('Form submission status:', response.status);
      const result = await response.json();
      console.log('Form submission response:', result);

      if (response.ok) {
        setPolicyResponse(result);
        setShowModalResponse(true);
        if (onSubmit) {
          onSubmit(result);
        }
      } else {
        throw new Error(`HTTP ${response.status}: ${result.message || 'Failed to submit application'}`);
      }
    } catch (error) {
      console.error('Error submitting form:', error.message);
      alert(`Error submitting form: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetQuote = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    console.log('Fetching quote with data:', formData);

    if (!formData.product_id) {
      setError('Please select an insurance product.');
      setLoading(false);
      return;
    }

    if (!formData.firstname || !formData.lastname || !formData.email) {
      setError('Please fill in personal information.');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const { product_name, age, term, frequency, sum_assured, premium, variant, policyholder_age, premium_payable, child_name, child_gender, calculation_type, annual_salary, coverage_percentage } = formData;

      const isTermAssurance = product_name === 'Term Assurance';
      const isChildrenEndowment = product_name === 'Children Education Endowment';
      const isFlexibleEndowment = product_name === 'FLEXIBLE ENDOWMENT'; // Keep the database value for logic
      const isSalaryProtectionYear = product_name === 'Salary Protection Year';
      const isCappySavings = formData.product_name && formData.product_name.toLowerCase().includes('cappy');

      console.log('Product detected:', product_name, 'Calculation type:', calculation_type);

      if (isTermAssurance) {
        if (!age || !term || !frequency) {
          throw new Error('For Term Assurance, please fill in age, term, and frequency.');
        }

        if (calculation_type === 'sum_assured' && !sum_assured) {
          throw new Error('Please enter sum assured to calculate premium.');
        }
        if (calculation_type === 'premium' && !premium) {
          throw new Error('Please enter premium to calculate sum assured.');
        }

        const policyholderAge = parseInt(age);
        if (policyholderAge < 18 || policyholderAge > 65) {
          throw new Error('Age must be between 18 and 65.');
        }

        if (term < 1 || term > 10) {
          throw new Error('Term must be between 1 and 10 years.');
        }

        const rateProductName = 'TERM ASSURANCE';
        console.log('Fetching rate for product:', rateProductName, 'Age:', policyholderAge, 'Term:', term, 'Frequency:', frequency, 'Calculation type:', calculation_type);

        const requestBody = {
          product_name: rateProductName,
          age: policyholderAge,
          term: parseInt(term),
          frequency,
          calculation_type
        };

        if (calculation_type === 'sum_assured') {
          requestBody.sum_assured = parseFloat(sum_assured);
        } else {
          requestBody.premium = parseFloat(premium);
        }

        const response = await fetch(`${API_BASE_URL}/get-rate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('Get rate response status:', response.status);
        const result = await response.json();
        console.log('Get rate response:', result);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Rate not found for this product. Please try another product or contact support.'
              : `HTTP ${response.status}: Failed to fetch rate.`
          );
        }

        setQuoteData({
          firstname: formData.firstname,
          lastname: formData.lastname,
          product_name: formatProductName(product_name), // Format for display
          age: policyholderAge,
          frequency,
          term,
          sum_assured: result.sum_assured,
          premium: result.premium,
          rate: result.rate,
          calculation_type: result.calculation_type,
          input_type: result.input_type,
          calculated_type: result.calculated_type
        });

        setFormData(prev => ({
          ...prev,
          premium: result.premium,
          sum_assured: result.sum_assured,
          payment_amount: result.premium
        }));
      } 
      else if (isChildrenEndowment) {
        if (!age || !term || !frequency) {
          throw new Error('For Children Education Endowment, please fill in parent age, term, and frequency.');
        }

        if (calculation_type === 'premium' && !premium_payable) {
          throw new Error('Please enter premium to calculate sum assured.');
        }
        if (calculation_type === 'sum_assured' && !sum_assured) {
          throw new Error('Please enter sum assured to calculate premium.');
        }

        const parentAge = parseInt(age);
        if (parentAge < 18 || parentAge > 65) {
          throw new Error('Parent age must be between 18 and 65.');
        }

        if (term < 1 || term > 10) {
          throw new Error('Term must be between 1 and 10 years.');
        }

        const rateProductName = 'CHILDREN EDUCATION ENDOWMENT';
        console.log('Fetching rate for product:', rateProductName, 'Parent Age:', parentAge, 'Term:', term, 'Frequency:', frequency, 'Calculation type:', calculation_type);

        const requestBody = {
          product_name: rateProductName,
          age: parentAge,
          term: parseInt(term),
          frequency,
          calculation_type
        };

        if (calculation_type === 'premium') {
          requestBody.premium = parseFloat(premium_payable);
        } else {
          requestBody.sum_assured = parseFloat(sum_assured);
        }

        const response = await fetch(`${API_BASE_URL}/get-rate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('Get rate response status:', response.status);
        const result = await response.json();
        console.log('Get rate response:', result);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Rate not found for Children Education Endowment. Please try another product or contact support.'
              : `HTTP ${response.status}: Failed to fetch rate.`
          );
        }

        setQuoteData({
          firstname: formData.firstname,
          lastname: formData.lastname,
          product_name: formatProductName(product_name), // Format for display
          child_name: child_name,
          parent_age: parentAge,
          frequency,
          term,
          sum_assured: result.sum_assured,
          premium: result.premium,
          rate: result.rate,
          calculation_type: result.calculation_type,
          input_type: result.input_type,
          calculated_type: result.calculated_type
        });

        setFormData(prev => ({
          ...prev,
          sum_assured: result.sum_assured,
          premium: result.premium,
          premium_payable: result.premium,
          payment_amount: result.premium
        }));
      } 
      else if (isFlexibleEndowment) {
        if (!policyholder_age || !term || !frequency || !variant) {
          throw new Error('For Flexible Endowment, please fill in policyholder age, term, frequency, and variant.');
        }

        if (calculation_type === 'premium' && !premium_payable) {
          throw new Error('Please enter premium to calculate sum assured.');
        }
        if (calculation_type === 'sum_assured' && !sum_assured) {
          throw new Error('Please enter sum assured to calculate premium.');
        }

        const age = parseInt(policyholder_age);
        if (age < 18 || age > 65) {
          throw new Error('Policyholder age must be between 18 and 65.');
        }

        if (!flexibleTerms.some(t => t.value === parseInt(term))) {
          throw new Error('Term must be one of: 6, 9, 12, 15, 18, 21, 24 years.');
        }

        console.log('Fetching Flexible Endowment rate for variant:', variant, 'Age:', age, 'Term:', term, 'Frequency:', frequency, 'Calculation type:', calculation_type);

        const requestBody = {
          variant: variant,
          age: age,
          term: parseInt(term),
          frequency,
          calculation_type
        };

        if (calculation_type === 'premium') {
          requestBody.premium = parseFloat(premium_payable);
        } else {
          requestBody.sum_assured = parseFloat(sum_assured);
        }

        const response = await fetch(`${API_BASE_URL}/get-flexible-endowment-rate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('Flexible Endowment rate response status:', response.status);
        const result = await response.json();
        console.log('Flexible Endowment rate response:', result);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Rate not found for Flexible Endowment. Please try another variant or contact support.'
              : `HTTP ${response.status}: Failed to fetch rate.`
          );
        }

        setQuoteData({
          firstname: formData.firstname,
          lastname: formData.lastname,
          product_name: formatProductName(product_name), // Format for display
          variant: variant,
          policyholder_age: age,
          frequency,
          term,
          sum_assured: result.sum_assured,
          premium: result.premium,
          rate: result.rate,
          bonus_rate: result.bonus_rate,
          maturity_payments: result.maturity_payments,
          bonus_calculations: result.bonus_calculations,
          total_maturity_value: result.total_maturity_value,
          calculation_type: result.calculation_type,
          input_type: result.input_type,
          calculated_type: result.calculated_type
        });

        setFormData(prev => ({
          ...prev,
          sum_assured: result.sum_assured,
          premium: result.premium,
          premium_payable: result.premium,
          payment_amount: result.premium
        }));
      }
      else if (isSalaryProtectionYear) {
        if (!age || !term || !frequency || !annual_salary) {
          throw new Error('For Salary Protection Year, please fill in age, term, frequency, and annual salary.');
        }

        const policyholderAge = parseInt(age);
        if (policyholderAge < 18 || policyholderAge > 65) {
          throw new Error('Age must be between 18 and 65.');
        }

        if (term < 2 || term > 10) {
          throw new Error('Term must be between 2 and 10 years.');
        }

        const annualSalary = parseFloat(annual_salary);
        if (annualSalary <= 0) {
          throw new Error('Annual salary must be greater than 0.');
        }

        const coveragePercentage = parseFloat(coverage_percentage) || 100;
        if (coveragePercentage < 0 || coveragePercentage > 100) {
          throw new Error('Coverage percentage must be between 0 and 100.');
        }

        console.log('Fetching Salary Protection Year rate for:', {
          age: policyholderAge,
          term: term,
          frequency: frequency,
          annual_salary: annualSalary,
          coverage_percentage: coveragePercentage
        });

        const requestBody = {
          age: policyholderAge,
          term: parseInt(term),
          frequency,
          annual_salary: annualSalary,
          coverage_percentage: coveragePercentage
        };

        const response = await fetch(`${API_BASE_URL}/get-salary-protection-year-rate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('Salary Protection Year rate response status:', response.status);
        const result = await response.json();
        console.log('Salary Protection Year rate response:', result);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Rate not found for Salary Protection Year. Please try another product or contact support.'
              : `HTTP ${response.status}: Failed to fetch rate.`
          );
        }

        setQuoteData({
          firstname: formData.firstname,
          lastname: formData.lastname,
          product_name: formatProductName(product_name), // Format for display
          age: policyholderAge,
          frequency,
          term,
          annual_salary: annualSalary,
          coverage_percentage: coveragePercentage,
          coverage_amount: result.coverage_amount,
          premium: result.premium,
          rate: result.rate,
          benefits: result.benefits,
          calculation_breakdown: result.calculation_breakdown
        });

        setFormData(prev => ({
          ...prev,
          premium: result.premium,
          payment_amount: result.premium
        }));
      }
      else if (isCappySavings) {
        console.log('Processing Cappy Savings Plan...');
        if (!formData.frequency || !formData.term || !formData.premium_payable) {
          throw new Error('For Cappy Savings Plan, please fill in frequency, term, and premium amount.');
        }

        const premiumAmount = parseFloat(formData.premium_payable);
        const term = parseInt(formData.term);

        console.log('Cappy Savings inputs:', {
          frequency: formData.frequency,
          term: term,
          premiumAmount: premiumAmount
        });

        if (formData.frequency === 'monthly' && premiumAmount < 20000) {
          throw new Error('Minimum monthly premium for Cappy Savings Plan is ₦20,000');
        }
        if (formData.frequency === 'single' && premiumAmount < 240000) {
          throw new Error('Minimum lump sum premium for Cappy Savings Plan is ₦240,000');
        }

        const cappyCalculation = calculateCappySavings(premiumAmount, formData.frequency, term);

        console.log('Cappy Savings calculation result:', cappyCalculation);

        setQuoteData({
          firstname: formData.firstname,
          lastname: formData.lastname,
          product_name: formatProductName(product_name), // Format for display
          frequency: formData.frequency,
          term: term,
          premium: premiumAmount.toFixed(2),
          total_savings: cappyCalculation.totalSavings.toFixed(2),
          payment_schedule: cappyCalculation.paymentSchedule,
          access_available: cappyCalculation.accessAvailable,
          minimum_monthly: cappyCalculation.minimumMonthly,
          minimum_annual: cappyCalculation.minimumAnnual,
          savings_type: formData.frequency === 'monthly' ? 'Monthly Savings' : 'Annual Lump Sum',
          total_months: cappyCalculation.totalMonths,
          monthly_amount: cappyCalculation.monthlyAmount,
          annual_amount: cappyCalculation.annualAmount
        });

        setFormData(prev => ({
          ...prev,
          payment_amount: premiumAmount.toFixed(2),
          sum_assured: cappyCalculation.totalSavings.toFixed(2)
        }));
      }
      else {
        const sumAssured = parseFloat(sum_assured) || 1000000;
        const calculatedPremium = sumAssured * 0.01;
        
        setQuoteData({
          firstname: formData.firstname,
          lastname: formData.lastname,
          product_name: formatProductName(product_name), // Format for display
          sum_assured: sumAssured,
          premium: calculatedPremium.toFixed(2),
          rate: 'N/A',
          term: formData.term || '1',
          frequency: formData.frequency || 'annually',
          calculation_type: 'sum_assured'
        });

        setFormData(prev => ({
          ...prev,
          premium: calculatedPremium.toFixed(2),
          payment_amount: calculatedPremium.toFixed(2)
        }));
      }

      setShowQuoteModal(true);
    } catch (err) {
      console.error('Error fetching quote:', err.message);
      setError(err.message);
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const showAdditionalIdFields = formData.means_of_identification && formData.means_of_identification !== '';
  const isTermAssurance = formData.product_name === 'Term Assurance';
  const isChildrenEndowment = formData.product_name === 'Children Education Endowment';
  const isFlexibleEndowment = formData.product_name === 'FLEXIBLE ENDOWMENT'; // Use database value for logic
  const isSalaryProtectionYear = formData.product_name === 'Salary Protection Year';
  const isCappySavings = formData.product_name && formData.product_name.toLowerCase().includes('cappy');

  const showSumAssuredInput = formData.calculation_type === 'sum_assured';
  const showPremiumInput = formData.calculation_type === 'premium';

  return (
    <div className="container-fluid">
      <div className="card mb-4 bg-gradient-primary text-white">
        <div className="card-body text-center py-5">
          <h1 className="display-5 fw-bold mb-3">Individual Life Insurance Application</h1>
          <p className="lead mb-0">Complete your KYC to secure your future with our life insurance products</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleGetQuote}>
        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">🔍 Search Existing Customer</h5>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-8">
                <div className="form-group mb-3">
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
                                </div>
                                <small className="text-primary ms-2">Select</small>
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

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">👤 Personal Information *</h5>
            <small className="text-muted">Required fields</small>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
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
                <div className="form-group">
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
                <div className="form-group">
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
                <div className="form-group">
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
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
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
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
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
                <div className="form-group">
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
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
                  <label className="form-label">State of Origin</label>
                  <input
                    type="text"
                    name="state_of_origin"
                    className="form-control"
                    value={formData.state_of_origin}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
                  <label className="form-label">LGA</label>
                  <input
                    type="text"
                    name="lga"
                    className="form-control"
                    value={formData.lga}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">🆔 Identity Information</h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6 col-lg-4">
                <div className="form-group">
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
                  <small className="form-text text-muted">Your 11-digit BVN</small>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="form-group">
                  <label className="form-label">National Identity Number (NIN)</label>
                  <input
                    type="text"
                    name="nin"
                    className="form-control"
                    value={formData.nin}
                    onChange={handleInputChange}
                    maxLength="11"
                    placeholder="11-digit NIN"
                  />
                  <small className="form-text text-muted">Your 11-digit NIN</small>
                </div>
              </div>

              <div className="col-md-6 col-lg-4">
                <div className="form-group">
                  <label className="form-label">Means of Identification</label>
                  <select
                    name="means_of_identification"
                    className="form-control"
                    value={formData.means_of_identification}
                    onChange={handleInputChange}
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

              {showAdditionalIdFields && (
                <>
                  <div className="col-md-6 col-lg-4">
                    <div className="form-group">
                      <label className="form-label">ID Number *</label>
                      <input
                        type="text"
                        name="id_number"
                        className="form-control"
                        value={formData.id_number}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-4">
                    <div className="form-group">
                      <label className="form-label">Issue Date *</label>
                      <input
                        type="date"
                        name="issue_date"
                        className="form-control"
                        value={formData.issue_date}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-4">
                    <div className="form-group">
                      <label className="form-label">Expiry Date *</label>
                      <input
                        type="date"
                        name="expiry_date"
                        className="form-control"
                        value={formData.expiry_date}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">🏠 Address Information *</h5>
            <small className="text-muted">Required fields</small>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-12">
                <div className="form-group">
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
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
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
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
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
              <div className="col-md-6 col-lg-3">
                <div className="form-group">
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
                <div className="form-group">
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
            <div className="row g-3">
              <div className="col-md-6 col-lg-4">
                <div className="form-group">
                  <label className="form-label">Select Insurance Category *</label>
                  <select
                    className="form-control"
                    value={selectedParent}
                    onChange={handleParentChange}
                    disabled={loading || parents.length === 0}
                    required
                  >
                    <option value="">
                      {loading ? 'Loading categories...' : parents.length === 0 ? 'No categories available' : 'Choose a category...'}
                    </option>
                    {parents.map(parent => (
                      <option key={parent.id} value={parent.id}>
                        {parent.name}
                      </option>
                    ))}
                  </select>
                  {loading && <small className="form-text text-muted">Loading categories...</small>}
                  {!loading && parents.length === 0 && (
                    <small className="form-text text-danger">No insurance categories found. Please check the database.</small>
                  )}
                </div>
              </div>
              <div className="col-md-6 col-lg-4">
                <div className="form-group">
                  <label className="form-label">Select Specific Product *</label>
                  <select
                    name="product_id"
                    className="form-control"
                    value={formData.product_id}
                    onChange={handleProductChange}
                    disabled={!selectedParent || subLoading || subProducts.length === 0}
                    required
                  >
                    <option value="">
                      {subLoading
                        ? 'Loading...'
                        : selectedParent
                          ? subProducts.length
                            ? 'Choose a product...'
                            : 'No products available'
                          : 'Select category first'}
                    </option>
                    {subProducts.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                  {subLoading && <small className="form-text text-muted">Loading products...</small>}
                  {!subLoading && selectedParent && subProducts.length === 0 && (
                    <small className="form-text text-danger">No products found for this category. Please check the database.</small>
                  )}
                </div>
              </div>
              <div className="col-md-6 col-lg-4">
                <div className="form-group">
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

              {isTermAssurance && (
                <div className="mt-4">
                  <h6 className="mb-3">Term Assurance Specific Details</h6>
                  <div className="row g-3">
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Age *</label>
                        <input
                          type="number"
                          name="age"
                          className="form-control"
                          value={formData.age}
                          onChange={handleInputChange}
                          min="18"
                          max="65"
                          required
                          placeholder="18-65 years"
                        />
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Frequency *</label>
                        <select
                          name="frequency"
                          className="form-control"
                          value={formData.frequency}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Frequency</option>
                          {frequencies.map(freq => (
                            <option key={freq.value} value={freq.value}>
                              {freq.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Calculation Type *</label>
                        <select
                          name="calculation_type"
                          className="form-control"
                          value={formData.calculation_type}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Calculation Type</option>
                          {calculationTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                        <small className="form-text text-muted">
                          Choose what you want to input
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Policy Term *</label>
                        <select
                          name="term"
                          className="form-control"
                          value={formData.term}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Term</option>
                          {terms.map(term => (
                            <option key={term.value} value={term.value}>
                              {term.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {showSumAssuredInput && (
                      <div className="col-md-6 col-lg-3">
                        <div className="form-group">
                          <label className="form-label">Sum Assured *</label>
                          <input
                            type="number"
                            name="sum_assured"
                            className="form-control"
                            value={formData.sum_assured}
                            onChange={handleInputChange}
                            min="0"
                            step="0.01"
                            required
                            placeholder="Enter sum assured"
                          />
                          <small className="form-text text-muted">
                            Premium will be calculated automatically
                          </small>
                        </div>
                      </div>
                    )}

                    {showPremiumInput && (
                      <div className="col-md-6 col-lg-3">
                        <div className="form-group">
                          <label className="form-label">Premium *</label>
                          <input
                            type="number"
                            name="premium"
                            className="form-control"
                            value={formData.premium}
                            onChange={handleInputChange}
                            min="0"
                            step="0.01"
                            required
                            placeholder="Enter premium amount"
                          />
                          <small className="form-text text-muted">
                            Sum assured will be calculated automatically
                          </small>
                        </div>
                      </div>
                    )}

                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">
                          {showSumAssuredInput ? 'Calculated Premium' : 'Calculated Sum Assured'}
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          value={showSumAssuredInput ? formData.premium : formData.sum_assured}
                          readOnly
                          placeholder={showSumAssuredInput ? 'Calculated premium' : 'Calculated sum assured'}
                          style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                        />
                        <small className="form-text text-muted">
                          {showSumAssuredInput ? 'Based on sum assured and rate' : 'Based on premium and rate'}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isChildrenEndowment && (
                <div className="mt-4">
                  <h6 className="mb-3">Children Education Endowment Specific Details</h6>
                  <div className="row g-3">
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Child's Name *</label>
                        <input
                          type="text"
                          name="child_name"
                          className="form-control"
                          value={formData.child_name}
                          onChange={handleInputChange}
                          required
                          placeholder="Child's full name"
                        />
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Parent's Age *</label>
                        <input
                          type="number"
                          name="age"
                          className="form-control"
                          value={formData.age}
                          onChange={handleInputChange}
                          min="18"
                          max="65"
                          required
                          placeholder="18-65 years"
                        />
                        <small className="form-text text-muted">
                          Parent's age in years (18-65)
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Child's Gender *</label>
                        <select
                          name="child_gender"
                          className="form-control"
                          value={formData.child_gender}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Frequency *</label>
                        <select
                          name="frequency"
                          className="form-control"
                          value={formData.frequency}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Frequency</option>
                          {frequencies.map(freq => (
                            <option key={freq.value} value={freq.value}>
                              {freq.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Calculation Type *</label>
                        <select
                          name="calculation_type"
                          className="form-control"
                          value={formData.calculation_type}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Calculation Type</option>
                          {calculationTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                        <small className="form-text text-muted">
                          Choose what you want to input
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Policy Term *</label>
                        <select
                          name="term"
                          className="form-control"
                          value={formData.term}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Term</option>
                          {terms.map(term => (
                            <option key={term.value} value={term.value}>
                              {term.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {showPremiumInput && (
                      <div className="col-md-6 col-lg-3">
                        <div className="form-group">
                          <label className="form-label">Premium Payable *</label>
                          <input
                            type="number"
                            name="premium_payable"
                            className="form-control"
                            value={formData.premium_payable}
                            onChange={handleInputChange}
                            min="0"
                            step="0.01"
                            required
                            placeholder="Enter premium amount"
                          />
                          <small className="form-text text-muted">
                            Sum assured will be calculated automatically
                          </small>
                        </div>
                      </div>
                    )}

                    {showSumAssuredInput && (
                      <div className="col-md-6 col-lg-3">
                        <div className="form-group">
                          <label className="form-label">Sum Assured *</label>
                          <input
                            type="number"
                            name="sum_assured"
                            className="form-control"
                            value={formData.sum_assured}
                            onChange={handleInputChange}
                            min="0"
                            step="0.01"
                            required
                            placeholder="Enter sum assured"
                          />
                          <small className="form-text text-muted">
                            Premium will be calculated automatically
                          </small>
                        </div>
                      </div>
                    )}

                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">
                          {showPremiumInput ? 'Calculated Sum Assured' : 'Calculated Premium'}
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          value={showPremiumInput ? formData.sum_assured : formData.premium}
                          readOnly
                          placeholder={showPremiumInput ? 'Calculated sum assured' : 'Calculated premium'}
                          style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                        />
                        <small className="form-text text-muted">
                          {showPremiumInput ? 'Based on premium and rate' : 'Based on sum assured and rate'}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isFlexibleEndowment && (
                <div className="mt-4">
                  <h6 className="mb-3">{formatProductName(formData.product_name)} Specific Details</h6>
                  <div className="row g-3">
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Variant *</label>
                        <select
                          name="variant"
                          className="form-control"
                          value={formData.variant}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Variant</option>
                          {flexibleVariants.map(variant => (
                            <option key={variant.value} value={variant.value}>
                              {variant.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Policyholder Age *</label>
                        <input
                          type="number"
                          name="policyholder_age"
                          className="form-control"
                          value={formData.policyholder_age}
                          onChange={handleInputChange}
                          min="18"
                          max="65"
                          required
                          placeholder="18-65 years"
                        />
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Frequency *</label>
                        <select
                          name="frequency"
                          className="form-control"
                          value={formData.frequency}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Frequency</option>
                          {frequencies.map(freq => (
                            <option key={freq.value} value={freq.value}>
                              {freq.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Calculation Type *</label>
                        <select
                          name="calculation_type"
                          className="form-control"
                          value={formData.calculation_type}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Calculation Type</option>
                          {calculationTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                        <small className="form-text text-muted">
                          Choose what you want to input
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Policy Term *</label>
                        <select
                          name="term"
                          className="form-control"
                          value={formData.term}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Term</option>
                          {flexibleTerms.map(term => (
                            <option key={term.value} value={term.value}>
                              {term.label}
                            </option>
                          ))}
                        </select>
                        <small className="form-text text-muted">
                          Available terms: 6, 9, 12, 15, 18, 21, 24 years
                        </small>
                      </div>
                    </div>

                    {showPremiumInput && (
                      <div className="col-md-6 col-lg-4">
                        <div className="form-group">
                          <label className="form-label">Premium Payable *</label>
                          <input
                            type="number"
                            name="premium_payable"
                            className="form-control"
                            value={formData.premium_payable}
                            onChange={handleInputChange}
                            min="0"
                            step="0.01"
                            required
                            placeholder="Enter premium amount"
                          />
                          <small className="form-text text-muted">
                            Sum assured will be calculated automatically
                          </small>
                        </div>
                      </div>
                    )}

                    {showSumAssuredInput && (
                      <div className="col-md-6 col-lg-4">
                        <div className="form-group">
                          <label className="form-label">Sum Assured *</label>
                          <input
                            type="number"
                            name="sum_assured"
                            className="form-control"
                            value={formData.sum_assured}
                            onChange={handleInputChange}
                            min="0"
                            step="0.01"
                            required
                            placeholder="Enter sum assured"
                          />
                          <small className="form-text text-muted">
                            Premium will be calculated automatically
                          </small>
                        </div>
                      </div>
                    )}

                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">
                          {showPremiumInput ? 'Calculated Sum Assured' : 'Calculated Premium'}
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          value={showPremiumInput ? formData.sum_assured : formData.premium}
                          readOnly
                          placeholder={showPremiumInput ? 'Calculated sum assured' : 'Calculated premium'}
                          style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                        />
                        <small className="form-text text-muted">
                          {showPremiumInput ? 'Based on premium and rate' : 'Based on sum assured and rate'}
                        </small>
                      </div>
                    </div>
                  </div>
                  
                  <div className="alert alert-info mt-3">
                    <h6>Maturity Payment Structure (Fixed for all variants):</h6>
                    <ul className="mb-0">
                      <li>25% of sum assured after 2 years</li>
                      <li>25% of sum assured after 4 years</li>
                      <li>50% of sum assured at maturity + accumulated bonuses</li>
                    </ul>
                    <small className="text-muted mt-2 d-block">
                      * Plus 3% annual bonus starting after 2 months
                    </small>
                  </div>
                </div>
              )}

              {isSalaryProtectionYear && (
                <div className="mt-4">
                  <h6 className="mb-3">Salary Protection Year Specific Details</h6>
                  <div className="row g-3">
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Age *</label>
                        <input
                          type="number"
                          name="age"
                          className="form-control"
                          value={formData.age}
                          onChange={handleInputChange}
                          min="18"
                          max="65"
                          required
                          placeholder="18-65 years"
                        />
                        <small className="form-text text-muted">
                          Policyholder age in years (18-65)
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Policy Term *</label>
                        <select
                          name="term"
                          className="form-control"
                          value={formData.term}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Term</option>
                          {salaryProtectionTerms.map(term => (
                            <option key={term.value} value={term.value}>
                              {term.label}
                            </option>
                          ))}
                        </select>
                        <small className="form-text text-muted">
                          Terms available: 2-10 years
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Frequency *</label>
                        <select
                          name="frequency"
                          className="form-control"
                          value={formData.frequency}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Frequency</option>
                          {frequencies.map(freq => (
                            <option key={freq.value} value={freq.value}>
                              {freq.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Annual Salary *</label>
                        <input
                          type="number"
                          name="annual_salary"
                          className="form-control"
                          value={formData.annual_salary}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          required
                          placeholder="Enter annual salary"
                        />
                        <small className="form-text text-muted">
                          Your gross annual salary
                        </small>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-3">
                      <div className="form-group">
                        <label className="form-label">Coverage Percentage *</label>
                        <input
                          type="number"
                          name="coverage_percentage"
                          className="form-control"
                          value={formData.coverage_percentage}
                          onChange={handleInputChange}
                          min="0"
                          max="100"
                          step="1"
                          required
                          placeholder="Coverage percentage"
                        />
                        <small className="form-text text-muted">
                          Percentage of salary to cover (0-100%)
                        </small>
                      </div>
                    </div>
                  </div>
                  
                  <div className="alert alert-info mt-3">
                    <h6>Salary Protection Year Benefits:</h6>
                    <ul className="mb-0">
                      <li>Monthly income during total disability</li>
                      <li>Lump sum death benefit</li>
                      <li>Critical illness coverage (50% of coverage amount)</li>
                      <li>Coverage up to 65 years of age</li>
                    </ul>
                  </div>
                </div>
              )}

              {isCappySavings && (
                <div className="mt-4">
                  <h6 className="mb-3">Cappy Savings Plan Details</h6>
                  <div className="alert alert-info">
                    <strong>📋 Plan Requirements:</strong>
                    <ul className="mb-0 mt-2">
                      <li>Minimum monthly premium: ₦20,000</li>
                      <li>Minimum lump sum premium: ₦240,000</li>
                      <li>Minimum duration: 12 months (1 year)</li>
                      <li>Access to funds only after completing 12 months of savings</li>
                      <li>12 months ≠ 1 year for Cappy Savings (strict monthly counting)</li>
                    </ul>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Payment Frequency *</label>
                        <select
                          name="frequency"
                          className="form-control"
                          value={formData.frequency}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Frequency</option>
                          <option value="monthly">Monthly Savings</option>
                          <option value="single">Lump Sum (Annual)</option>
                        </select>
                        <small className="form-text text-muted">
                          Choose how you want to save
                        </small>
                      </div>
                    </div>
                    
                    <div className="col-md-6 col-lg-4">
                      <div className="form-group">
                        <label className="form-label">Savings Duration *</label>
                        <select
                          name="term"
                          className="form-control"
                          value={formData.term}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Duration</option>
                          <option value="1">1 Year (12 months)</option>
                          <option value="2">2 Years (24 months)</option>
                          <option value="3">3 Years (36 months)</option>
                          <option value="4">4 Years (48 months)</option>
                          <option value="5">5 Years (60 months)</option>
                        </select>
                        <small className="form-text text-muted">
                          Minimum 1 year (12 months)
                        </small>
                      </div>
                    </div>

                    {formData.frequency === 'monthly' && (
                      <div className="col-md-6 col-lg-4">
                        <div className="form-group">
                          <label className="form-label">Monthly Premium Amount *</label>
                          <input
                            type="number"
                            name="premium_payable"
                            className="form-control"
                            value={formData.premium_payable}
                            onChange={handleInputChange}
                            min="20000"
                            step="1000"
                            required
                            placeholder="Enter monthly amount"
                          />
                          <small className="form-text text-muted">
                            Minimum: ₦20,000 per month
                          </small>
                          {formData.premium_payable && parseFloat(formData.premium_payable) < 20000 && (
                            <small className="form-text text-danger">
                              Minimum monthly premium is ₦20,000
                            </small>
                          )}
                        </div>
                      </div>
                    )}

                    {formData.frequency === 'single' && (
                      <div className="col-md-6 col-lg-4">
                        <div className="form-group">
                          <label className="form-label">Lump Sum Premium Amount *</label>
                          <input
                            type="number"
                            name="premium_payable"
                            className="form-control"
                            value={formData.premium_payable}
                            onChange={handleInputChange}
                            min="240000"
                            step="1000"
                            required
                            placeholder="Enter annual amount"
                          />
                          <small className="form-text text-muted">
                            Minimum: ₦240,000 per year
                          </small>
                          {formData.premium_payable && parseFloat(formData.premium_payable) < 240000 && (
                            <small className="form-text text-danger">
                              Minimum lump sum premium is ₦240,000
                            </small>
                          )}
                        </div>
                      </div>
                    )}

                    {formData.premium_payable && formData.term && formData.frequency && (
                      <div className="col-12">
                        <div className="alert alert-warning">
                          <strong>Projected Savings:</strong><br />
                          {formData.frequency === 'monthly' ? (
                            <>
                              Monthly: ₦{Number(formData.premium_payable).toLocaleString()}<br />
                              Duration: {formData.term} Year{formData.term > 1 ? 's' : ''} ({parseInt(formData.term) * 12} months)<br />
                              <strong>Total: ₦{(parseFloat(formData.premium_payable) * parseInt(formData.term) * 12).toLocaleString()}</strong>
                            </>
                          ) : (
                            <>
                              Annual: ₦{Number(formData.premium_payable).toLocaleString()}<br />
                              Duration: {formData.term} Year{formData.term > 1 ? 's' : ''}<br />
                              <strong>Total: ₦{(parseFloat(formData.premium_payable) * parseInt(formData.term)).toLocaleString()}</strong>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card mb-4">
          <div className="card-header bg-light">
            <h5 className="card-title mb-0">💳 Payment Method</h5>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6">
                <div className="form-group">
                  <label className="form-label">Select Payment Method *</label>
                  <select
                    className="form-control"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    required
                  >
                    <option value="Online">Online Payment (Paystack)</option>
                    <option value="Offline">Offline Payment</option>
                  </select>
                  <small className="form-text text-muted">
                    Choose Online for immediate payment or Offline for manual processing
                  </small>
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
                <div className="row g-3">
                  {uploadedImages.map((image, index) => (
                    <div key={index} className="col-md-3 col-lg-2">
                      <div className="card h-100">
                        {image.type.startsWith('image/') ? (
                          <img
                            src={image.preview}
                            alt={`Preview ${index}`}
                            className="card-img-top"
                            style={{ height: '120px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="card-img-top d-flex align-items-center justify-content-center bg-light"
                            style={{ height: '120px' }}
                          >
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

        <div className="text-center mb-5">
          <button
            type="submit"
            className="btn btn-primary btn-lg px-5"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Fetching Quote...
              </>
            ) : (
              'Get Quote'
            )}
          </button>
        </div>
      </form>

      {showQuoteModal && quoteData && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} aria-modal="true">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Insurance Quote</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowQuoteModal(false)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-4">
                  <strong>Customer</strong>
                  <p>{quoteData.firstname} {quoteData.lastname}</p>
                  {isChildrenEndowment && quoteData.child_name && (
                    <p><strong>Child:</strong> {quoteData.child_name}</p>
                  )}
                  {isFlexibleEndowment && quoteData.variant && (
                    <p><strong>Variant:</strong> {flexibleVariants.find(v => v.value === quoteData.variant)?.label}</p>
                  )}
                  {isSalaryProtectionYear && (
                    <>
                      <p><strong>Annual Salary:</strong> ₦{Number(quoteData.annual_salary).toLocaleString()}</p>
                      <p><strong>Coverage Percentage:</strong> {quoteData.coverage_percentage}%</p>
                      <p><strong>Coverage Amount:</strong> ₦{Number(quoteData.coverage_amount).toLocaleString()}</p>
                    </>
                  )}
                  {isCappySavings && (
                    <p><strong>Savings Type:</strong> {quoteData.savings_type}</p>
                  )}
                  {!isSalaryProtectionYear && (
                    <p><strong>Calculation Type:</strong> 
                      {quoteData.calculation_type === 'sum_assured' ? ' Calculated from Sum Assured' : ' Calculated from Premium'}
                    </p>
                  )}
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <div>
                    <strong>Issued On:</strong> {new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos' })}
                  </div>
                  <div>
                    <strong>Due On:</strong> {new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos' })}
                  </div>
                </div>
                <div className="row mb-4">
                  <div className="col-6">
                    <strong>Bill From</strong><br />
                    Fortis Global Insurance<br />
                    123 Maple Street, Springfield, IL 62704
                  </div>
                  <div className="col-6">
                    <strong>Bill To</strong><br />
                    {quoteData.firstname} {quoteData.lastname}<br />
                    {formData.address || '—'}<br />
                    {formData.city}, {formData.state} {formData.postal_code}
                  </div>
                </div>
                <table className="table table-bordered mb-4">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th className="text-end">Premium to be Paid</th>
                      <th className="text-center">Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{quoteData.product_name}</td>
                      <td className="text-end">₦{Number(quoteData.premium).toLocaleString()}</td>
                      <td className="text-center">1</td>
                    </tr>
                    <tr className="fw-bold">
                      <td colSpan={2} className="text-end">Total Premium</td>
                      <td className="text-end">₦{Number(quoteData.premium).toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
                
                {isTermAssurance && (
                  <div className="bg-light p-3 rounded mb-4">
                    <p><strong>Age:</strong> {quoteData.age} years</p>
                    <p><strong>Policy Term:</strong> {quoteData.term} Year{quoteData.term > 1 ? 's' : ''}</p>
                    <p><strong>Frequency:</strong> {frequencies.find(f => f.value === quoteData.frequency)?.label}</p>
                    {quoteData.rate && <p><strong>Rate:</strong> {quoteData.rate}</p>}
                    {quoteData.calculation_type === 'sum_assured' ? (
                      <>
                        <p><strong>Input Sum Assured:</strong> ₦{Number(quoteData.sum_assured).toLocaleString()}</p>
                        <p><strong>Calculated Premium:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
                      </>
                    ) : (
                      <>
                        <p><strong>Input Premium:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
                        <p><strong>Calculated Sum Assured:</strong> ₦{Number(quoteData.sum_assured).toLocaleString()}</p>
                      </>
                    )}
                  </div>
                )}

                {isChildrenEndowment && (
                  <div className="bg-light p-3 rounded mb-4">
                    <p><strong>Child's Name:</strong> {quoteData.child_name}</p>
                    <p><strong>Parent's Age:</strong> {quoteData.parent_age} years</p>
                    <p><strong>Policy Term:</strong> {quoteData.term} Year{quoteData.term > 1 ? 's' : ''}</p>
                    <p><strong>Frequency:</strong> {frequencies.find(f => f.value === quoteData.frequency)?.label}</p>
                    {quoteData.rate && <p><strong>Rate:</strong> {quoteData.rate}</p>}
                    {quoteData.calculation_type === 'premium' ? (
                      <>
                        <p><strong>Input Premium:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
                        <p><strong>Calculated Sum Assured:</strong> ₦{Number(quoteData.sum_assured).toLocaleString()}</p>
                      </>
                    ) : (
                      <>
                        <p><strong>Input Sum Assured:</strong> ₦{Number(quoteData.sum_assured).toLocaleString()}</p>
                        <p><strong>Calculated Premium:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
                      </>
                    )}
                  </div>
                )}

                {isFlexibleEndowment && quoteData && (
  <div className="bg-light p-3 rounded mb-4">
    <p><strong>Variant:</strong> {flexibleVariants.find(v => v.value === quoteData.variant)?.label}</p>
    <p><strong>Policyholder Age:</strong> {quoteData.policyholder_age} years</p>
    <p><strong>Policy Term:</strong> {quoteData.term} Year{quoteData.term > 1 ? 's' : ''}</p>
    <p><strong>Frequency:</strong> {frequencies.find(f => f.value === quoteData.frequency)?.label}</p>
    {quoteData.rate && <p><strong>Rate:</strong> {quoteData.rate}</p>}
    {quoteData.bonus_rate && <p><strong>Bonus Rate:</strong> {(quoteData.bonus_rate * 100).toFixed(1)}% annually</p>}
    
    {quoteData.calculation_type === 'sum_assured' ? (
      <>
        <p><strong>Input Sum Assured:</strong> ₦{Number(quoteData.sum_assured).toLocaleString()}</p>
        <p><strong>Calculated Premium:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
      </>
    ) : (
      <>
        <p><strong>Input Premium:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
        <p><strong>Calculated Sum Assured:</strong> ₦{Number(quoteData.sum_assured).toLocaleString()}</p>
      </>
    )}
    
    {quoteData.maturity_payments && (
      <div className="mt-3">
        <strong>Withdrawal Benefit</strong>
        <ul className="mb-2">
          <li>1st withdrawal: ₦{Number(quoteData.maturity_payments.after_2_years).toLocaleString()}</li>
          <li>2nd withdrawal: ₦{Number(quoteData.maturity_payments.after_4_years).toLocaleString()}</li>
          <li>3rd withdrawal: ₦{Number(quoteData.maturity_payments.at_maturity).toLocaleString()}</li>
        </ul>
      </div>
    )}
    
    {quoteData.bonus_calculations && (
      <div className="mt-2">
        <strong>Bonus Projection:</strong>
        <p className="mb-1">Annual Bonus: ₦{Number(quoteData.bonus_calculations.annual_bonus_amount).toLocaleString()}</p>
        <p className="mb-1">Total Bonus: ₦{Number(quoteData.bonus_calculations.total_bonus_over_term).toLocaleString()}</p>
      </div>
    )}
    
    {quoteData.total_maturity_value && (
      <p className="fs-6 fw-bold text-primary">
        <strong>Total Maturity Value:</strong> ₦{Number(quoteData.total_maturity_value).toLocaleString()}
      </p>
    )}
  </div>
)}

                {isSalaryProtectionYear && quoteData && (
                  <div className="bg-light p-3 rounded mb-4">
                    <h6 className="text-primary">💰 Salary Protection Year</h6>
                    <p><strong>Age:</strong> {quoteData.age} years</p>
                    <p><strong>Policy Term:</strong> {quoteData.term} Year{quoteData.term > 1 ? 's' : ''}</p>
                    <p><strong>Frequency:</strong> {frequencies.find(f => f.value === quoteData.frequency)?.label}</p>
                    <p><strong>Annual Salary:</strong> ₦{Number(quoteData.annual_salary).toLocaleString()}</p>
                    <p><strong>Coverage Percentage:</strong> {quoteData.coverage_percentage}%</p>
                    <p><strong>Coverage Amount:</strong> ₦{Number(quoteData.coverage_amount).toLocaleString()}</p>
                    <p><strong>Rate:</strong> {quoteData.rate}</p>
                    <p><strong>Monthly Premium Payable:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
                    
                    {quoteData.benefits && (
                      <div className="mt-3">
                        <strong>Benefits Included:</strong>
                        <ul className="mb-2">
                          <li>Death Benefit: ₦{Number(quoteData.benefits.death_benefit).toLocaleString()}</li>
                          <li>Monthly Disability Income: ₦{Number(quoteData.benefits.monthly_disability_income).toLocaleString()}</li>
                          <li>Critical Illness Cover: ₦{Number(quoteData.benefits.critical_illness_cover).toLocaleString()}</li>
                          <li>Total Disability Coverage: ₦{Number(quoteData.benefits.total_disability_coverage).toLocaleString()}</li>
                        </ul>
                        <p><strong>Benefit Period:</strong> {quoteData.benefits.benefit_period}</p>
                        
                        <strong>Features:</strong>
                        <ul className="mb-0">
                          {quoteData.benefits.features.map((feature, index) => (
                            <li key={index}>{feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {quoteData.calculation_breakdown && (
                      <div className="mt-2 alert alert-info">
                        <strong>Calculation:</strong><br/>
                        {quoteData.calculation_breakdown.formula}<br/>
                        {quoteData.calculation_breakdown.calculation}
                      </div>
                    )}
                  </div>
                )}

                {isCappySavings && quoteData && (
  <div className="bg-light p-3 rounded mb-4">
    <h6 className="text-primary">💰 Cappy Savings Plan</h6>
    <p><strong>Savings Type:</strong> {quoteData.savings_type}</p>
    <p><strong>Savings Duration:</strong> {quoteData.term} Year{quoteData.term > 1 ? 's' : ''} ({quoteData.total_months} months)</p>
    <p><strong>{quoteData.frequency === 'monthly' ? 'Monthly Premium' : 'Annual Premium'}:</strong> ₦{Number(quoteData.premium).toLocaleString()}</p>
    
    {/* Calculate annual premium for life cover determination */}
    {(() => {
      const annualPremium = quoteData.frequency === 'monthly' 
        ? parseFloat(quoteData.premium) * 12 
        : parseFloat(quoteData.premium);
      
      let lifeCover = 0;
      if (annualPremium >= 120000 && annualPremium <= 179999) {
        lifeCover = 500000;
      } else if (annualPremium >= 180000 && annualPremium <= 359999) {
        lifeCover = 1000000;
      } else if (annualPremium >= 360000) {
        lifeCover = 2000000;
      }
      
      return (
        <div className="mt-3">
          <h6 className="text-success">Life Insurance Cover</h6>
          <p><strong>Annual Premium:</strong> ₦{Number(annualPremium).toLocaleString()}</p>
          <p><strong>Life Cover:</strong> ₦{Number(lifeCover).toLocaleString()}</p>
          
          <div className="mt-2">
            <table className="table table-sm table-bordered">
              <thead className="table-light">
                <tr>
                  <th>Annual Premium (Naira)</th>
                  <th>Life Cover (Naira)</th>
                </tr>
              </thead>
              <tbody>
                <tr className={annualPremium >= 120000 && annualPremium <= 179999 ? 'table-success' : ''}>
                  <td>120,000 - 179,999</td>
                  <td>500,000</td>
                </tr>
                <tr className={annualPremium >= 180000 && annualPremium <= 359999 ? 'table-success' : ''}>
                  <td>180,000 - 359,999</td>
                  <td>1,000,000</td>
                </tr>
                <tr className={annualPremium >= 360000 ? 'table-success' : ''}>
                  <td>360,000 and above</td>
                  <td>2,000,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      );
    })()}
    
    <p className="fs-5 fw-bold text-success mt-3">
      <strong>Total Projected Savings:</strong> ₦{Number(quoteData.total_savings).toLocaleString()}
    </p>
    
    <div className="alert alert-warning mt-2">
      <small>
        <strong>📋 Important Rules:</strong><br/>
        • <strong>12 months minimum:</strong> Funds locked for first 12 months<br/>
        • <strong>Strict monthly counting:</strong> 12 months ≠ 1 year for access purposes<br/>
        • <strong>Access:</strong> Funds become available after completing 12 monthly payments<br/>
        • {quoteData.frequency === 'monthly' 
            ? `Your commitment: ₦${Number(quoteData.premium).toLocaleString()}/month for ${quoteData.total_months} months` 
            : `Your commitment: ₦${Number(quoteData.premium).toLocaleString()}/year for ${quoteData.term} years`
          }
      </small>
    </div>
  </div>
)}

                <div className="bg-info text-white p-3 rounded text-center">
                  <p className="mb-1"><strong>Fortis Global Insurance – Payment Details</strong></p>
                  <p className="mb-0">Access Bank | Account No: <strong>0123456789</strong></p>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="btn btn-secondary"
                >
                  Close
                </button>
                {paymentMethod === 'Online' ? (
                  <button
                    type="button"
                    onClick={initializePaystackPayment}
                    className="btn btn-success"
                    disabled={loading}
                  >
                    {loading ? 'Processing...' : `Pay ₦${Number(quoteData.premium).toLocaleString()}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFormSubmit}
                    className="btn btn-warning"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Submitting...' : 'Submit Application (Offline)'}
                  </button>
                )}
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
                <h4 className="text-primary fw-bold">Life Insurance Application Submitted Successfully</h4>
                <p className="text-muted">Your application has been received and is being processed.</p>
              </div>
              <div className="bg-light p-3 rounded mt-3">
                <h5 className="text-dark">Application Information</h5>
                <p><strong>Product:</strong> {formatProductName(formData.product_name)}</p>
                <p><strong>Applicant:</strong> {formData.firstname} {formData.lastname}</p>
                {isChildrenEndowment && formData.child_name && (
                  <p><strong>Child:</strong> {formData.child_name}</p>
                )}
                {isFlexibleEndowment && formData.variant && (
                  <p><strong>Variant:</strong> {flexibleVariants.find(v => v.value === formData.variant)?.label}</p>
                )}
                {isSalaryProtectionYear && (
                  <>
                    <p><strong>Annual Salary:</strong> ₦{Number(formData.annual_salary).toLocaleString()}</p>
                    <p><strong>Coverage Percentage:</strong> {formData.coverage_percentage}%</p>
                    <p><strong>Coverage Amount:</strong> ₦{Number(quoteData?.coverage_amount || 0).toLocaleString()}</p>
                    <p><strong>Monthly Premium:</strong> ₦{Number(quoteData?.premium || 0).toLocaleString()}</p>
                  </>
                )}
                {isCappySavings && (
                  <>
                    <p><strong>Savings Type:</strong> {formData.frequency === 'monthly' ? 'Monthly' : 'Annual Lump Sum'}</p>
                    <p><strong>Term:</strong> {formData.term} Year{formData.term > 1 ? 's' : ''}</p>
                    <p><strong>{formData.frequency === 'monthly' ? 'Monthly Premium' : 'Annual Premium'}:</strong> ₦{Number(formData.premium_payable).toLocaleString()}</p>
                    <p><strong>Total Projected Savings:</strong> ₦{Number(quoteData?.total_savings || 0).toLocaleString()}</p>
                    <div className="alert alert-info mt-2">
                      <small>
                        <strong>Note:</strong> Funds become accessible after completing 12 months of consistent savings.
                        {formData.frequency === 'monthly' && ` Your monthly premium is ₦${Number(formData.premium_payable).toLocaleString()}.`}
                      </small>
                    </div>
                  </>
                )}
                {!isCappySavings && !isSalaryProtectionYear && (
                  <>
                    <p><strong>Sum Assured:</strong> ₦{Number(quoteData?.sum_assured || 0).toLocaleString()}</p>
                    <p><strong>Premium:</strong> ₦{Number(quoteData?.premium || 0).toLocaleString()}</p>
                  </>
                )}
                {policyResponse.data?.policy_no && (
                  <p><strong>Reference No:</strong> {policyResponse.data.policy_no}</p>
                )}
              </div>
              <div className="text-center mt-4">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setShowModalResponse(false);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IndividualLifeKYCForm;