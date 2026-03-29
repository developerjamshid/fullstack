import React from 'react';
import { Routes, Route } from 'react-router-dom'; // BrowserRouter ni olib tashladik
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import LikedProducts from './pages/LikedProducts';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import OrderSuccess from './pages/OrderSuccess';
import AdminPanel from './pages/AdminPanel';
import AdminOrders from './pages/AdminOrders';
import PrivateRoute from './components/PrivateRoute';
import Header from './components/Header';
import Footer from './components/Footer';
import './App.css';

function App() {
  const { user } = useAuth();

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes */}
          <Route path="/cart" element={
            <PrivateRoute>
              <Cart />
            </PrivateRoute>
          } />
          <Route path="/liked" element={
            <PrivateRoute>
              <LikedProducts />
            </PrivateRoute>
          } />
          <Route path="/checkout" element={
            <PrivateRoute>
              <Checkout />
            </PrivateRoute>
          } />
          <Route path="/orders" element={
            <PrivateRoute>
              <MyOrders />
            </PrivateRoute>
          } />
          <Route path="/order-success/:orderId" element={
            <PrivateRoute>
              <OrderSuccess />
            </PrivateRoute>
          } />
          
          {/* Admin routes */}
          <Route path="/admin" element={
            <PrivateRoute adminOnly>
              <AdminPanel />
            </PrivateRoute>
          } />
          <Route path="/admin/orders" element={
            <PrivateRoute adminOnly>
              <AdminOrders />
            </PrivateRoute>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;