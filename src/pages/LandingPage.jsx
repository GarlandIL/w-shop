import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER;

const LandingPage = () => {
  const navigate = useNavigate();
  const [productCount, setProductCount] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/products`)
      .then(res => res.json())
      .then(data => setProductCount(data.length))
      .catch(err => console.error('Failed to fetch product count', err));
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/50"></div>
      </div>

      <main className="relative z-10">
        <div className="container">
          <div className="min-h-[85vh] flex flex-col justify-center py-16 max-w-4xl">
            
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full mb-8 self-start animate-fade-in">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-sm font-medium text-white/90">Shop Open</span>
            </div>

            <h1 className="font-display font-light text-white mb-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Premium Quality.
              <br />
              <span className="italic font-normal text-[#c9a96e]">Curated Just for You.</span>
            </h1>

            <p className="text-lg md:text-xl text-white/80 mb-12 max-w-2xl leading-relaxed animate-fade-in" style={{ animationDelay: '0.4s' }}>
              Discover our handpicked collection of products. 
              Browse, choose, and order directly, all with real prices and instant WhatsApp checkout.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-scale-in" style={{ animationDelay: '0.6s' }}>
              <button
                onClick={() => navigate('/products')}
                className="group relative px-8 py-4 bg-white text-[#1a1a1a] font-semibold text-lg rounded-xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:scale-105"
              >
                <span className="relative z-10 flex items-center justify-center gap-3">
                  Shop Now
                  <svg 
                    className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </button>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group px-8 py-4 bg-white/10 backdrop-blur-md border border-white/30 text-white font-semibold text-lg rounded-xl transition-all duration-300 hover:bg-white/20 hover:border-white/50 flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                <span className="hidden sm:inline">Chat with Us</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-6 md:gap-12 mt-20 pt-12 border-t border-white/20 animate-fade-in" style={{ animationDelay: '0.8s' }}>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-display font-semibold text-white mb-2">{productCount}+</div>
                <div className="text-sm text-white/70">Products</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-display font-semibold text-white mb-2">24/7</div>
                <div className="text-sm text-white/70">Available</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-display font-semibold text-white mb-2">Fast</div>
                <div className="text-sm text-white/70">Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;