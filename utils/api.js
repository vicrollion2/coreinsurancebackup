const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

/**
 * Helper function to fetch data from the API
 * @param {string} endpoint - The API endpoint to fetch
 * @returns {Promise<any>} - The response data
 */
export const fetchData = async (endpoint) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`);
    if (!response.ok) {
      throw new Error(`Error: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
};
