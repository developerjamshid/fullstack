import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';
import { FaCheckCircle, FaHome, FaList } from 'react-icons/fa';

function OrderSuccess() {
  const { orderId } = useParams();
  const { getOrderById } = useOrders();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const orderData = getOrderById(parseInt(orderId));
    setOrder(orderData);
  }, [orderId, getOrderById]);

  return (
    <div className="order-success">
      <FaCheckCircle className="success-icon" />
      <h2>Buyurtmangiz qabul qilindi!</h2>
      
      {order && (
        <div className="order-info">
          <p>Buyurtma raqami: <strong>#{order.id}</strong></p>
          <p>Jami summa: <strong>${order.totalAmount.toFixed(2)}</strong></p>
          <p>Holati: <span className="status-pending">Kutilmoqda</span></p>
        </div>
      )}

      <p>Tez orada operatorlarimiz siz bilan bog'lanadi.</p>

      <div className="success-actions">
        <Link to="/orders" className="btn btn-primary">
          <FaList /> Mening buyurtmalarim
        </Link>
        <Link to="/" className="btn btn-secondary">
          <FaHome /> Bosh sahifa
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;