export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const API_DOCUMENT_URL = process.env.NEXT_PUBLIC_API_BASE_URL_DOCUMENT;

/*
export const fetchData = async (endpoint, options = {}) => {
  try {
    // Get the token from localStorage
    //not easy mehn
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
*/
export const fetchData = async (endpoint, options = {}) => {
  try {
    const token = localStorage.getItem('token');

    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const config = {
      method: 'GET', // default
      ...options,
      headers,
    };

    // If there's a body, stringify it
    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${API_BASE_URL}/${endpoint}`, config);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
};