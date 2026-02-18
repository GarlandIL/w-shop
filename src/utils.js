export const formatPrice = (price, currency = 'NGN') => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(price);
};

export const getStockStatus = (stockLevel) => {
  if (stockLevel === 0) return { text: 'Out of Stock', color: 'text-red-600', bg: 'bg-red-50' };
  if (stockLevel <= 5) return { text: `Only ${stockLevel} left`, color: 'text-amber-600', bg: 'bg-amber-50' };
  return { text: 'In Stock', color: 'text-green-600', bg: 'bg-green-50' };
};