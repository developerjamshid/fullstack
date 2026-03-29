import React from 'react';
import { useOrders } from '../context/OrderContext';
import { Link } from 'react-router-dom';
import { FaBox, FaCalendar, FaMapMarker, FaPhone, FaTimes } from 'react-icons/fa';

function MyOrders() {
  const { orders, cancelOrder } = useOrders();

  const getStatusClass = (status) => {
    switch(status) {
      case 'pending': return 'status-pending';
      case 'processing': return 'status-processing';
      case 'shipped': return 'status-shipped';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'pending': return 'Kutilmoqda';
      case 'processing': return 'Ishlov berilmoqda';
      case 'shipped': return 'Yuborilgan';
      case 'delivered': return 'Yetkazilgan';
      case 'cancelled': return 'Bekor qilingan';
      default: return status;
    }
  };

  const handleCancelOrder = (orderId) => {
    if (window.confirm('Buyurtmani bekor qilishni xohlaysizmi?')) {
      const result = cancelOrder(orderId);
      if (result.success) {
        alert('Buyurtma bekor qilindi');
      }
    }
  };

  if (orders.length === 0) {
    return (
      <div className="my-orders empty">
        <FaBox size={50} />
        <h2>Buyurtmalar yo'q</h2>
        <p>Siz hali hech qanday buyurtma bermagansiz</p>
        <Link to="/" className="btn btn-primary">Mahsulotlarni ko'rish</Link>
      </div>
    );
  }

  return (
    <div className="my-orders">
      <h2>Mening buyurtmalarim</h2>

      <div className="orders-list">
        {orders.map(order => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <h3>Buyurtma #{order.id}</h3>
                <p className="order-date">
                  <FaCalendar /> {new Date(order.orderDate).toLocaleDateString('uz-UZ')}
                </p>
              </div>
              <div>
                <span className={`order-status ${getStatusClass(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </div>
            </div>

            <div className="order-body">
              <div className="order-products">
                {order.items.map(item => (
                  <div key={item.id} className="order-product">
                    <img src={item.image || 'https://via.placeholder.com/50'} alt={item.name} />
                    <div>
                      <p>{item.name}</p>
                      <p>{item.quantity} x ${item.price}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-details">
                <p><FaMapMarker /> {order.shippingAddress}</p>
                <p><FaPhone /> {order.phoneNumber}</p>
                <p>To'lov: {order.paymentMethod === 'cash' ? 'Naqd' : 'Karta'}</p>
                <p className="order-total">Jami: ${order.totalAmount.toFixed(2)}</p>
              </div>
            </div>

            {order.status === 'pending' && (
              <div className="order-actions">
                <button 
                  onClick={() => handleCancelOrder(order.id)}
                  className="btn btn-danger"
                >
                  <FaTimes /> Bekor qilish
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;