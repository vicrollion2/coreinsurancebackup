// utils/api.js

import axios from 'axios';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// Create an Axios instance with default settings
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to automatically attach the token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

/**
 * Function to create a new role with selected permissions
 * @param {Object} roleData - The data for the new role.
 * @param {string} roleData.name - The name of the role.
 * @param {Array} roleData.permissions - Array of permission IDs to be assigned to the role.
 * @returns {Promise} - Axios Promise
 */
export const createRole = async (roleData) => {
  try {
    const response = await apiClient.post('/roles', roleData);
    return response.data; // return the created role data
  } catch (error) {
    console.error('Error creating role:', error);
    throw error; // throw error to be handled by the component
  }
};

export default apiClient;
