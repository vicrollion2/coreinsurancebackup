import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DashboardAgent from '@components/layoutagents';
import { API_BASE_URL } from '@utils/api';

// Centralized validation rules
const validationRules = {
  fullNames: { required: 'Full names are required.' },
  title: { required: 'Title is required.' },
  placeOfBirth: { required: 'Place of birth is required.' },
  dateOfBirth: { required: 'Date of birth is required.' },
  ageNextBirthday: { required: 'Age next birthday is required.' },
  sex: { required: 'Sex is required.' },
  maritalStatus: { required: 'Marital status is required.' },
  postalAddress: { required: 'Postal address is required.' },
  residentialAddress: { required: 'Residential address is required.' },
  telephoneNo: { required: 'Telephone number is required.' },
  email: { required: 'Email address is required.' },
  occupation: { required: 'Occupation is required.' },
  employerAddress: { required: 'Employer address is required.' },
  sumAssured: { required: 'Sum assured is required.' },
  commencementDate: { required: 'Commencement date is required.' },
  duration: { required: 'Duration is required.' },
  premiumPayable: { required: 'Premium payable is required.' },
  modeOfPayment: { required: 'Mode of payment is required.' },
  beneficiaryName: { required: 'Beneficiary name is required.' },
  beneficiaryAge: { required: 'Beneficiary age is required.' },
  beneficiaryRelationship: { required: 'Beneficiary relationship is required.' },
  beneficiaryAddress: { required: 'Beneficiary address is required.' },
  hasOtherAssurances: { required: 'Please state if you have other assurances.' },
  doctorName: { required: 'Doctor name is required.' },
  doctorAddress: { required: 'Doctor address is required.' },
  lastMedicalTreatment: { required: 'Last medical treatment information is required.' },
  declarationAgreed: { required: 'You must agree to the declaration.' },
};

// Assurance types options
const assuranceTypes = [
  { id: 'term', name: 'Term Assurance' },
  { id: 'whole', name: 'Whole Life Assurance' },
  { id: 'annuity', name: 'Annuity' },
  { id: 'endowment', name: 'Endowment' },
  { id: 'investment', name: 'Investment Linked' },
];

