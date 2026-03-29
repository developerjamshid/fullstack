import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

export const useOrders = () => {
  return useContext(OrderContext);
};

export const OrderProvider = ({ children }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [userOrders, setUserOrders] = useState([]);

  useEffect(() => {
    // Barcha buyurtmalarni yuklash
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }
  }, []);

  useEffect(() => {
    // Foydalanuvchining buyurtmalarini filterlash
    if (user) {
      const userSpecificOrders = orders.filter(order => order.userId === user.id);
      setUserOrders(userSpecificOrders);
    } else {
      setUserOrders([]);
    }
  }, [orders, user]);

  const createOrder = (orderData) => {
    if (!user) {
      return { success: false, message: 'Buyurtma berish uchun tizimga kiring' };
    }

    const newOrder = {
      id: orders.length + 1,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      shippingAddress: orderData.shippingAddress,
      phoneNumber: orderData.phoneNumber,
      paymentMethod: orderData.paymentMethod,
      status: 'pending', // pending, processing, shipped, delivered, cancelled
      orderDate: new Date().toISOString(),
      deliveryDate: null
    };

    const updatedOrders = [...orders, newOrder];
    setOrders(updatedOrders);
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    
    return { success: true, orderId: newOrder.id };
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setOrders(updatedOrders);
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    return { success: true };
  };

  const getOrderById = (orderId) => {
    return orders.find(order => order.id === orderId);
  };

  const getAllOrders = () => {
    return orders;
  };

  const cancelOrder = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (order && order.status === 'pending') {
      const updatedOrders = orders.map(order =>
        order.id === orderId ? { ...order, status: 'cancelled' } : order
      );
      setOrders(updatedOrders);
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      return { success: true };
    }
    return { success: false, message: 'Buyurtma bekor qilinmadi' };
  };

  const value = {
    orders: userOrders,
    allOrders: orders,
    createOrder,
    updateOrderStatus,
    getOrderById,
    getAllOrders,
    cancelOrder
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};