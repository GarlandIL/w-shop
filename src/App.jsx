import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ProductsPage from './pages/ProductsPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';
import Navbar from './components/NavvBar';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes with Navbar */}
        <Route path="/" element={<><Navbar /><LandingPage /></>} />
        <Route path="/products" element={<><Navbar /><ProductsPage /></>} />
        
        {/* Admin routes without Navbar */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;