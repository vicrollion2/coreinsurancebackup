export const formatCurrency = (value) => {
  // Convert string to number and handle NaN cases
  const numericValue = Number(value);
  
  if (!isNaN(numericValue)) {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(numericValue);
  }

  return 'N/A';
};
