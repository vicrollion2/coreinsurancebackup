import DashboardAgent from '@components/layoutagents';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { API_BASE_URL } from '@utils/api';
// Removed: import Modal from '@components/modal'; // No longer needed as we're using a Bootstrap div modal directly

const MyProfileUpdate = () => {
    const router = useRouter();
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        address: '',
        agent_code:'',
        referral_code: '',
    });
    const [initialReferralCode, setInitialReferralCode] = useState('');

    const [modalState, setModalState] = useState({
        showModal: false,
        isSuccess: false,
        message: '',
    });

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (!storedToken) {
            console.log('No token found, redirecting to login.');
            router.push('/auth/login');
        } else {
            setToken(storedToken);
            console.log('Token found and set.');
        }
    }, [router]);

    const fetchUserData = useCallback(async () => {
        if (!token) {
            console.log('fetchUserData: No token available yet. Skipping fetch.');
            return;
        }

        console.log('fetchUserData: Initiating data fetch. Setting loading to true.');
        setLoading(true); // Ensure loading is true while fetching

        try {
            console.log(`fetchUserData: Fetching from ${API_BASE_URL}/admin/users/me with token.`);
            const response = await fetch(`${API_BASE_URL}/admin/users/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const errorText = await response.text(); // Get the raw response text for better debugging
                console.error(`fetchUserData: API response not OK (${response.status}):`, errorText);
                throw new Error(`Failed to fetch user data: ${response.status} ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();
            console.log('fetchUserData: Received raw API response for /me:', data);

            // Ensure the user object exists at data.data
            const user = data.data;
            if (!user) {
                console.error('fetchUserData: "data.data" is missing or null in the API response:', data);
                throw new Error('User data is malformed in the API response.');
            }

            console.log('fetchUserData: Extracted user object:', user);

            // Update state, ensuring fallbacks for potentially missing fields
            setUserData({
                firstName: user.firstname || '',
                lastName: user.lastname || '',
                phone: user.phone || '',
                email: user.email || '',
                address: user.address || '',
                agent_code: user.agent_code || '',
                referral_code: user.referral_code || '', // Direct access, as confirmed
            });
            setInitialReferralCode(user.referral_code || ''); // Direct access, as confirmed

            console.log('fetchUserData: User data states updated successfully.');

        } catch (error) {
            console.error('fetchUserData: An error occurred during data fetch or state update:', error);
            setModalState({
                showModal: true,
                isSuccess: false,
                message: `Error loading user data: ${error.message}`,
            });
        } finally {
            console.log('fetchUserData: Finally block executed. Setting loading to false.');
            setLoading(false); // This MUST run to turn off the loading spinner
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            console.log('useEffect: Token available, calling fetchUserData.');
            fetchUserData();
        }
    }, [token, fetchUserData]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('handleSubmit: Form submission started. Setting loading to true.');
        setLoading(true); // Keep this here to show loading immediately on submit

        try {
            console.log('handleSubmit: Sending PUT request to update profile...');
            const response = await fetch(`${API_BASE_URL}/admin/agents/update-profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    address: userData.address,
                    referral_code: userData.referral_code || null,
                }),
            });

            const result = await response.json();
            console.log('handleSubmit: Update API response:', result);

            if (!response.ok) {
                console.error('handleSubmit: Update failed, API response not OK:', response.status, result);
                throw new Error(result.message || 'Failed to update profile.');
            }

            console.log('handleSubmit: Profile update successful. Setting success modal.');
            setModalState({
                showModal: true,
                isSuccess: true,
                message: 'Profile updated successfully!',
            });

            console.log('handleSubmit: Calling fetchUserData to refresh UI with latest data.');
            await fetchUserData(); // Re-fetch the data to refresh the UI
            console.log('handleSubmit: fetchUserData completed after update.');

        } catch (error) {
            console.error('handleSubmit: An error occurred during profile update:', error);
            setModalState({
                showModal: true,
                isSuccess: false,
                message: error.message || 'An error occurred during update.',
            });
            setLoading(false); // Ensure loading is turned off if the update API call itself fails
        } finally {
            // Note: setLoading(false) is intentionally *not* here because fetchUserData's finally handles it
            // if fetchUserData is called successfully. If the initial PUT fails, the catch block above handles it.
            console.log('handleSubmit: Finally block finished.');
        }
    };

    const closeModal = () => {
        console.log('closeModal: Closing modal.');
        setModalState({
            showModal: false,
            isSuccess: false,
            message: '',
        });
    };

    if (loading) {
        console.log('Rendering loading state...');
        return (
            <DashboardAgent>
                <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
                    <p className="mt-4 text-lg font-semibold text-gray-700">Loading profile data...</p>
                </div>
            </DashboardAgent>
        );
    }

    console.log('Rendering main profile form. Current userData:', userData);
    return (
        <DashboardAgent>
            <div className="content-wrapper">
                <div className="container-xxl flex-grow-1 container-p-y">
                    <h2 className="mb-4 font-bold text-xl">My Profile Settings</h2>

                    <div className="card shadow-lg rounded-lg p-4">
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3 mb-4">
                                {/* First Name - Editable */}
                                <div className="col-12 col-md-6">
                                    <div className="form-floating form-floating-outline">
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="firstName"
                                            name="firstName"
                                            value={userData.firstName}
                                            onChange={handleInputChange}
                                        />
                                        <label htmlFor="firstName">First Name</label>
                                    </div>
                                </div>
                                {/* Last Name - Editable */}
                                <div className="col-12 col-md-6">
                                    <div className="form-floating form-floating-outline">
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="lastName"
                                            name="lastName"
                                            value={userData.lastName}
                                            onChange={handleInputChange}
                                        />
                                        <label htmlFor="lastName">Last Name</label>
                                    </div>
                                </div>
                            </div>

                            <div className="row g-3 mb-4">
                                {/* Phone - Uneditable */}
                                <div className="col-12 col-md-6">
                                    <div className="form-floating form-floating-outline">
                                        <input
                                            type="tel"
                                            className="form-control"
                                            id="phone"
                                            name="phone"
                                            value={userData.phone}
                                            readOnly
                                            disabled
                                        />
                                        <label htmlFor="phone">Phone Number</label>
                                    </div>
                                </div>
                                {/* Email - Uneditable */}
                                <div className="col-12 col-md-6">
                                    <div className="form-floating form-floating-outline">
                                        <input
                                            type="email"
                                            className="form-control"
                                            id="email"
                                            name="email"
                                            value={userData.email}
                                            readOnly
                                            disabled
                                        />
                                        <label htmlFor="email">Email Address</label>
                                    </div>
                                </div>
                            </div>

                            {/* Address - Editable */}
                            <div className="mb-4">
                                <div className="form-floating form-floating-outline">
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="address"
                                        name="address"
                                        placeholder="Enter address"
                                        value={userData.address}
                                        onChange={handleInputChange}
                                        required
                                    />
                                    <label htmlFor="address">Address</label>
                                </div>
                            </div>


                            <div className="mb-4">
                                    <div className="form-floating form-floating-outline">
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="agent_code"
                                            name="agent_code"
                                            value={userData.agent_code}
                                            readOnly
                                            disabled
                                        />
                                        <label htmlFor="Agent Code">Agent Code</label>
                                    </div>
                                </div>

                            {/* Referral Code - Conditional Editability */}
                            <div className="mb-4">
                                <div className="form-floating form-floating-outline">
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="referral_code"
                                        name="referral_code"
                                        placeholder="Enter referral code"
                                        value={userData.referral_code}
                                        onChange={handleInputChange}
                                        readOnly={!!initialReferralCode}
                                        disabled={!!initialReferralCode}
                                    />
                                    <label htmlFor="referral_code">
                                        Referral Code {initialReferralCode ? '' : '(optional)'}
                                    </label>
                                </div>
                                {!!initialReferralCode && (
                                    <small className="text-muted mt-1 d-block">
                                        Referral code cannot be changed once set.
                                    </small>
                                )}
                            </div>

                            <div className="d-grid gap-2">
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button type="button" className="btn btn-outline-secondary" onClick={() => router.back()}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Bootstrap Modal - Displayed based on modalState.showModal */}
            <div
                className={`modal fade ${modalState.showModal ? 'show' : ''}`}
                style={{ display: modalState.showModal ? 'block' : 'none' }}
                tabIndex="-1"
                role="dialog"
                aria-labelledby="profileUpdateModalLabel"
                aria-hidden={!modalState.showModal}
            >
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="profileUpdateModalLabel">
                                {modalState.isSuccess ? 'Success!' : 'Error!'}
                            </h5>
                            <button
                                type="button"
                                className="btn-close"
                                data-bs-dismiss="modal" // Bootstrap 5 dismiss attribute
                                aria-label="Close"
                                onClick={closeModal} // Ensure your React state is updated
                            ></button>
                        </div>
                        <div className="modal-body">
                            <p className={modalState.isSuccess ? 'text-success' : 'text-danger'}>
                                {modalState.message}
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className={`btn ${modalState.isSuccess ? 'btn-success' : 'btn-danger'}`}
                                data-bs-dismiss="modal" // Bootstrap 5 dismiss attribute
                                onClick={closeModal} // Ensure your React state is updated
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {/* Bootstrap Modal Backdrop - only show when modal is open */}
            {modalState.showModal && <div className="modal-backdrop fade show"></div>}
        </DashboardAgent>
    );
};

export default MyProfileUpdate;