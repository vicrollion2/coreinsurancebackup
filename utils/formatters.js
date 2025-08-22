// src/utils/formatters.js

/**
 * Formats currency amounts
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency symbol (default: '₦')
 * @returns {string} Formatted currency string
 */
export const formatAmount = (amount, currency = '₦') => {
    if (amount === null || amount === undefined) return 'N/A';
    return `${currency}${parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  };
  
  /**
   * Formats dates
   * @param {string|Date} date - The date to format
   * @returns {string} Formatted date string
   */
  export const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  /**
   * Formats object keys to human-readable format
   * @param {string} key - The key to format
   * @returns {string} Formatted key
   */
  export const formatKey = (key) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase());
  };
  
  // Add any other formatters you need here