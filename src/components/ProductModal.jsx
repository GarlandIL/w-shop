// components/ProductModal.jsx
import React, { useState, useEffect } from 'react';
import { ShoppingCart, Minus, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductModal = ({ product, onClose }) => {
  const [selectedColor, setSelectedColor] = useState(product.options?.colors?.[0] || '');
  const [selectedSize, setSelectedSize] = useState(product.options?.sizes?.[0] || '');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const { addToCart, cart, updateQuantity, removeFromCart } = useCart();

  // Find if this specific variant is in cart
  const cartItem = cart.find(item => 
    item.id === product.id && 
    item.selectedColor === selectedColor && 
    item.selectedSize === selectedSize
  );

  // Determine quantity for WhatsApp (use cart quantity if item exists, otherwise 1)
  const whatsappQuantity = cartItem ? cartItem.quantity : 1;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const formatPrice = (price, currency) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = () => {
    addToCart(product, 1, selectedColor, selectedSize);
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(cartItem.cartId);
    } else {
      updateQuantity(cartItem.cartId, newQuantity);
    }
  };

  const handleWhatsAppOrder = () => {
    const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '2348135206900';
    const totalPrice = product.price * whatsappQuantity;
    
    const message = `Hi! I'd like to order:

*${product.name}*
${selectedColor ? `Color: ${selectedColor}` : ''}
${selectedSize ? `Size: ${selectedSize}` : ''}
Quantity: ${whatsappQuantity}

Price: ${formatPrice(product.price, product.currency)} × ${whatsappQuantity}
Total: ${formatPrice(totalPrice, product.currency)}

Please confirm availability and delivery details.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  const getStockStatus = (stockLevel) => {
    if (stockLevel === 0) return { text: 'Out of Stock', color: 'text-red-600', bg: 'bg-red-50' };
    if (stockLevel <= 5) return { text: `Only ${stockLevel} left`, color: 'text-amber-600', bg: 'bg-amber-50' };
    return { text: 'In Stock', color: 'text-emerald-600', bg: 'bg-emerald-50' };
  };

  const stockStatus = getStockStatus(product.stockLevel);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  return (
    <>
      {/* Main Modal */}
      <div 
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4"
        onClick={onClose}
        style={{ animation: 'fadeIn 0.2s ease-out' }}
      >
        <div 
          className="bg-white w-full sm:rounded-2xl max-w-6xl max-h-[95vh] overflow-y-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          style={{ animation: 'scaleIn 0.3s ease-out' }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-11 h-11 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-all hover:rotate-90"
          >
            <X size={20} />
          </button>

          <div className="grid lg:grid-cols-2 gap-0">
            {/* Left - Images */}
            <div className="relative bg-gray-50 p-8">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-white mb-4 group">
                <img
                  src={product.images[currentImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover cursor-pointer transition-transform hover:scale-105"
                  onClick={() => setIsGalleryOpen(true)}
                />
                
                {product.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        currentImageIndex === index
                          ? 'border-[#c9a96e] ring-2 ring-[#c9a96e]/20'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right - Details */}
            <div className="p-8 lg:p-10 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-[#c9a96e] uppercase tracking-wider font-body">
                  {product.category}
                </span>
                <span className={`px-3 py-1 ${stockStatus.bg} ${stockStatus.color} text-xs font-semibold rounded-full font-body`}>
                  {stockStatus.text}
                </span>
              </div>

              <h2 className="font-display text-3xl lg:text-4xl font-medium text-gray-900 mb-4 leading-tight">
                {product.name}
              </h2>

              <div className="mb-6">
                <p className="text-4xl font-bold text-gray-900 mb-1 font-display">
                  {formatPrice(product.price, product.currency)}
                </p>
                <p className="text-sm text-gray-500 font-body">Tax included</p>
              </div>

              <p className="text-gray-600 leading-relaxed mb-8 pb-8 border-b font-body">
                {product.description}
              </p>

              {product.options?.colors?.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-900 mb-3 font-body">
                    Color: <span className="font-normal text-gray-600">{selectedColor}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.options.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-5 py-2.5 rounded-lg border-2 font-medium text-sm transition-all font-body ${
                          selectedColor === color
                            ? 'border-[#c9a96e] bg-[#c9a96e]/5 text-[#c9a96e]'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.options?.sizes?.length > 1 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-900 mb-3 font-body">
                    Size: <span className="font-normal text-gray-600">{selectedSize}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.options.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-5 py-2.5 rounded-lg border-2 font-medium text-sm transition-all font-body ${
                          selectedSize === size
                            ? 'border-[#c9a96e] bg-[#c9a96e]/5 text-[#c9a96e]'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto pt-6 border-t">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-600 font-body">Total</span>
                  <span className="text-2xl font-bold text-gray-900 font-display">
                    {formatPrice(product.price * whatsappQuantity, product.currency)}
                  </span>
                </div>

                <div className="flex gap-3">
                  {/* Cart Controls */}
                  {cartItem ? (
                    <>
                      <div className="flex-1 flex items-center justify-between bg-gray-100 rounded-xl p-1">
                        <button
                          onClick={() => handleQuantityChange(cartItem.quantity - 1)}
                          className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={18} className="text-gray-700" />
                        </button>
                        <span className="text-lg font-semibold font-body min-w-[3rem] text-center">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(cartItem.quantity + 1)}
                          disabled={cartItem.quantity >= product.stockLevel}
                          className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white transition-colors disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus size={18} className="text-gray-700" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={handleAddToCart}
                      disabled={product.stockLevel === 0}
                      className="flex-1 bg-gradient-to-r from-[#c9a96e] to-[#b5945d] hover:from-[#b5945d] hover:to-[#a6854e] text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-[#c9a96e]/30 font-body disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart size={18} />
                      Add to Cart
                    </button>
                  )}

                  {/* WhatsApp Order Button */}
                  <button
                    onClick={handleWhatsAppOrder}
                    disabled={product.stockLevel === 0}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 hover:-translate-y-0.5 font-body"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    WhatsApp Order
                  </button>
                </div>

                <p className="text-xs text-center text-gray-500 mt-3 font-body">
                  {cartItem 
                    ? 'Adjust quantity above. Item will be removed if quantity reaches 0.' 
                    : 'Add to cart first to adjust quantity, or order directly via WhatsApp.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Gallery */}
      {isGalleryOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black flex items-center justify-center"
          onClick={() => setIsGalleryOpen(false)}
        >
          <button
            onClick={() => setIsGalleryOpen(false)}
            className="absolute top-6 right-6 w-12 h-12 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 transition-all text-white"
          >
            <X size={24} />
          </button>

          <div className="relative w-full h-full flex items-center justify-center p-4">
            <img
              src={product.images[currentImageIndex]}
              alt={product.name}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            {product.images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); prevImage(); }}
                  className="absolute left-6 w-14 h-14 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 transition-all text-white"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); nextImage(); }}
                  className="absolute right-6 w-14 h-14 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 transition-all text-white"
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {product.images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(index); }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    currentImageIndex === index ? 'bg-white w-8' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductModal;