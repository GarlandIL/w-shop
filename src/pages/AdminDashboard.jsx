import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all'); // all, in-stock, low-stock, out-of-stock
  const [featuredFilter, setFeaturedFilter] = useState('all'); // all, featured, not-featured
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, name-asc, name-desc, price-asc, price-desc
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
      return;
    }
    fetchProducts();
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:3001/products');
      const data = await response.json();
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  // Get unique categories
  const categories = ['all', ...new Set(products.map(p => p.category))];

  // Filter and sort products
  const filteredProducts = products
    .filter(product => {
      // Search filter
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Category filter
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
      
      // Stock filter
      let matchesStock = true;
      if (stockFilter === 'in-stock') matchesStock = product.stockLevel > 5;
      if (stockFilter === 'low-stock') matchesStock = product.stockLevel > 0 && product.stockLevel <= 5;
      if (stockFilter === 'out-of-stock') matchesStock = product.stockLevel === 0;
      
      // Featured filter
      let matchesFeatured = true;
      if (featuredFilter === 'featured') matchesFeatured = product.featured === true;
      if (featuredFilter === 'not-featured') matchesFeatured = product.featured === false;
      
      return matchesSearch && matchesCategory && matchesStock && matchesFeatured;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.id - a.id;
        case 'oldest':
          return a.id - b.id;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        default:
          return 0;
      }
    });

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    navigate('/admin/login');
  };

  const adjustStock = async (product, change) => {
    const newStock = Math.max(0, product.stockLevel + change);
    
    if (newStock === 0) {
      const shouldDelete = window.confirm(
        `${product.name} is out of stock. Delete this product?`
      );
      
      if (shouldDelete) {
        await handleDelete(product.id);
        return;
      }
    }

    try {
      const updated = { ...product, stockLevel: newStock };
      await fetch(`http://localhost:3001/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      
      setProducts(products.map(p => p.id === product.id ? updated : p));
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  const toggleFeatured = async (product) => {
    try {
      const updated = { ...product, featured: !product.featured };
      await fetch(`http://localhost:3001/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      
      setProducts(products.map(p => p.id === product.id ? updated : p));
    } catch (error) {
      console.error('Error toggling featured:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:3001/products/${id}`, {
        method: 'DELETE',
      });
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStockFilter('all');
    setFeaturedFilter('all');
    setSortBy('newest');
  };

  const hasActiveFilters = searchQuery || categoryFilter !== 'all' || stockFilter !== 'all' || featuredFilter !== 'all' || sortBy !== 'newest';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#c9a96e] to-[#b5945d] rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-display font-semibold">Product Manager</h1>
                <p className="text-xs text-gray-500">
                  Showing {filteredProducts.length} of {products.length} products
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                    viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-600'
                  }`}
                  title="Grid View"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                    viewMode === 'table' ? 'bg-white shadow-sm' : 'text-gray-600'
                  }`}
                  title="Table View"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </button>
              </div>

              <a
                href="/"
                className="px-4 py-2 text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                View Store
              </a>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 border">
            <p className="text-sm text-gray-600">Total Products</p>
            <p className="text-2xl font-bold">{products.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <p className="text-sm text-gray-600">In Stock</p>
            <p className="text-2xl font-bold text-green-600">
              {products.filter(p => p.stockLevel > 5).length}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <p className="text-sm text-gray-600">Low Stock</p>
            <p className="text-2xl font-bold text-amber-600">
              {products.filter(p => p.stockLevel > 0 && p.stockLevel <= 5).length}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border">
            <p className="text-sm text-gray-600">Featured</p>
            <p className="text-2xl font-bold text-[#c9a96e]">
              {products.filter(p => p.featured).length}
            </p>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-xl border p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Filters & Search</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Clear All Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, category..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                />
                <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
              >
                <option value="all">All Categories</option>
                {categories.filter(c => c !== 'all').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Stock Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stock Status</label>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
              >
                <option value="all">All Stock</option>
                <option value="in-stock">In Stock (6+)</option>
                <option value="low-stock">Low Stock (1-5)</option>
                <option value="out-of-stock">Out of Stock (0)</option>
              </select>
            </div>

            {/* Featured Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Featured</label>
              <select
                value={featuredFilter}
                onChange={(e) => setFeaturedFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
              >
                <option value="all">All Products</option>
                <option value="featured">Featured Only</option>
                <option value="not-featured">Not Featured</option>
              </select>
            </div>
          </div>

          {/* Sort */}
          <div className="mt-4 pt-4 border-t">
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'name-asc', label: 'Name (A-Z)' },
                { value: 'name-desc', label: 'Name (Z-A)' },
                { value: 'price-asc', label: 'Price (Low-High)' },
                { value: 'price-desc', label: 'Price (High-Low)' },
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setSortBy(option.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    sortBy === option.value
                      ? 'bg-[#c9a96e] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Add Product Button */}
        <button
          onClick={() => setShowAddModal(true)}
          className="mb-6 px-6 py-3 bg-gradient-to-r from-[#c9a96e] to-[#b5945d] text-white font-semibold rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Product
        </button>

        {/* Products Display */}
        {loading ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-gray-200 border-t-[#c9a96e] rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading products...</p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your filters or search query</p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <GridView
            products={filteredProducts}
            onAdjustStock={adjustStock}
            onToggleFeatured={toggleFeatured}
            onEdit={setEditingProduct}
            onDelete={handleDelete}
          />
        ) : (
          <TableView
            products={filteredProducts}
            onAdjustStock={adjustStock}
            onToggleFeatured={toggleFeatured}
            onEdit={setEditingProduct}
            onDelete={handleDelete}
          />
        )}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingProduct) && (
        <ProductModal
          product={editingProduct}
          onClose={() => {
            setShowAddModal(false);
            setEditingProduct(null);
          }}
          onSave={() => {
            setShowAddModal(false);
            setEditingProduct(null);
            fetchProducts();
          }}
        />
      )}
    </div>
  );
};

// Grid View Component
const GridView = ({ products, onAdjustStock, onToggleFeatured, onEdit, onDelete }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAdjustStock={onAdjustStock}
          onToggleFeatured={onToggleFeatured}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

// Product Card Component
const ProductCard = ({ product, onAdjustStock, onToggleFeatured, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-xl border overflow-hidden hover:shadow-lg transition-all group">
      <div className="relative aspect-square bg-gray-100">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        
        <button
          onClick={() => onToggleFeatured(product)}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all ${
            product.featured 
              ? 'bg-yellow-400 text-white' 
              : 'bg-white/80 text-gray-400 hover:text-yellow-400'
          }`}
          title={product.featured ? 'Remove from featured' : 'Mark as featured'}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>

        <div className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold ${
          product.stockLevel === 0 ? 'bg-red-500 text-white' :
          product.stockLevel <= 5 ? 'bg-amber-500 text-white' :
          'bg-green-500 text-white'
        }`}>
          {product.stockLevel} in stock
        </div>
      </div>

      <div className="p-4">
        <div className="mb-3">
          <p className="text-xs text-[#c9a96e] font-semibold uppercase mb-1">
            {product.category}
          </p>
          <h3 className="font-bold text-2xl text-gray-900 line-clamp-1">
            {product.name}
          </h3>
          <p className="text-lg font-bold text-gray-900 mt-1">
            ₦{product.price.toLocaleString()}
          </p>
        </div>

        <div className="flex items-center justify-between mb-3 pb-3 border-b">
          <span className="text-sm text-gray-600">Quick Stock:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAdjustStock(product, -1)}
              disabled={product.stockLevel === 0}
              className="w-8 h-8 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center font-bold"
            >
              −
            </button>
            <span className="text-sm font-semibold min-w-[2rem] text-center">
              {product.stockLevel}
            </span>
            <button
              onClick={() => onAdjustStock(product, 1)}
              className="w-8 h-8 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors flex items-center justify-center font-bold"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onEdit(product)}
            className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
          >
            Edit
          </button>
          <button
            onClick={() => {
              if (window.confirm(`Delete ${product.name}?`)) {
                onDelete(product.id);
              }
            }}
            className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

// Table View Component
const TableView = ({ products, onAdjustStock, onToggleFeatured, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Product</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Category</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Price</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">Stock</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">Featured</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <span className="font-medium text-sm">{product.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{product.category}</td>
              <td className="px-4 py-3 text-sm font-semibold">₦{product.price.toLocaleString()}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => onAdjustStock(product, -1)}
                    disabled={product.stockLevel === 0}
                    className="w-6 h-6 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="text-sm font-semibold min-w-[2rem] text-center">
                    {product.stockLevel}
                  </span>
                  <button
                    onClick={() => onAdjustStock(product, 1)}
                    className="w-6 h-6 bg-green-100 text-green-600 rounded hover:bg-green-200"
                  >
                    +
                  </button>
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <button
                  onClick={() => onToggleFeatured(product)}
                  className={`text-xl ${product.featured ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  ★
                </button>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onEdit(product)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete ${product.name}?`)) {
                      onDelete(product.id);
                    }
                  }}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Product Modal (same as before)
const ProductModal = ({ product, onClose, onSave }) => {
  const [formData, setFormData] = useState(product || {
    name: '',
    category: '',
    price: '',
    currency: 'NGN',
    stockLevel: '',
    images: [''],
    description: '',
    options: { colors: [''], sizes: [''] },
    featured: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const productData = {
      ...formData,
      price: parseInt(formData.price),
      stockLevel: parseInt(formData.stockLevel),
      images: formData.images.filter(img => img.trim() !== ''),
      options: {
        colors: formData.options.colors.filter(c => c.trim() !== ''),
        sizes: formData.options.sizes.filter(s => s.trim() !== '')
      }
    };

    try {
      if (product) {
        await fetch(`http://localhost:3001/products/${product.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
      } else {
        await fetch('http://localhost:3001/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
      }
      onSave();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Product Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category *</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Price (₦) *</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock *</label>
              <input
                type="number"
                value={formData.stockLevel}
                onChange={(e) => setFormData({...formData, stockLevel: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
              rows="2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Image URL *</label>
            <input
              type="url"
              value={formData.images[0]}
              onChange={(e) => setFormData({...formData, images: [e.target.value]})}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
              placeholder="https://example.com/image.jpg"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Colors (comma separated)</label>
              <input
                type="text"
                value={formData.options.colors.join(', ')}
                onChange={(e) => setFormData({
                  ...formData,
                  options: {...formData.options, colors: e.target.value.split(',').map(c => c.trim())}
                })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                placeholder="Black, White, Red"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sizes (comma separated)</label>
              <input
                type="text"
                value={formData.options.sizes.join(', ')}
                onChange={(e) => setFormData({
                  ...formData,
                  options: {...formData.options, sizes: e.target.value.split(',').map(s => s.trim())}
                })}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a96e]"
                placeholder="S, M, L, XL"
              />
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({...formData, featured: e.target.checked})}
              className="w-4 h-4 text-[#c9a96e] rounded"
            />
            <label className="ml-2 text-sm">Mark as Featured</label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#c9a96e] to-[#b5945d] text-white font-semibold rounded-lg hover:shadow-lg"
            >
              {product ? 'Update Product' : 'Add Product'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;