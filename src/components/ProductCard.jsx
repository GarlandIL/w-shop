// components/ProductCard.jsx
import React from 'react';
import { ShoppingCart, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product, onClick }) => {
  const { addToCart, cart, updateQuantity, removeFromCart } = useCart();

  // Check if product is in cart
  const cartItem = cart.find(item => 
    item.id === product.id && 
    item.selectedColor === (product.options?.colors?.[0] || '') && 
    item.selectedSize === (product.options?.sizes?.[0] || '')
  );

  const formatPrice = (price, currency) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getStockStatus = (stockLevel) => {
    if (stockLevel === 0) return { text: 'Out of Stock', color: 'text-red-600', bg: 'bg-red-50' };
    if (stockLevel <= 5) return { text: 'Low Stock', color: 'text-amber-600', bg: 'bg-amber-50' };
    return { text: 'In Stock', color: 'text-green-600', bg: 'bg-green-50' };
  };

  const stockStatus = getStockStatus(product.stockLevel);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(
      product, 
      1, 
      product.options?.colors?.[0] || '', 
      product.options?.sizes?.[0] || ''
    );
  };

  const handleQuantityChange = (e, newQuantity) => {
    e.stopPropagation();
    if (cartItem) {
      if (newQuantity < 1) {
        // Remove from cart and show Add to Cart button
        removeFromCart(cartItem.cartId);
      } else {
        updateQuantity(cartItem.cartId, newQuantity);
      }
    }
  };

  return (
    <div
      onClick={onClick}
      className="group bg-white border border-gray-200 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Stock Badge */}
        <div className={`absolute top-3 left-3 px-3 py-1 ${stockStatus.bg} ${stockStatus.color} text-xs font-medium rounded-full backdrop-blur-sm font-body`}>
          {stockStatus.text}
        </div>

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="text-white font-medium text-sm px-4 py-2 border border-white rounded-full font-body">
            Quick View
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Category */}
        <p className="text-xs font-medium text-[#c9a96e] mb-1 uppercase tracking-wider font-body">
          {product.category}
        </p>

        {/* Product Name */}
        <h3 className="font-display text-lg font-medium text-gray-900 mb-2 line-clamp-1 group-hover:text-[#c9a96e] transition-colors">
          {product.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2 mb-3 font-body">
          {product.description}
        </p>

        {/* Price and Cart Action */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <div>
            <p className="text-xl font-semibold text-gray-900 font-display">
              {formatPrice(product.price, product.currency)}
            </p>
            <p className="text-xs text-gray-500 mt-0.5 font-body">
              {product.stockLevel} {product.stockLevel === 1 ? 'unit' : 'units'} available
            </p>
          </div>

          {/* Cart Actions */}
          {cartItem ? (
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={(e) => handleQuantityChange(e, cartItem.quantity - 1)}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-white rounded-md transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-sm font-medium font-body">
                {cartItem.quantity}
              </span>
              <button
                onClick={(e) => handleQuantityChange(e, cartItem.quantity + 1)}
                disabled={cartItem.quantity >= product.stockLevel}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-white rounded-md transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={product.stockLevel === 0}
              className="w-10 h-10 bg-[#c9a96e] text-white rounded-full flex items-center justify-center hover:bg-[#b5945d] transition-colors disabled:bg-gray-300"
              aria-label="Add to cart"
            >
              <ShoppingCart size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;