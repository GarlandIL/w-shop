import React from 'react';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Check } from 'lucide-react';

const CartToast = () => {
  const { showToast, toastMessage, setIsCartOpen } = useCart();

  if (!showToast) return null;

  return (
    <div 
      className="fixed bottom-6 right-6 z-50 animate-slide-up"
      style={{
        animation: 'slideUp 0.3s ease-out'
      }}
    >
      <div className="bg-gray-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 min-w-[300px]">
        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
          <Check className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm">{toastMessage}</p>
        </div>
        <button
          onClick={() => setIsCartOpen(true)}
          className="text-[#c9a96e] hover:text-[#b5945d] text-sm font-medium transition-colors whitespace-nowrap"
        >
          View Cart
        </button>
      </div>
    </div>
  );
};

export default CartToast;