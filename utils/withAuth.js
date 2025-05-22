import { getToken, getUser, logout } from './auth';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const INACTIVITY_TIMEOUT = 3 * 60 * 1000; // 3 minutes in milliseconds

export function withAuth(Component) {
    return function AuthenticatedComponent(props) {
        const router = useRouter();
        const token = getToken();
        const [user, setUser] = useState(getUser()); // Get user information using getUser
        let timeoutId;

        useEffect(() => {
            if (!token) {
                router.push('/auth/login'); // Redirect if not authenticated
                return; // Exit early if no token
            }

            // Set user information if token exists
            if (token && !user) {
                setUser(getUser());
            }

            // Function to log out and redirect
            const handleLogout = () => {
                logout(router); // Call logout and pass router for redirection
            };

            // Function to reset the timeout
            const resetTimer = () => {
                clearTimeout(timeoutId); // Clear any existing timeout
                timeoutId = setTimeout(handleLogout, INACTIVITY_TIMEOUT); // Set a new timeout
            };

            // Event listeners to track user activity
            const events = ['mousemove', 'keydown', 'click', 'scroll'];
            events.forEach(event => {
                window.addEventListener(event, resetTimer);
            });

            // Set the initial timeout
            timeoutId = setTimeout(handleLogout, INACTIVITY_TIMEOUT);

            // Clean up event listeners on component unmount
            return () => {
                events.forEach(event => {
                    window.removeEventListener(event, resetTimer);
                });
                clearTimeout(timeoutId); // Clear the timeout on unmount
            };
        }, [token, router, user]);

        return token && user ? <Component {...props} user={user} /> : null; // Pass user data to component
    };
}
