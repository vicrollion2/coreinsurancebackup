import { useForm } from 'react-hook-form';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { API_BASE_URL } from '@utils/api';

const MotorClaimForm = ({ onSubmit, isSubmitting }) => {
  const router = useRouter();
  const { policyId } = router.query;

  // Manual validation state
  const [formErrors, setFormErrors] = useState({});

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control, // Keep control for potential future use or if any inputs still need it
    formState: { errors: hookFormErrors }, // Renamed to avoid conflict with manual formErrors
  } = useForm({
    // Removed zodResolver
    mode: 'onTouched',
  });

  // Log hook-form errors (primarily for debugging, less critical now)
  useEffect(() => {
    console.log("React Hook Form Errors:", hookFormErrors);
  }, [hookFormErrors]);

  const [selectedSupportingFiles, setSelectedSupportingFiles] = useState([]);
  const [supportingFileErrors, setSupportingFileErrors] = useState('');
  
  // Removed signatureFile and signatureFileError state

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const fetchedPolicyIdRef = useRef(null);

  // Watch fields for conditional rendering
  const driverHoldsLicense = watch('driverHoldsLicense');
  const driverRelationship = watch('driverRelationship');
  const ownerNotDrivingOwnsVehicle = watch('ownerNotDrivingOwnsVehicle');
  const policeWitnessed = watch('policeWitnessed');
  const currentPremiumPaid = watch('currentPremiumPaid');
  const declarationAgreed = watch('declarationAgreed'); // Watch the consent checkbox state

  // --- Data Fetching and Mapping Logic ---
  useEffect(() => {
    const fetchPolicyData = async () => {
      console.log('useEffect Triggered - policyId:', policyId, 'router.isReady:', router.isReady, 'fetchedPolicyIdRef.current:', fetchedPolicyIdRef.current);

      if (!router.isReady) {
        console.log('  fetchPolicyData: Router not ready. Aborting fetch.');
        setLoading(false);
        return;
      }
      if (!policyId) {
        console.log('  fetchPolicyData: policyId is undefined. Aborting fetch.');
        setLoading(false);
        return;
      }
      if (fetchedPolicyIdRef.current === policyId) {
        console.log('  fetchPolicyData: policyId already fetched. Aborting fetch.');
        setLoading(false);
        return;
      }

      console.log('  fetchPolicyData: Starting API call for policyId:', policyId);
      setLoading(true);
      setFetchError(null);

      const token = localStorage.getItem('token');
      if (!token) {
        setFetchError('Authentication token not found. Please log in.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/policy-purchases/${policyId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            setFetchError('Unauthorized: Please log in again.');
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
          }
          setLoading(false);
          return;
        }

        const apiData = await response.json();
        console.log('  API response received:', apiData);

        setValue('insuredName', `${apiData.user.firstname} ${apiData.user.lastname}`);
        setValue('telephoneNo', apiData.user.phone);
        setValue('insuredAddress', apiData.user.address);
        setValue('occupation', apiData.user.occupation);
        setValue('policyNo', apiData.policy_no);

        if (apiData.start_date) {
          setValue('lastPremiumPaymentDate', new Date(apiData.start_date).toISOString().split('T')[0]);
        }

        const policyDetails = JSON.parse(apiData.policy_details)[0];
        if (policyDetails) {
          setValue('vehicleMake', policyDetails.model);
          setValue('registeredLettersNumbers', policyDetails.registrationNo);
        }

        fetchedPolicyIdRef.current = policyId;

      } catch (error) {
        console.error('Error fetching policy data:', error);
        setFetchError(`Failed to load policy data. Error: ${error.message}`);
      } finally {
        console.log('  fetchPolicyData: Finally block. Setting loading(form) to false.');
        setLoading(false);
      }
    };

    if (router.isReady && policyId) {
      fetchPolicyData();
    }
  }, [policyId, router.isReady, setValue]);


  const handleSupportingFileChange = (event) => {
    const files = Array.from(event.target.files);
    let currentErrors = [];
    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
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
    setSelectedSupportingFiles(prevFiles => [...prevFiles, ...validFiles]);
    event.target.value = '';
  };

  const handleRemoveSupportingFile = (fileName) => {
    setSelectedSupportingFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
  };

  // Removed handleSignatureFileChange and related state/logic


  // --- MANUAL VALIDATION FUNCTION ---
  const validateForm = (data) => {
    const errors = {};

    // Example validations (adjust based on your actual schema requirements)
    if (!data.insuredName) errors.insuredName = 'Insured Name is required.';
    if (!data.telephoneNo) errors.telephoneNo = 'Telephone Number is required.';
    // Add more validation rules for other fields:
    if (!data.insuredAddress) errors.insuredAddress = 'Address is required.';
    if (!data.occupation) errors.occupation = 'Occupation is required.';
    if (!data.policyNo) errors.policyNo = 'Policy Number is required.';
    if (!data.lastPremiumPaymentDate) errors.lastPremiumPaymentDate = 'Last Premium Payment Date is required.';
    if (!data.vehicleMake) errors.vehicleMake = 'Vehicle Make is required.';
    if (!data.hpOrCc) errors.hpOrCc = 'HP or CC is required.';
    if (!data.registeredLettersNumbers) errors.registeredLettersNumbers = 'Registered Letters & Numbers are required.';
    if (!data.licenseCategory) errors.licenseCategory = 'License Category is required.';
    if (!data.vehiclePurpose) errors.vehiclePurpose = 'Vehicle Purpose is required.';
    if (!data.driverName) errors.driverName = 'Driver Name is required.';
    if (!data.driverAge) errors.driverAge = 'Driver Age is required.';
    if (data.driverAge && data.driverAge < 18) errors.driverAge = 'Driver must be at least 18 years old.';
    if (!data.driverAddress) errors.driverAddress = 'Driver Address is required.';
    if (!data.driverHoldsLicense) errors.driverHoldsLicense = 'Please state if driver holds a license.';
    if (data.driverHoldsLicense === 'yes') {
      if (!data.driverLicenseCategory) errors.driverLicenseCategory = 'Driver License Category is required.';
      if (!data.driverLicenseExpiry) errors.driverLicenseExpiry = 'Driver License Expiry Date is required.';
    }
    if (!data.driverConvicted) errors.driverConvicted = 'Please state if driver has been convicted.';
    if (!data.drivingDurationThisType) errors.drivingDurationThisType = 'Driving duration (this type) is required.';
    if (!data.drivingDurationOtherType) errors.drivingDurationOtherType = 'Driving duration (other type) is required.';
    if (!data.driverRelationship) errors.driverRelationship = 'Driver relationship is required.';
    if (data.driverRelationship === 'employee' && !data.employeeEmploymentDuration) {
      errors.employeeEmploymentDuration = 'Employee employment duration is required.';
    }
    if (data.driverRelationship === 'relative_friend' && data.ownerNotDrivingOwnsVehicle === 'yes' && !data.ownerNotDrivingInsurers) {
      errors.ownerNotDrivingInsurers = 'Insurers are required if owner not driving owns vehicle.';
    }
    if (!data.accidentDate) errors.accidentDate = 'Accident Date is required.';
    if (!data.accidentTime) errors.accidentTime = 'Accident Time is required.';
    if (!data.vehicleInUseWithPermission) errors.vehicleInUseWithPermission = 'Permission for vehicle use is required.';
    if (!data.exactLocation) errors.exactLocation = 'Exact Location is required.';
    if (!data.roadWeatherConditions) errors.roadWeatherConditions = 'Road and Weather Conditions are required.';
    if (!data.estimatedSpeed) errors.estimatedSpeed = 'Estimated Speed is required.';
    if (!data.hornSounded) errors.hornSounded = 'Horn sounded or warning given is required.';
    if (!data.atFault) errors.atFault = 'Who is at fault is required.';
    if (!data.fullDescription) errors.fullDescription = 'Full Description is required.';
    if (!data.declarationAgreed) {
      errors.declarationAgreed = 'You must agree to the declaration to submit the form.';
    }

    return errors;
  };

  const handleFormSubmit = (dataFromHookForm) => {
    console.log('MotorClaimForm: Internal handleFormSubmit (triggered by react-hook-form) STARTED.');
    console.log('MotorClaimForm: Data from useForm:', dataFromHookForm);

    const validationErrors = validateForm(dataFromHookForm);
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      console.log('MotorClaimForm: ❌ Manual validation failed. Errors:', validationErrors);
      // It will return here if there are errors, preventing onSubmit from being called.
      return;
    }

    console.log('MotorClaimForm: ✅ Manual validation passed.');
    const cleanedData = { ...dataFromHookForm };

    // Clean up data for conditionally hidden fields
    if (driverHoldsLicense === 'no') {
      delete cleanedData.driverLicenseCategory;
      delete cleanedData.driverLicenseExpiry;
    }
    if (driverRelationship !== 'employee') {
      delete cleanedData.employeeEmploymentDuration;
    }
    if (driverRelationship !== 'relative_friend' || ownerNotDrivingOwnsVehicle === 'no') {
      delete cleanedData.ownerNotDrivingInsurers;
    }
    if (policeWitnessed === 'yes') {
      delete cleanedData.policeReportedAuthority;
    }
    if (currentPremiumPaid === 'no') {
      delete cleanedData.premiumPaidWhenWho;
    }

    delete cleanedData.declarationAgreed;

    console.log('MotorClaimForm: About to call parent onSubmit prop...');
    onSubmit(cleanedData, selectedSupportingFiles, null, policyId); // Pass null for signatureFile
    console.log('MotorClaimForm: Parent onSubmit prop called. (Execution continues here)');
  };

  // --- Loading and Error Indicators ---
  if (!router.isReady) {
    return <div className="alert alert-info">Loading page...</div>;
  }

  if (loading) {
    return <div className="alert alert-info">Loading policy data for ID: {policyId}...</div>;
  }

  if (fetchError) {
    return <div className="alert alert-danger">{fetchError}</div>;
  }

  console.log("Form rendered");

  // --- Form JSX ---
  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="motor-claim-form">
      <p className="alert alert-info">
        <strong>Please note:</strong> Every question on this claim form must be answered and it is compulsory that the
        insured sign the form accordingly.
      </p>

      {/* Insured Details */}
      <h4 className="mt-4 mb-3">Insured Details (Pre-filled from Policy)</h4>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="insuredName" className="form-label">
            Name of Insured
          </label>
          <input
            type="text"
            id="insuredName"
            className={`form-control ${formErrors.insuredName ? 'is-invalid' : ''}`}
            {...register('insuredName')}
            readOnly
          />
          {formErrors.insuredName && <div className="invalid-feedback">{formErrors.insuredName}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="telephoneNo" className="form-label">
            Telephone No.
          </label>
          <input
            type="tel"
            id="telephoneNo"
            className={`form-control ${formErrors.telephoneNo ? 'is-invalid' : ''}`}
            {...register('telephoneNo')}
            readOnly
          />
          {formErrors.telephoneNo && <div className="invalid-feedback">{formErrors.telephoneNo}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="insuredAddress" className="form-label">
            Address
          </label>
          <input
            type="text"
            id="insuredAddress"
            className={`form-control ${formErrors.insuredAddress ? 'is-invalid' : ''}`}
            {...register('insuredAddress')}
            readOnly
          />
          {formErrors.insuredAddress && <div className="invalid-feedback">{formErrors.insuredAddress}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="occupation" className="form-label">
            Occupation
          </label>
          <input
            type="text"
            id="occupation"
            className={`form-control ${formErrors.occupation ? 'is-invalid' : ''}`}
            {...register('occupation')}
          />
          {formErrors.occupation && <div className="invalid-feedback">{formErrors.occupation}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="policyNo" className="form-label">
            Policy No.
          </label>
          <input
            type="text"
            id="policyNo"
            className={`form-control ${formErrors.policyNo ? 'is-invalid' : ''}`}
            {...register('policyNo')}
            readOnly
          />
          {formErrors.policyNo && <div className="invalid-feedback">{formErrors.policyNo}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="lastPremiumPaymentDate" className="form-label">
            Date of payment of last premium
          </label>
          <input
            type="date"
            id="lastPremiumPaymentDate"
            className={`form-control ${formErrors.lastPremiumPaymentDate ? 'is-invalid' : ''}`}
            {...register('lastPremiumPaymentDate')}
            readOnly
          />
          {formErrors.lastPremiumPaymentDate && <div className="invalid-feedback">{formErrors.lastPremiumPaymentDate}</div>}
        </div>
      </div>

      {/* Insured Vehicle Concerned in the Accident */}
      <h4 className="mt-5 mb-3">Insured Vehicle Concerned in the Accident</h4>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="vehicleMake" className="form-label">
            MAKE
          </label>
          <input
            type="text"
            id="vehicleMake"
            className={`form-control ${formErrors.vehicleMake ? 'is-invalid' : ''}`}
            {...register('vehicleMake')}
            readOnly
          />
          {formErrors.vehicleMake && <div className="invalid-feedback">{formErrors.vehicleMake}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="hpOrCc" className="form-label">
            HP OR CC
          </label>
          <input
            type="text"
            id="hpOrCc"
            className={`form-control ${formErrors.hpOrCc ? 'is-invalid' : ''}`}
            {...register('hpOrCc')}
          />
          {formErrors.hpOrCc && <div className="invalid-feedback">{formErrors.hpOrCc}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="registeredLettersNumbers" className="form-label">
            REGISTERED LETTERS & NUMBERS
          </label>
          <input
            type="text"
            id="registeredLettersNumbers"
            className={`form-control ${formErrors.registeredLettersNumbers ? 'is-invalid' : ''}`}
            {...register('registeredLettersNumbers')}
            readOnly
          />
          {formErrors.registeredLettersNumbers && <div className="invalid-feedback">{formErrors.registeredLettersNumbers}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="licenseCategory" className="form-label">
            WHAT CATEGORY OF LICENSE
          </label>
          <input
            type="text"
            id="licenseCategory"
            className={`form-control ${formErrors.licenseCategory ? 'is-invalid' : ''}`}
            {...register('licenseCategory')}
          />
          {formErrors.licenseCategory && <div className="invalid-feedback">{formErrors.licenseCategory}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="vehiclePurpose" className="form-label">
            PURPOSE(S) FOR WHICH THE VEHICLE WAS BEING USED AT THE TIME OF ACCIDENT
          </label>
          <input
            type="text"
            id="vehiclePurpose"
            className={`form-control ${formErrors.vehiclePurpose ? 'is-invalid' : ''}`}
            {...register('vehiclePurpose')}
          />
          {formErrors.vehiclePurpose && <div className="invalid-feedback">{formErrors.vehiclePurpose}</div>}
        </div>
      </div>

      {/* Driver */}
      <h4 className="mt-5 mb-3">Driver</h4>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="driverName" className="form-label">
            Name
          </label>
          <input
            type="text"
            id="driverName"
            className={`form-control ${formErrors.driverName ? 'is-invalid' : ''}`}
            {...register('driverName')}
          />
          {formErrors.driverName && <div className="invalid-feedback">{formErrors.driverName}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="driverAge" className="form-label">
            Age
          </label>
          <input
            type="number"
            id="driverAge"
            className={`form-control ${formErrors.driverAge ? 'is-invalid' : ''}`}
            {...register('driverAge')}
          />
          {formErrors.driverAge && <div className="invalid-feedback">{formErrors.driverAge}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="driverAddress" className="form-label">
            Address of person driving at time of incident
          </label>
          <input
            type="text"
            id="driverAddress"
            className={`form-control ${formErrors.driverAddress ? 'is-invalid' : ''}`}
            {...register('driverAddress')}
          />
          {formErrors.driverAddress && <div className="invalid-feedback">{formErrors.driverAddress}</div>}
        </div>
        <div className="col-md-4">
          <label className="form-label d-block">Does he/she hold a licence?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverHoldsLicense ? 'is-invalid' : ''}`}
              type="radio"
              id="driverHoldsLicenseYes"
              value="yes"
              {...register('driverHoldsLicense')}
            />
            <label className="form-check-label" htmlFor="driverHoldsLicenseYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverHoldsLicense ? 'is-invalid' : ''}`}
              type="radio"
              id="driverHoldsLicenseNo"
              value="no"
              {...register('driverHoldsLicense')}
            />
            <label className="form-check-label" htmlFor="driverHoldsLicenseNo">
              No
            </label>
          </div>
          {formErrors.driverHoldsLicense && <div className="text-danger small">{formErrors.driverHoldsLicense}</div>}
        </div>
        {driverHoldsLicense === 'yes' && (
          <>
            <div className="col-md-4">
              <label htmlFor="driverLicenseCategory" className="form-label">
                What category?
              </label>
              <input
                type="text"
                id="driverLicenseCategory"
                className={`form-control ${formErrors.driverLicenseCategory ? 'is-invalid' : ''}`}
                {...register('driverLicenseCategory')}
              />
              {formErrors.driverLicenseCategory && <div className="invalid-feedback">{formErrors.driverLicenseCategory}</div>}
            </div>
            <div className="col-md-4">
              <label htmlFor="driverLicenseExpiry" className="form-label">
                When does it expire?
              </label>
              <input
                type="date"
                id="driverLicenseExpiry"
                className={`form-control ${formErrors.driverLicenseExpiry ? 'is-invalid' : ''}`}
                {...register('driverLicenseExpiry')}
              />
              {formErrors.driverLicenseExpiry && <div className="invalid-feedback">{formErrors.driverLicenseExpiry}</div>}
            </div>
          </>
        )}
        <div className="col-md-12">
          <label className="form-label d-block">Has he/she been convicted of any motoring offence?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverConvicted ? 'is-invalid' : ''}`}
              type="radio"
              id="driverConvictedYes"
              value="yes"
              {...register('driverConvicted')}
            />
            <label className="form-check-label" htmlFor="driverConvictedYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverConvicted ? 'is-invalid' : ''}`}
              type="radio"
              id="driverConvictedNo"
              value="no"
              {...register('driverConvicted')}
            />
            <label className="form-check-label" htmlFor="driverConvictedNo">
              No
            </label>
          </div>
          {formErrors.driverConvicted && <div className="text-danger small">{formErrors.driverConvicted}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="drivingDurationThisType" className="form-label">
            How long has he/she been driving (a) this type of vehicle
          </label>
          <input
            type="text"
            id="drivingDurationThisType"
            className={`form-control ${formErrors.drivingDurationThisType ? 'is-invalid' : ''}`}
            {...register('drivingDurationThisType')}
          />
          {formErrors.drivingDurationThisType && <div className="invalid-feedback">{formErrors.drivingDurationThisType}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="drivingDurationOtherType" className="form-label">
            (b) Any other type of vehicle
          </label>
          <input
            type="text"
            id="drivingDurationOtherType"
            className={`form-control ${formErrors.drivingDurationOtherType ? 'is-invalid' : ''}`}
            {...register('drivingDurationOtherType')}
          />
          {formErrors.drivingDurationOtherType && <div className="invalid-feedback">{formErrors.drivingDurationOtherType}</div>}
        </div>
        <div className="col-12">
          <label className="form-label d-block">State whether the person driving at the time of accident is:</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverRelationship ? 'is-invalid' : ''}`}
              type="radio"
              id="driverRelationshipOwner"
              value="owner"
              {...register('driverRelationship')}
            />
            <label className="form-check-label" htmlFor="driverRelationshipOwner">
              (a) the owner
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverRelationship ? 'is-invalid' : ''}`}
              type="radio"
              id="driverRelationshipEmployee"
              value="employee"
              {...register('driverRelationship')}
            />
            <label className="form-check-label" htmlFor="driverRelationshipEmployee">
              (b) his employee
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.driverRelationship ? 'is-invalid' : ''}`}
              type="radio"
              id="driverRelationshipRelativeFriend"
              value="relative_friend"
              {...register('driverRelationship')}
            />
            <label className="form-check-label" htmlFor="driverRelationshipRelativeFriend">
              (C) relative or friend
            </label>
          </div>
          {formErrors.driverRelationship && <div className="text-danger small">{formErrors.driverRelationship}</div>}
        </div>
        {driverRelationship === 'employee' && (
          <div className="col-12">
            <label htmlFor="employeeEmploymentDuration" className="form-label">
              If employee, how long has he been in the employment?
            </label>
            <input
              type="text"
              id="employeeEmploymentDuration"
              className={`form-control ${formErrors.employeeEmploymentDuration ? 'is-invalid' : ''}`}
              {...register('employeeEmploymentDuration')}
            />
            {formErrors.employeeEmploymentDuration && <div className="invalid-feedback">{formErrors.employeeEmploymentDuration}</div>}
          </div>
        )}
        {driverRelationship === 'relative_friend' && (
          <>
            <div className="col-12">
              <label className="form-label d-block">
                If owner was not driving, state whether the person driving at the time of the accident owns a vehicle
                himself
              </label>
              <div className="form-check form-check-inline">
                <input
                  className={`form-check-input ${formErrors.ownerNotDrivingOwnsVehicle ? 'is-invalid' : ''}`}
                  type="radio"
                  id="ownerNotDrivingOwnsVehicleYes"
                  value="yes"
                  {...register('ownerNotDrivingOwnsVehicle')}
                />
                <label className="form-check-label" htmlFor="ownerNotDrivingOwnsVehicleYes">
                  Yes
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className={`form-check-input ${formErrors.ownerNotDrivingOwnsVehicle ? 'is-invalid' : ''}`}
                  type="radio"
                  id="ownerNotDrivingOwnsVehicleNo"
                  value="no"
                  {...register('ownerNotDrivingOwnsVehicle')}
                />
                <label className="form-check-label" htmlFor="ownerNotDrivingOwnsVehicleNo">
                  No
                </label>
              </div>
              {formErrors.ownerNotDrivingOwnsVehicle && <div className="text-danger small">{formErrors.ownerNotDrivingOwnsVehicle}</div>}
            </div>
            {ownerNotDrivingOwnsVehicle === 'yes' && (
              <div className="col-12">
                <label htmlFor="ownerNotDrivingInsurers" className="form-label">
                  If so, state name and address of insurers
                </label>
                <input
                  type="text"
                  id="ownerNotDrivingInsurers"
                  className={`form-control ${formErrors.ownerNotDrivingInsurers ? 'is-invalid' : ''}`}
                  {...register('ownerNotDrivingInsurers')}
                />
                {formErrors.ownerNotDrivingInsurers && <div className="invalid-feedback">{formErrors.ownerNotDrivingInsurers}</div>}
              </div>
            )}
          </>
        )}
      </div>

      {/* Circumstances of Loss */}
      <h4 className="mt-5 mb-3">Circumstances of Loss</h4>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="accidentDate" className="form-label">
            DATE
          </label>
          <input
            type="date"
            id="accidentDate"
            className={`form-control ${formErrors.accidentDate ? 'is-invalid' : ''}`}
            {...register('accidentDate')}
          />
          {formErrors.accidentDate && <div className="invalid-feedback">{formErrors.accidentDate}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="accidentTime" className="form-label">
            TIME
          </label>
          <input
            type="time"
            id="accidentTime"
            className={`form-control ${formErrors.accidentTime ? 'is-invalid' : ''}`}
            {...register('accidentTime')}
          />
          {formErrors.accidentTime && <div className="invalid-feedback">{formErrors.accidentTime}</div>}
        </div>
        <div className="col-12">
          <label className="form-label d-block">Was the vehicle in use with insured’s permission or authority</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.vehicleInUseWithPermission ? 'is-invalid' : ''}`}
              type="radio"
              id="vehiclePermissionYes"
              value="yes"
              {...register('vehicleInUseWithPermission')}
            />
            <label className="form-check-label" htmlFor="vehiclePermissionYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.vehicleInUseWithPermission ? 'is-invalid' : ''}`}
              type="radio"
              id="vehiclePermissionNo"
              value="no"
              {...register('vehicleInUseWithPermission')}
            />
            <label className="form-check-label" htmlFor="vehiclePermissionNo">
              No
            </label>
          </div>
          {formErrors.vehicleInUseWithPermission && <div className="text-danger small">{formErrors.vehicleInUseWithPermission}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="exactLocation" className="form-label">
            Exact location of incident
          </label>
          <input
            type="text"
            id="exactLocation"
            className={`form-control ${formErrors.exactLocation ? 'is-invalid' : ''}`}
            {...register('exactLocation')}
          />
          {formErrors.exactLocation && <div className="invalid-feedback">{formErrors.exactLocation}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="roadWeatherConditions" className="form-label">
            Road and Weather Conditions
          </label>
          <input
            type="text"
            id="roadWeatherConditions"
            className={`form-control ${formErrors.roadWeatherConditions ? 'is-invalid' : ''}`}
            {...register('roadWeatherConditions')}
          />
          {formErrors.roadWeatherConditions && <div className="invalid-feedback">{formErrors.roadWeatherConditions}</div>}
        </div>
        <div className="col-md-6">
          <label htmlFor="estimatedSpeed" className="form-label">
            Estimated speed of insured vehicle (m.p.h.)
          </label>
          <input
            type="number"
            step="0.1"
            id="estimatedSpeed"
            className={`form-control ${formErrors.estimatedSpeed ? 'is-invalid' : ''}`}
            {...register('estimatedSpeed')}
          />
          {formErrors.estimatedSpeed && <div className="invalid-feedback">{formErrors.estimatedSpeed}</div>}
        </div>
        <div className="col-md-6">
          <label className="form-label d-block">Was horn sounded or other warning given?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.hornSounded ? 'is-invalid' : ''}`}
              type="radio"
              id="hornSoundedYes"
              value="yes"
              {...register('hornSounded')}
            />
            <label className="form-check-label" htmlFor="hornSoundedYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.hornSounded ? 'is-invalid' : ''}`}
              type="radio"
              id="hornSoundedNo"
              value="no"
              {...register('hornSounded')}
            />
            <label className="form-check-label" htmlFor="hornSoundedNo">
              No
            </label>
          </div>
          {formErrors.hornSounded && <div className="text-danger small">{formErrors.hornSounded}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="atFault" className="form-label">
            Who do you consider at fault in the accident?
          </label>
          <input
            type="text"
            id="atFault"
            className={`form-control ${formErrors.atFault ? 'is-invalid' : ''}`}
            {...register('atFault')}
          />
          {formErrors.atFault && <div className="invalid-feedback">{formErrors.atFault}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="fullDescription" className="form-label">
            Full description (please continue on a separate sheet if necessary)
          </label>
          <textarea
            id="fullDescription"
            rows="5"
            className={`form-control ${formErrors.fullDescription ? 'is-invalid' : ''}`}
            {...register('fullDescription')}
          ></textarea>
          {formErrors.fullDescription && <div className="invalid-feedback">{formErrors.fullDescription}</div>}
        </div>
      </div>

      {/* Police Involvement */}
      <h4 className="mt-5 mb-3">Police Involvement</h4>
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label d-block">Was the accident witnessed by the police?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.policeWitnessed ? 'is-invalid' : ''}`}
              type="radio"
              id="policeWitnessedYes"
              value="yes"
              {...register('policeWitnessed')}
            />
            <label className="form-check-label" htmlFor="policeWitnessedYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.policeWitnessed ? 'is-invalid' : ''}`}
              type="radio"
              id="policeWitnessedNo"
              value="no"
              {...register('policeWitnessed')}
            />
            <label className="form-check-label" htmlFor="policeWitnessedNo">
              No
            </label>
          </div>
          {formErrors.policeWitnessed && <div className="text-danger small">{formErrors.policeWitnessed}</div>}
        </div>
        {policeWitnessed === 'no' && (
          <div className="col-12">
            <label htmlFor="policeReportedAuthority" className="form-label">
              If not, was it reported to any Police Authority? To whom and when?
            </label>
            <input
              type="text"
              id="policeReportedAuthority"
              className={`form-control ${formErrors.policeReportedAuthority ? 'is-invalid' : ''}`}
              {...register('policeReportedAuthority')}
            />
            {formErrors.policeReportedAuthority && <div className="invalid-feedback">{formErrors.policeReportedAuthority}</div>}
          </div>
        )}
      </div>

      {/* Damage to Insured Vehicle */}
      <h4 className="mt-5 mb-3">Damage to Insured Vehicle</h4>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="damageDescription" className="form-label">
            Description of damage to insured vehicle
          </label>
          <textarea
            id="damageDescription"
            rows="3"
            className={`form-control ${formErrors.damageDescription ? 'is-invalid' : ''}`}
            {...register('damageDescription')}
          ></textarea>
          {formErrors.damageDescription && <div className="invalid-feedback">{formErrors.damageDescription}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="vehicleLocationAfterAccident" className="form-label">
            Where is the vehicle now?
          </label>
          <input
            type="text"
            id="vehicleLocationAfterAccident"
            className={`form-control ${formErrors.vehicleLocationAfterAccident ? 'is-invalid' : ''}`}
            {...register('vehicleLocationAfterAccident')}
          />
          {formErrors.vehicleLocationAfterAccident && <div className="invalid-feedback">{formErrors.vehicleLocationAfterAccident}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="estimatedCostOfRepairs" className="form-label">
            Estimated cost of repairs, if known
          </label>
          <input
            type="number"
            step="0.01"
            id="estimatedCostOfRepairs"
            className={`form-control ${formErrors.estimatedCostOfRepairs ? 'is-invalid' : ''}`}
            {...register('estimatedCostOfRepairs')}
          />
          {formErrors.estimatedCostOfRepairs && <div className="invalid-feedback">{formErrors.estimatedCostOfRepairs}</div>}
        </div>
      </div>

      {/* Damage to Other Property (if any) */}
      <h4 className="mt-5 mb-3">Damage to Other Property (if any)</h4>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="otherPropertyDescription" className="form-label">
            Description of damage to other property
          </label>
          <textarea
            id="otherPropertyDescription"
            rows="3"
            className={`form-control ${formErrors.otherPropertyDescription ? 'is-invalid' : ''}`}
            {...register('otherPropertyDescription')}
          ></textarea>
          {formErrors.otherPropertyDescription && <div className="invalid-feedback">{formErrors.otherPropertyDescription}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="otherPropertyOwnerName" className="form-label">
            Name of Owner of Other Property
          </label>
          <input
            type="text"
            id="otherPropertyOwnerName"
            className={`form-control ${formErrors.otherPropertyOwnerName ? 'is-invalid' : ''}`}
            {...register('otherPropertyOwnerName')}
          />
          {formErrors.otherPropertyOwnerName && <div className="invalid-feedback">{formErrors.otherPropertyOwnerName}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="otherPropertyOwnerAddress" className="form-label">
            Address of Owner of Other Property
          </label>
          <input
            type="text"
            id="otherPropertyOwnerAddress"
            className={`form-control ${formErrors.otherPropertyOwnerAddress ? 'is-invalid' : ''}`}
            {...register('otherPropertyOwnerAddress')}
          />
          {formErrors.otherPropertyOwnerAddress && <div className="invalid-feedback">{formErrors.otherPropertyOwnerAddress}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="otherPropertyEstimatedCost" className="form-label">
            Estimated cost of repairs, if known
          </label>
          <input
            type="number"
            step="0.01"
            id="otherPropertyEstimatedCost"
            className={`form-control ${formErrors.otherPropertyEstimatedCost ? 'is-invalid' : ''}`}
            {...register('otherPropertyEstimatedCost')}
          />
          {formErrors.otherPropertyEstimatedCost && <div className="invalid-feedback">{formErrors.otherPropertyEstimatedCost}</div>}
        </div>
      </div>

      {/* Injuries (if any) */}
      <h4 className="mt-5 mb-3">Injuries (if any)</h4>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="injuredPersonsDetails" className="form-label">
            Names and addresses of all injured persons
          </label>
          <textarea
            id="injuredPersonsDetails"
            rows="3"
            className={`form-control ${formErrors.injuredPersonsDetails ? 'is-invalid' : ''}`}
            {...register('injuredPersonsDetails')}
          ></textarea>
          {formErrors.injuredPersonsDetails && <div className="invalid-feedback">{formErrors.injuredPersonsDetails}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="injuriesDescription" className="form-label">
            Description of injuries
          </label>
          <textarea
            id="injuriesDescription"
            rows="3"
            className={`form-control ${formErrors.injuriesDescription ? 'is-invalid' : ''}`}
            {...register('injuriesDescription')}
          ></textarea>
          {formErrors.injuriesDescription && <div className="invalid-feedback">{formErrors.injuriesDescription}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="injuredPersonsHospital" className="form-label">
            If taken to hospital, state name of hospital
          </label>
          <input
            type="text"
            id="injuredPersonsHospital"
            className={`form-control ${formErrors.injuredPersonsHospital ? 'is-invalid' : ''}`}
            {...register('injuredPersonsHospital')}
          />
          {formErrors.injuredPersonsHospital && <div className="invalid-feedback">{formErrors.injuredPersonsHospital}</div>}
        </div>
        <div className="col-12">
          <label htmlFor="injuredPersonsDoctor" className="form-label">
            Names and addresses of doctors attending
          </label>
          <input
            type="text"
            id="injuredPersonsDoctor"
            className={`form-control ${formErrors.injuredPersonsDoctor ? 'is-invalid' : ''}`}
            {...register('injuredPersonsDoctor')}
          />
          {formErrors.injuredPersonsDoctor && <div className="invalid-feedback">{formErrors.injuredPersonsDoctor}</div>}
        </div>
      </div>

      {/* Witnesses (if any) */}
      <h4 className="mt-5 mb-3">Witnesses (if any)</h4>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="witnessesDetails" className="form-label">
            Names and addresses of all independent witnesses
          </label>
          <textarea
            id="witnessesDetails"
            rows="3"
            className={`form-control ${formErrors.witnessesDetails ? 'is-invalid' : ''}`}
            {...register('witnessesDetails')}
          ></textarea>
          {formErrors.witnessesDetails && <div className="invalid-feedback">{formErrors.witnessesDetails}</div>}
        </div>
      </div>

      {/* Claims or Intimations of Claims */}
      <h4 className="mt-5 mb-3">Claims or Intimations of Claims</h4>
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label d-block">Have you or anyone on your behalf offered, promised, or paid anything in connection with this accident?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.paymentOffered ? 'is-invalid' : ''}`}
              type="radio"
              id="paymentOfferedYes"
              value="yes"
              {...register('paymentOffered')}
            />
            <label className="form-check-label" htmlFor="paymentOfferedYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.paymentOffered ? 'is-invalid' : ''}`}
              type="radio"
              id="paymentOfferedNo"
              value="no"
              {...register('paymentOffered')}
            />
            <label className="form-check-label" htmlFor="paymentOfferedNo">
              No
            </label>
          </div>
          {formErrors.paymentOffered && <div className="text-danger small">{formErrors.paymentOffered}</div>}
        </div>
        <div className="col-12">
          <label className="form-label d-block">Has any claim been made by a Third Party or intimation of a claim been received?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.thirdPartyClaimReceived ? 'is-invalid' : ''}`}
              type="radio"
              id="thirdPartyClaimReceivedYes"
              value="yes"
              {...register('thirdPartyClaimReceived')}
            />
            <label className="form-check-label" htmlFor="thirdPartyClaimReceivedYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.thirdPartyClaimReceived ? 'is-invalid' : ''}`}
              type="radio"
              id="thirdPartyClaimReceivedNo"
              value="no"
              {...register('thirdPartyClaimReceived')}
            />
            <label className="form-check-label" htmlFor="thirdPartyClaimReceivedNo">
              No
            </label>
          </div>
          {formErrors.thirdPartyClaimReceived && <div className="text-danger small">{formErrors.thirdPartyClaimReceived}</div>}
        </div>
        <div className="col-12">
          <label className="form-label d-block">Is current premium paid and receipt obtained?</label>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.currentPremiumPaid ? 'is-invalid' : ''}`}
              type="radio"
              id="currentPremiumPaidYes"
              value="yes"
              {...register('currentPremiumPaid')}
            />
            <label className="form-check-label" htmlFor="currentPremiumPaidYes">
              Yes
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              className={`form-check-input ${formErrors.currentPremiumPaid ? 'is-invalid' : ''}`}
              type="radio"
              id="currentPremiumPaidNo"
              value="no"
              {...register('currentPremiumPaid')}
            />
            <label className="form-check-label" htmlFor="currentPremiumPaidNo">
              No
            </label>
          </div>
          {formErrors.currentPremiumPaid && <div className="text-danger small">{formErrors.currentPremiumPaid}</div>}
        </div>
        {currentPremiumPaid === 'no' && (
          <div className="col-12">
            <label htmlFor="premiumPaidWhenWho" className="form-label">
              If not, when was it paid and by whom?
            </label>
            <input
              type="text"
              id="premiumPaidWhenWho"
              className={`form-control ${formErrors.premiumPaidWhenWho ? 'is-invalid' : ''}`}
              {...register('premiumPaidWhenWho')}
            />
            {formErrors.premiumPaidWhenWho && <div className="invalid-feedback">{formErrors.premiumPaidWhenWho}</div>}
          </div>
        )}
      </div>
 

      {/* Supporting Documents */}
      <h4 className="mt-5 mb-3">Supporting Documents</h4>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="supportingFiles" className="form-label">
            Upload Supporting Documents (e.g., photos of damage, police report, etc.)
            <small className="text-muted d-block">Max 5MB per file. Accepted: JPG, PNG, PDF.</small>
          </label>
          <input
            type="file"
            id="supportingFiles"
            className={`form-control ${supportingFileErrors ? 'is-invalid' : ''}`}
            onChange={handleSupportingFileChange}
            multiple
            accept="image/jpeg,image/png,application/pdf"
          />
          {supportingFileErrors && <div className="invalid-feedback d-block">{supportingFileErrors}</div>}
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

      {/* No signature upload section */}

      <div className="form-group mt-4">
  <div className="form-check">
    <input
      className={`form-check-input ${formErrors.declarationAgreed ? 'is-invalid' : ''}`}
      type="checkbox"
      id="declarationAgreed"
      {...register('declarationAgreed', { required: true })}
    />
    <label className="form-check-label" htmlFor="declarationAgreed">
      I declare that the information given above is true and complete to the best of my knowledge and belief.
    </label>
  </div>

  {formErrors.declarationAgreed && (
    <div className="invalid-feedback d-block">
      You must agree to the declaration before submitting.
    </div>
  )}
</div>

      <div className="d-grid gap-2 mt-4">
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={loading || isSubmitting}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              Loading Policy...
            </>
          ) : isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              Submitting Claim...
            </>
          ) : (
            'Submit Motor Accident Claim'
          )}
        </button>
      </div>
    </form>
  );
};

export default MotorClaimForm;