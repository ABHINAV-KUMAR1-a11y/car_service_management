import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import AddVehicle from './pages/customer/AddVehicle';
import BookService from './pages/customer/BookService';
import BookingStatus from './pages/customer/BookingStatus';
import QuotePage from './pages/customer/QuotePage';
import BillingPage from './pages/customer/BillingPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStations from './pages/admin/ManageStations';
import ManageBookings from './pages/admin/ManageBookings';
import AdminQuotes from './pages/admin/AdminQuotes';
import AdminBilling from './pages/admin/AdminBilling';
import AdminLogin from './pages/admin/AdminLogin';

const ProtectedRoute = () => {
  const isAuthenticated = !!localStorage.getItem('token');
  const role = localStorage.getItem('role') || 'customer';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <Layout role={role} />;
};

const RootRedirect = () => {
  const isAuthenticated = !!localStorage.getItem('token');
  const role = localStorage.getItem('role') || 'customer';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <Navigate to={`/${role}/dashboard`} replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        
        {/* Protected Routes inside Layout */}
        <Route path="/" element={<ProtectedRoute />}>
          <Route index element={<RootRedirect />} />
          
          {/* Customer Routes */}
          <Route path="customer/dashboard" element={<CustomerDashboard />} />
          <Route path="customer/add-vehicle" element={<AddVehicle />} />
          <Route path="customer/book-service" element={<BookService />} />
          <Route path="customer/booking-status" element={<BookingStatus />} />
          <Route path="customer/quote" element={<QuotePage />} />
          <Route path="customer/billing" element={<BillingPage />} />

          {/* Admin Routes */}
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="admin/stations" element={<ManageStations />} />
          <Route path="admin/bookings" element={<ManageBookings />} />
          <Route path="admin/quotes" element={<AdminQuotes />} />
          <Route path="admin/billing" element={<AdminBilling />} />

          {/* Fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