const LifeAssuranceProposalForm = ({ onSubmit, isSubmitting }) => {
  const router = useRouter();
  const { policyId } = router.query;
  const { id: coverId, parent_id: productId } = router.query; 

  // State management
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [selectedAssuranceTypes, setSelectedAssuranceTypes] = useState([]);
  const [passportPhoto, setPassportPhoto] = useState(null);
  const [passportPhotoError, setPassportPhotoError] = useState('');
  const [selectedSupportingFiles, setSelectedSupportingFiles] = useState([]);
  const [supportingFileErrors, setSupportingFileErrors] = useState('');

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors: hookFormErrors },
  } = useForm({
    mode: 'onTouched',
  });

  // Watch fields for conditional rendering
  const hasOtherAssurances = watch('hasOtherAssurances');
  const declarationAgreed = watch('declarationAgreed');
  const paymentMethod = watch('paymentMethod');

  // Handle assurance type changes
  const handleAssuranceTypeChange = (e) => {
    const value = e.target.value;
    setSelectedAssuranceTypes((prev) =>
      e.target.checked ? [...prev, value] : prev.filter((type) => type !== value)
    );
  };

  // Sync assurance types with form
  useEffect(() => {
    setValue('typeOfAssurance', selectedAssuranceTypes.join(', '));
  }, [selectedAssuranceTypes, setValue]);

  // Handle passport photo upload
  const handlePassportPhotoChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setPassportPhotoError('Passport photo is too large (max 2MB).');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setPassportPhotoError('Only JPG and PNG images are allowed for passport photo.');
      return;
    }

    setPassportPhotoError('');
    setPassportPhoto(file);
  };

  // Handle supporting files upload
  const handleSupportingFileChange = (event) => {
    const files = Array.from(event.target.files);
    const currentErrors = [];
    const validFiles = files.filter((file) => {
      if (file.size > 5 * 1024 * 1024) {
        currentErrors.push(`File ${file.name} is too large (max 5MB).`);
        return false;
      }
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        currentErrors.push(`File ${file.name} has an unsupported type. Only JPG, PNG, PDF allowed.`);
        return false;
      }
      return true;
    });

    setSupportingFileErrors(currentErrors.join(' '));
    setSelectedSupportingFiles((prevFiles) => [...prevFiles, ...validFiles]);
    event.target.value = '';
  };

  // Remove supporting file
  const handleRemoveSupportingFile = (fileName) => {
    setSelectedSupportingFiles((prevFiles) => prevFiles.filter((file) => file.name !== fileName));
  };

  // Form validation
  const validateForm = (data) => {
    const errors = {};
    Object.entries(validationRules).forEach(([key, rule]) => {
      if (!data[key] && rule.required) {
        errors[key] = rule.required;
      }
    });
    if (selectedAssuranceTypes.length === 0) {
      errors.typeOfAssurance = 'At least one type of assurance is required.';
    }
    if (!passportPhoto) {
      errors.passportPhoto = 'Passport photograph is required.';
    }
    if (paymentMethod === 'online' && !data.email) {
      errors.email = 'Email is required for online payment.';
    }
    return errors;
  };

  // Form submission
  const handleFormSubmit = async (data) => {
    const validationErrors = validateForm(data);
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Prepare policy details JSON (identical to original)
    const policyDetails = {
      personal_info: {
        full_names: data.fullNames,
        title: data.title,
        place_of_birth: data.placeOfBirth,
        date_of_birth: data.dateOfBirth,
        age_next_birthday: data.ageNextBirthday,
        sex: data.sex,
        marital_status: data.maritalStatus,
      },
      contact_info: {
        postal_address: data.postalAddress,
        residential_address: data.residentialAddress,
        telephone: data.telephoneNo,
        gsm: data.gsm,
        email: data.email,
      },
      occupation_info: {
        occupation: data.occupation,
        employer_address: data.employerAddress,
      },
      assurance_details: {
        type: selectedAssuranceTypes,
        sum_assured: data.sumAssured,
        additional_benefit: data.additionalBenefit,
        commencement_date: data.commencementDate,
        duration: data.duration,
        premium_payable: data.premiumPayable,
        mode_of_payment: data.modeOfPayment,
      },
      beneficiary_info: {
        name: data.beneficiaryName,
        age: data.beneficiaryAge,
        relationship: data.beneficiaryRelationship,
        address: data.beneficiaryAddress,
      },
      medical_info: {
        has_other_assurances: data.hasOtherAssurances,
        other_assurances_details: data.otherAssurancesDetails,
        doctor_name: data.doctorName,
        doctor_address: data.doctorAddress,
        last_medical_treatment: data.lastMedicalTreatment,
      },
    };

    if (paymentMethod === 'online') {
      await initializePaystackPayment(data, policyDetails);
      return;
    }

    onSubmit(data, policyDetails, selectedSupportingFiles, passportPhoto, policyId);
  };

  // Initialize Paystack payment
  const initializePaystackPayment = async (formData, policyDetails) => {
    try {
      setPaymentProcessing(true);
      const amount = parseFloat(formData.premiumPayable) * 100;
      const metadata = {
        custom_fields: [
          { display_name: 'Proposal Data', variable_name: 'proposalData', value: JSON.stringify(formData) },
          { display_name: 'Policy Details', variable_name: 'policyDetails', value: JSON.stringify(policyDetails) },
          { display_name: 'Policy Type', variable_name: 'policyType', value: 'life_assurance' },
          { display_name: 'Assurance Types', variable_name: 'assuranceTypes', value: selectedAssuranceTypes.join(', ') },
          { display_name: 'Sum Assured', variable_name: 'sumAssured', value: formData.sumAssured || '' },
          { display_name: 'Premium', variable_name: 'premium', value: formData.premiumPayable || '' },
          { display_name: 'Product ID', variable_name: 'productId', value: productId || '' },
          { display_name: 'Cover ID', variable_name: 'coverId', value: coverId || '' },
        ],
      };

      const pathParts = typeof window !== 'undefined' ? window.location.pathname.split('/').filter((part) => part !== '') : [];
      const modulePath =
        pathParts[0] === 'dashboard' && pathParts.length > 1
          ? `/${pathParts[0]}/${pathParts[1]}`
          : pathParts[0] === 'dashboard'
          ? `/${pathParts[0]}`
          : '';

      const response = await axios.post(
        '/api/paystack/initialize',
        {
          email: formData.email,
          amount,
          callback_url: `${window.location.origin}${modulePath}/callback-life`,
          metadata,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );

      if (response.data.success) {
        window.location.href = response.data.data.authorization_url;
      } else {
        throw new Error('Failed to initialize payment');
      }
    } catch (error) {
      console.error('Error initializing Paystack:', error.response?.data || error.message);
      alert('Failed to initialize payment. Please try again.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  return (
    <DashboardAgent>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="life-assurance-form container-fluid">
        {/* Header Section */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-primary text-white py-3">
            <h5 className="mb-0">LIFE ASSURANCE PROPOSAL FORM</h5>
            <small className="opacity-75">PART A (TO BE COMPLETED FULLY AND IN BLOCK LETTERS)</small>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-4">
                <label htmlFor="appNo" className="form-label fw-bold">APP NO:</label>
                <input
                  type="text"
                  id="appNo"
                  className="form-control form-control-sm"
                  {...register('appNo')}
                  defaultValue="12/2008 | 12685"
                  readOnly
                  aria-describedby="appNoHelp"
                />
                <small id="appNoHelp" className="form-text text-muted">Auto-generated application number</small>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Personal Information</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-8">
                <label htmlFor="fullNames" className="form-label">1. FULL NAMES (SURNAME FIRST)</label>
                <input
                  type="text"
                  id="fullNames"
                  className={`form-control form-control-sm ${formErrors.fullNames || hookFormErrors.fullNames ? 'is-invalid' : ''}`}
                  {...register('fullNames')}
                  aria-describedby="fullNamesError"
                />
                {(formErrors.fullNames || hookFormErrors.fullNames) && (
                  <div id="fullNamesError" className="invalid-feedback">{formErrors.fullNames || hookFormErrors.fullNames?.message}</div>
                )}
              </div>
              <div className="col-md-4">
                <label htmlFor="title" className="form-label">State Title</label>
                <select
                  id="title"
                  className={`form-select form-select-sm ${formErrors.title || hookFormErrors.title ? 'is-invalid' : ''}`}
                  {...register('title')}
                  aria-describedby="titleError"
                >
                  <option value="">Select Title</option>
                  <option value="Mr">Mr</option>
                  <option value="Mrs">Mrs</option>
                  <option value="Miss">Miss</option>
                  <option value="Dr">Dr</option>
                  <option value="Prof">Prof</option>
                </select>
                {(formErrors.title || hookFormErrors.title) && (
                  <div id="titleError" className="invalid-feedback">{formErrors.title || hookFormErrors.title?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="placeOfBirth" className="form-label">2. PLACE OF BIRTH</label>
                <input
                  type="text"
                  id="placeOfBirth"
                  className={`form-control form-control-sm ${formErrors.placeOfBirth || hookFormErrors.placeOfBirth ? 'is-invalid' : ''}`}
                  {...register('placeOfBirth')}
                  aria-describedby="placeOfBirthError"
                />
                {(formErrors.placeOfBirth || hookFormErrors.placeOfBirth) && (
                  <div id="placeOfBirthError" className="invalid-feedback">{formErrors.placeOfBirth || hookFormErrors.placeOfBirth?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="dateOfBirth" className="form-label">DATE OF BIRTH</label>
                <input
                  type="date"
                  id="dateOfBirth"
                  className={`form-control form-control-sm ${formErrors.dateOfBirth || hookFormErrors.dateOfBirth ? 'is-invalid' : ''}`}
                  {...register('dateOfBirth')}
                  aria-describedby="dateOfBirthError"
                />
                {(formErrors.dateOfBirth || hookFormErrors.dateOfBirth) && (
                  <div id="dateOfBirthError" className="invalid-feedback">{formErrors.dateOfBirth || hookFormErrors.dateOfBirth?.message}</div>
                )}
              </div>
              <div className="col-md-3">
                <label htmlFor="ageNextBirthday" className="form-label">3. AGE NEXT BIRTHDAY</label>
                <input
                  type="number"
                  id="ageNextBirthday"
                  className={`form-control form-control-sm ${formErrors.ageNextBirthday || hookFormErrors.ageNextBirthday ? 'is-invalid' : ''}`}
                  {...register('ageNextBirthday')}
                  aria-describedby="ageNextBirthdayError"
                />
                {(formErrors.ageNextBirthday || hookFormErrors.ageNextBirthday) && (
                  <div id="ageNextBirthdayError" className="invalid-feedback">{formErrors.ageNextBirthday || hookFormErrors.ageNextBirthday?.message}</div>
                )}
              </div>
              <div className="col-md-3">
                <label htmlFor="sex" className="form-label">4. SEX</label>
                <select
                  id="sex"
                  className={`form-select form-select-sm ${formErrors.sex || hookFormErrors.sex ? 'is-invalid' : ''}`}
                  {...register('sex')}
                  aria-describedby="sexError"
                >
                  <option value="">Select Sex</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {(formErrors.sex || hookFormErrors.sex) && (
                  <div id="sexError" className="invalid-feedback">{formErrors.sex || hookFormErrors.sex?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="maritalStatus" className="form-label">5. MARITAL STATUS</label>
                <select
                  id="maritalStatus"
                  className={`form-select form-select-sm ${formErrors.maritalStatus || hookFormErrors.maritalStatus ? 'is-invalid' : ''}`}
                  {...register('maritalStatus')}
                  aria-describedby="maritalStatusError"
                >
                  <option value="">Select Status</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
                {(formErrors.maritalStatus || hookFormErrors.maritalStatus) && (
                  <div id="maritalStatusError" className="invalid-feedback">{formErrors.maritalStatus || hookFormErrors.maritalStatus?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Contact Information</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="postalAddress" className="form-label">6. POSTAL ADDRESS</label>
                <input
                  type="text"
                  id="postalAddress"
                  className={`form-control form-control-sm ${formErrors.postalAddress || hookFormErrors.postalAddress ? 'is-invalid' : ''}`}
                  {...register('postalAddress')}
                  aria-describedby="postalAddressError"
                />
                {(formErrors.postalAddress || hookFormErrors.postalAddress) && (
                  <div id="postalAddressError" className="invalid-feedback">{formErrors.postalAddress || hookFormErrors.postalAddress?.message}</div>
                )}
              </div>
              <div className="col-12">
                <label htmlFor="residentialAddress" className="form-label">7. RESIDENTIAL ADDRESS</label>
                <input
                  type="text"
                  id="residentialAddress"
                  className={`form-control form-control-sm ${formErrors.residentialAddress || hookFormErrors.residentialAddress ? 'is-invalid' : ''}`}
                  {...register('residentialAddress')}
                  aria-describedby="residentialAddressError"
                />
                {(formErrors.residentialAddress || hookFormErrors.residentialAddress) && (
                  <div id="residentialAddressError" className="invalid-feedback">{formErrors.residentialAddress || hookFormErrors.residentialAddress?.message}</div>
                )}
              </div>
              <div className="col-md-4">
                <label htmlFor="telephoneNo" className="form-label">8. TEL. NO</label>
                <input
                  type="tel"
                  id="telephoneNo"
                  className={`form-control form-control-sm ${formErrors.telephoneNo || hookFormErrors.telephoneNo ? 'is-invalid' : ''}`}
                  {...register('telephoneNo')}
                  aria-describedby="telephoneNoError"
                />
                {(formErrors.telephoneNo || hookFormErrors.telephoneNo) && (
                  <div id="telephoneNoError" className="invalid-feedback">{formErrors.telephoneNo || hookFormErrors.telephoneNo?.message}</div>
                )}
              </div>
              <div className="col-md-4">
                <label htmlFor="gsm" className="form-label">GSM</label>
                <input
                  type="tel"
                  id="gsm"
                  className="form-control form-control-sm"
                  {...register('gsm')}
                  aria-describedby="gsmHelp"
                />
                <small id="gsmHelp" className="form-text text-muted">Optional mobile number</small>
              </div>
              <div className="col-md-4">
                <label htmlFor="email" className="form-label">E-MAIL</label>
                <input
                  type="email"
                  id="email"
                  className={`form-control form-control-sm ${formErrors.email || hookFormErrors.email ? 'is-invalid' : ''}`}
                  {...register('email')}
                  aria-describedby="emailError"
                />
                {(formErrors.email || hookFormErrors.email) && (
                  <div id="emailError" className="invalid-feedback">{formErrors.email || hookFormErrors.email?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Occupation Information */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Occupation Information</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="occupation" className="form-label">9. EXACT OCCUPATION</label>
                <input
                  type="text"
                  id="occupation"
                  className={`form-control form-control-sm ${formErrors.occupation || hookFormErrors.occupation ? 'is-invalid' : ''}`}
                  {...register('occupation')}
                  aria-describedby="occupationError"
                />
                {(formErrors.occupation || hookFormErrors.occupation) && (
                  <div id="occupationError" className="invalid-feedback">{formErrors.occupation || hookFormErrors.occupation?.message}</div>
                )}
              </div>
              <div className="col-12">
                <label htmlFor="employerAddress" className="form-label">10. ADDRESS OF YOUR EMPLOYER</label>
                <textarea
                  id="employerAddress"
                  className={`form-control form-control-sm ${formErrors.employerAddress || hookFormErrors.employerAddress ? 'is-invalid' : ''}`}
                  rows="2"
                  {...register('employerAddress')}
                  placeholder="If self-employed, describe business activities"
                  aria-describedby="employerAddressError"
                ></textarea>
                {(formErrors.employerAddress || hookFormErrors.employerAddress) && (
                  <div id="employerAddressError" className="invalid-feedback">{formErrors.employerAddress || hookFormErrors.employerAddress?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Assurance Details */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Assurance Details</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">11. TYPE OF ASSURANCE</label>
                <div className={`border rounded p-3 ${formErrors.typeOfAssurance ? 'border-danger' : 'border-light'}`}>
                  <div className="row">
                    {assuranceTypes.map((type) => (
                      <div key={type.id} className="col-md-6 mb-2">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`assuranceType-${type.id}`}
                            value={type.name}
                            onChange={handleAssuranceTypeChange}
                            aria-describedby="typeOfAssuranceError"
                          />
                          <label className="form-check-label" htmlFor={`assuranceType-${type.id}`}>
                            {type.name}
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {formErrors.typeOfAssurance && (
                  <div id="typeOfAssuranceError" className="text-danger small">{formErrors.typeOfAssurance}</div>
                )}
                <input type="hidden" {...register('typeOfAssurance')} />
              </div>
              <div className="col-md-6">
                <label htmlFor="sumAssured" className="form-label">12. SUM ASSURED (₦)</label>
                <input
                  type="number"
                  id="sumAssured"
                  className={`form-control form-control-sm ${formErrors.sumAssured || hookFormErrors.sumAssured ? 'is-invalid' : ''}`}
                  {...register('sumAssured')}
                  aria-describedby="sumAssuredError"
                />
                {(formErrors.sumAssured || hookFormErrors.sumAssured) && (
                  <div id="sumAssuredError" className="invalid-feedback">{formErrors.sumAssured || hookFormErrors.sumAssured?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="additionalBenefit" className="form-label">13. ADDITIONAL BENEFIT</label>
                <input
                  type="text"
                  id="additionalBenefit"
                  className="form-control form-control-sm"
                  {...register('additionalBenefit')}
                  aria-describedby="additionalBenefitHelp"
                />
                <small id="additionalBenefitHelp" className="form-text text-muted">Optional additional benefits</small>
              </div>
              <div className="col-md-6">
                <label htmlFor="commencementDate" className="form-label">14. a) COMMENCEMENT DATE</label>
                <input
                  type="date"
                  id="commencementDate"
                  className={`form-control form-control-sm ${formErrors.commencementDate || hookFormErrors.commencementDate ? 'is-invalid' : ''}`}
                  {...register('commencementDate')}
                  aria-describedby="commencementDateError"
                />
                {(formErrors.commencementDate || hookFormErrors.commencementDate) && (
                  <div id="commencementDateError" className="invalid-feedback">{formErrors.commencementDate || hookFormErrors.commencementDate?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="duration" className="form-label">14. b) DURATION (YEARS)</label>
                <input
                  type="number"
                  id="duration"
                  className={`form-control form-control-sm ${formErrors.duration || hookFormErrors.duration ? 'is-invalid' : ''}`}
                  {...register('duration')}
                  aria-describedby="durationError"
                />
                {(formErrors.duration || hookFormErrors.duration) && (
                  <div id="durationError" className="invalid-feedback">{formErrors.duration || hookFormErrors.duration?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="premiumPayable" className="form-label">15. PREMIUM PAYABLE (₦)</label>
                <input
                  type="number"
                  id="premiumPayable"
                  className={`form-control form-control-sm ${formErrors.premiumPayable || hookFormErrors.premiumPayable ? 'is-invalid' : ''}`}
                  {...register('premiumPayable')}
                  aria-describedby="premiumPayableError"
                />
                {(formErrors.premiumPayable || hookFormErrors.premiumPayable) && (
                  <div id="premiumPayableError" className="invalid-feedback">{formErrors.premiumPayable || hookFormErrors.premiumPayable?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label className="form-label">16. MODE OF PAYMENT</label>
                <select
                  id="modeOfPayment"
                  className={`form-select form-select-sm ${formErrors.modeOfPayment || hookFormErrors.modeOfPayment ? 'is-invalid' : ''}`}
                  {...register('modeOfPayment')}
                  aria-describedby="modeOfPaymentError"
                >
                  <option value="">Select Mode</option>
                  <option value="Yearly">Yearly</option>
                  <option value="Half-Yearly">Half-Yearly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Monthly">Monthly</option>
                </select>
                {(formErrors.modeOfPayment || hookFormErrors.modeOfPayment) && (
                  <div id="modeOfPaymentError" className="invalid-feedback">{formErrors.modeOfPayment || hookFormErrors.modeOfPayment?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Beneficiary Information */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Beneficiary Information</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="beneficiaryName" className="form-label">FULL NAMES</label>
                <input
                  type="text"
                  id="beneficiaryName"
                  className={`form-control form-control-sm ${formErrors.beneficiaryName || hookFormErrors.beneficiaryName ? 'is-invalid' : ''}`}
                  {...register('beneficiaryName')}
                  aria-describedby="beneficiaryNameError"
                />
                {(formErrors.beneficiaryName || hookFormErrors.beneficiaryName) && (
                  <div id="beneficiaryNameError" className="invalid-feedback">{formErrors.beneficiaryName || hookFormErrors.beneficiaryName?.message}</div>
                )}
              </div>
              <div className="col-md-2">
                <label htmlFor="beneficiaryAge" className="form-label">AGE</label>
                <input
                  type="number"
                  id="beneficiaryAge"
                  className={`form-control form-control-sm ${formErrors.beneficiaryAge || hookFormErrors.beneficiaryAge ? 'is-invalid' : ''}`}
                  {...register('beneficiaryAge')}
                  aria-describedby="beneficiaryAgeError"
                />
                {(formErrors.beneficiaryAge || hookFormErrors.beneficiaryAge) && (
                  <div id="beneficiaryAgeError" className="invalid-feedback">{formErrors.beneficiaryAge || hookFormErrors.beneficiaryAge?.message}</div>
                )}
              </div>
              <div className="col-md-3">
                <label htmlFor="beneficiaryRelationship" className="form-label">RELATIONSHIP</label>
                <input
                  type="text"
                  id="beneficiaryRelationship"
                  className={`form-control form-control-sm ${formErrors.beneficiaryRelationship || hookFormErrors.beneficiaryRelationship ? 'is-invalid' : ''}`}
                  {...register('beneficiaryRelationship')}
                  aria-describedby="beneficiaryRelationshipError"
                />
                {(formErrors.beneficiaryRelationship || hookFormErrors.beneficiaryRelationship) && (
                  <div id="beneficiaryRelationshipError" className="invalid-feedback">{formErrors.beneficiaryRelationship || hookFormErrors.beneficiaryRelationship?.message}</div>
                )}
              </div>
              <div className="col-md-3">
                <label htmlFor="beneficiaryAddress" className="form-label">ADDRESS (CONTACT)</label>
                <input
                  type="text"
                  id="beneficiaryAddress"
                  className={`form-control form-control-sm ${formErrors.beneficiaryAddress || hookFormErrors.beneficiaryAddress ? 'is-invalid' : ''}`}
                  {...register('beneficiaryAddress')}
                  aria-describedby="beneficiaryAddressError"
                />
                {(formErrors.beneficiaryAddress || hookFormErrors.beneficiaryAddress) && (
                  <div id="beneficiaryAddressError" className="invalid-feedback">{formErrors.beneficiaryAddress || hookFormErrors.beneficiaryAddress?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Medical Information */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Medical Information</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">18. a) DO YOU HAVE OTHER ASSURANCES ON YOUR LIFE?</label>
                <div className={`mb-2 ${formErrors.hasOtherAssurances ? 'border border-danger rounded p-2' : ''}`}>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      id="hasOtherAssurancesYes"
                      value="yes"
                      {...register('hasOtherAssurances')}
                      aria-describedby="hasOtherAssurancesError"
                    />
                    <label className="form-check-label" htmlFor="hasOtherAssurancesYes">
                      Yes
                    </label>
                  </div>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      id="hasOtherAssurancesNo"
                      value="no"
                      {...register('hasOtherAssurances')}
                      aria-describedby="hasOtherAssurancesError"
                    />
                    <label className="form-check-label" htmlFor="hasOtherAssurancesNo">
                      No
                    </label>
                  </div>
                </div>
                {formErrors.hasOtherAssurances && (
                  <div id="hasOtherAssurancesError" className="text-danger small">{formErrors.hasOtherAssurances}</div>
                )}
              </div>
              {hasOtherAssurances === 'yes' && (
                <div className="col-12">
                  <label htmlFor="otherAssurancesDetails" className="form-label">Details of other assurances</label>
                  <textarea
                    id="otherAssurancesDetails"
                    className="form-control form-control-sm"
                    rows="2"
                    {...register('otherAssurancesDetails')}
                    aria-describedby="otherAssurancesDetailsHelp"
                  ></textarea>
                  <small id="otherAssurancesDetailsHelp" className="form-text text-muted">Provide details of other assurances</small>
                </div>
              )}
              <div className="col-md-6">
                <label htmlFor="doctorName" className="form-label">19. a) DOCTORS NAME</label>
                <input
                  type="text"
                  id="doctorName"
                  className={`form-control form-control-sm ${formErrors.doctorName || hookFormErrors.doctorName ? 'is-invalid' : ''}`}
                  {...register('doctorName')}
                  aria-describedby="doctorNameError"
                />
                {(formErrors.doctorName || hookFormErrors.doctorName) && (
                  <div id="doctorNameError" className="invalid-feedback">{formErrors.doctorName || hookFormErrors.doctorName?.message}</div>
                )}
              </div>
              <div className="col-md-6">
                <label htmlFor="doctorAddress" className="form-label">DOCTORS ADDRESS</label>
                <input
                  type="text"
                  id="doctorAddress"
                  className={`form-control form-control-sm ${formErrors.doctorAddress || hookFormErrors.doctorAddress ? 'is-invalid' : ''}`}
                  {...register('doctorAddress')}
                  aria-describedby="doctorAddressError"
                />
                {(formErrors.doctorAddress || hookFormErrors.doctorAddress) && (
                  <div id="doctorAddressError" className="invalid-feedback">{formErrors.doctorAddress || hookFormErrors.doctorAddress?.message}</div>
                )}
              </div>
              <div className="col-12">
                <label htmlFor="lastMedicalTreatment" className="form-label">20. b) LAST MEDICAL TREATMENT & REASON</label>
                <textarea
                  id="lastMedicalTreatment"
                  className={`form-control form-control-sm ${formErrors.lastMedicalTreatment || hookFormErrors.lastMedicalTreatment ? 'is-invalid' : ''}`}
                  rows="2"
                  {...register('lastMedicalTreatment')}
                  aria-describedby="lastMedicalTreatmentError"
                ></textarea>
                {(formErrors.lastMedicalTreatment || hookFormErrors.lastMedicalTreatment) && (
                  <div id="lastMedicalTreatmentError" className="invalid-feedback">{formErrors.lastMedicalTreatment || hookFormErrors.lastMedicalTreatment?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Passport Photograph */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Passport Photograph</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="passportPhoto" className="form-label">Please affix recent passport photograph</label>
                <input
                  type="file"
                  id="passportPhoto"
                  className={`form-control form-control-sm ${passportPhotoError || formErrors.passportPhoto || hookFormErrors.passportPhoto ? 'is-invalid' : ''}`}
                  onChange={handlePassportPhotoChange}
                  accept="image/jpeg,image/png"
                  aria-describedby="passportPhotoError"
                />
                {(passportPhotoError || formErrors.passportPhoto || hookFormErrors.passportPhoto) && (
                  <div id="passportPhotoError" className="invalid-feedback d-block">
                    {passportPhotoError || formErrors.passportPhoto || hookFormErrors.passportPhoto?.message}
                  </div>
                )}
                {passportPhoto && (
                  <div className="mt-2">
                    <span className="badge bg-primary me-2 mb-2">{passportPhoto.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Supporting Documents */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Supporting Documents</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="supportingFiles" className="form-label">
                  Upload Supporting Documents (proof of age, medical reports, etc.)
                  <small className="text-muted d-block">Max 5MB per file. Accepted: JPG, PNG, PDF.</small>
                </label>
                <input
                  type="file"
                  id="supportingFiles"
                  className={`form-control form-control-sm ${supportingFileErrors ? 'is-invalid' : ''}`}
                  onChange={handleSupportingFileChange}
                  multiple
                  accept="image/jpeg,image/png,application/pdf"
                  aria-describedby="supportingFilesError"
                />
                {supportingFileErrors && <div id="supportingFilesError" className="invalid-feedback d-block">{supportingFileErrors}</div>}
                <div className="mt-2">
                  {selectedSupportingFiles.map((file, index) => (
                    <span key={index} className="badge bg-primary me-2 mb-2">
                      {file.name}
                      <button
                        type="button"
                        className="btn-close btn-close-white ms-1"
                        aria-label="Remove"
                        onClick={() => handleRemoveSupportingFile(file.name)}
                      ></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Payment Method</h6>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Select Payment Method:</label>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    id="paymentOnline"
                    value="online"
                    {...register('paymentMethod')}
                    aria-describedby="paymentMethodError"
                  />
                  <label className="form-check-label" htmlFor="paymentOnline">
                    Online Payment (Paystack)
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    id="paymentOffline"
                    value="offline"
                    {...register('paymentMethod')}
                    aria-describedby="paymentMethodError"
                  />
                  <label className="form-check-label" htmlFor="paymentOffline">
                    Offline Payment
                  </label>
                </div>
                {(formErrors.paymentMethod || hookFormErrors.paymentMethod) && (
                  <div id="paymentMethodError" className="text-danger small">{formErrors.paymentMethod || hookFormErrors.paymentMethod?.message}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Declaration */}
        <div className="card mb-4 shadow-sm">
          <div className="card-header bg-light py-2">
            <h6 className="mb-0">Declaration</h6>
          </div>
          <div className="card-body">
            <div className="form-check">
              <input
                className={`form-check-input ${formErrors.declarationAgreed || hookFormErrors.declarationAgreed ? 'is-invalid' : ''}`}
                type="checkbox"
                id="declarationAgreed"
                {...register('declarationAgreed')}
                aria-describedby="declarationAgreedError"
              />
              <label className="form-check-label" htmlFor="declarationAgreed">
                I declare that the information given above is true and complete to the best of my knowledge and belief.
                I understand that any false or misleading information may invalidate my policy.
              </label>
              {(formErrors.declarationAgreed || hookFormErrors.declarationAgreed) && (
                <div id="declarationAgreedError" className="invalid-feedback d-block">{formErrors.declarationAgreed || hookFormErrors.declarationAgreed?.message}</div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="d-grid gap-2 mt-4">
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading || isSubmitting || paymentProcessing}
            aria-disabled={loading || isSubmitting || paymentProcessing}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Loading...
              </>
            ) : paymentProcessing ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Processing Payment...
              </>
            ) : isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Submitting Proposal...
              </>
            ) : (
              'Submit Life Assurance Proposal'
            )}
          </button>
        </div>
      </form>
    </DashboardAgent>
  );
};

export default LifeAssuranceProposalForm;