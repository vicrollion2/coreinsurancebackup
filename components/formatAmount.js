export const formatAmount = (value) => {
  if (!value) return "N/A";
  const num = parseFloat(value);
  if (isNaN(num)) return "N/A";
  if (num >= 1_000_000) return `₦${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `₦${num.toLocaleString()}`; // Use toLocaleString for thousands
  return `₦${num.toLocaleString()}`;
};