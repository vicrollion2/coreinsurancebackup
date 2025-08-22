import axios from 'axios';
import { API_BASE_URL } from "@utils/api";
import { roleRoutes } from "@utils/roleRoutes";

// Configure Axios globally
axios.defaults.headers.common['Accept'] = 'application/json';

// Function to get the stored token
export const getToken = () => {
    if (typeof window !== "undefined") { // Ensure running in the browser
        return localStorage.getItem('token');
    }
    return null;
};

// Function to get the user information
export const getUser = () => {
    if (typeof window !== "undefined") {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
    return null;
};

// utils/auth.js
export const getBasicAuthHeader = (username, password) => {
    const token = btoa(`${username}:${password}`);
    return `Basic ${token}`;
  };

// Function to handle user logout
export const logout = (router) => {
    if (typeof window !== "undefined") {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        localStorage.removeItem('department');
        localStorage.removeItem('subunit');
        localStorage.removeItem('isAgent');
        localStorage.removeItem('isApproved');
        localStorage.removeItem('hasLicense');
        localStorage.removeItem('isAdmin'); // Remove isAdmin on logout
        router.push('/auth/login'); // Redirect after logout
    }
};

// Function to log in the user
export const login = async (email, password, router) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/login`, {
            email,
            password
        }, {
            headers: { 'Content-Type': 'application/json' }
        });

        console.log(response);

        if (typeof window !== "undefined" && response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            localStorage.setItem('role', response.data.role);
            localStorage.setItem('department', response.data.department);
            localStorage.setItem('subunit', response.data.subunit);

            const user = response.data.user;
            const role = response.data.role.trim();
            const department = response.data.department.trim().toLowerCase();
            const roleId = user.role_id;
            const isAgent = role === 'Agents';
            const isApproved = user.agent ? user.agent.approved === "1" : false;
            const hasLicense = user.agent ? !!user.agent.has_license : false;
            const isAdmin = role === 'superadmin'; // Check if role is superadmin

            localStorage.setItem('isAgent', JSON.stringify(isAgent));
            localStorage.setItem('isApproved', JSON.stringify(isApproved));
            localStorage.setItem('hasLicense', JSON.stringify(hasLicense));
            localStorage.setItem('isAdmin', JSON.stringify(isAdmin)); // Store isAdmin

            console.log('Role from response:', role);
            console.log('Role ID from response:', roleId);
            console.log('Is Agent:', isAgent);
            console.log('Is Approved:', isApproved);
            console.log('Has License:', hasLicense);
            console.log('Is Admin:', isAdmin);
            console.log('roleRoutes:', roleRoutes);

            let targetPath = '/dashboard/default'; // Fallback

            if (roleId === "12" || roleId === "13") {
                targetPath = '/dashboard/thirdparty';
            }

            if (roleId === "8") {
                localStorage.setItem('isAgentHead', JSON.stringify(true));
                targetPath = '/dashboard/agents/admindashboard';
            } else if (roleId === "9" || roleId === "10" || roleId === "11") {
                targetPath = '/dashboard/agents';
            } else if (roleRoutes[department]) {
                targetPath = roleRoutes[department][0];
            } else if (isAgent) {
                targetPath = '/dashboard/agents'; // Specific dashboard for agents
            }

            console.log(`Redirecting to: ${targetPath}`);
            router.push(targetPath);
            return response.data;
        }
    } catch (error) {
        console.error("Login failed", error);
        throw error;
    }
};

// Helper functions to get the agent and admin specific status from localStorage
export const getIsAgent = () => {
    if (typeof window !== "undefined") {
        const isAgent = localStorage.getItem('isAgent');
        return isAgent ? JSON.parse(isAgent) : false;
    }
    return false;
};

export const getIsApproved = () => {
    if (typeof window !== "undefined") {
        const isApproved = localStorage.getItem('isApproved');
        return isApproved ? JSON.parse(isApproved) : false;
    }
    return false;
};

export const getHasLicense = () => {
    if (typeof window !== "undefined") {
        const hasLicense = localStorage.getItem('hasLicense');
        return hasLicense ? JSON.parse(hasLicense) : false;
    }
    return false;
};

export const getIsAdmin = () => {
    if (typeof window !== "undefined") {
        const isAdmin = localStorage.getItem('isAdmin');
        return isAdmin ? JSON.parse(isAdmin) : false;
    }
    return false;
};