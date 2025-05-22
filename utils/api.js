export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const API_DOCUMENT_URL = process.env.NEXT_PUBLIC_API_BASE_URL_DOCUMENT;

/**
 * Helper function to fetch data from the API with authentication
 * @param {string} endpoint - The API endpoint to fetch
 * @param {Object} options - Additional fetch options (optional)
 * @returns {Promise<any>} - The response data
 */
export const fetchData = async (endpoint, options = {}) => {
  try {
    // Get the token from localStorage
    const token = localStorage.getItem('token');

    // Default headers with Authorization if token exists
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };

    const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
      method: 'GET',
      headers,
      ...options,
    });

    if (!response.ok) {
      console.log(`Error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
};
