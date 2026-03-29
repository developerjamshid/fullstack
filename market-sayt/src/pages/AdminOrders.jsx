import React, { useState } from 'react';
import { useOrders } from '../context/OrderContext';
import { FaCheck, FaTruck, FaBox, FaTimes } from 'react-icons/fa';

function AdminOrders() {
  const { allOrders, updateOrderStatus } = useOrders();
  const [filter, setFilter] = useState('all');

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

  const handleStatusChange = (orderId, newStatus) => {
    if (window.confirm('Holatni o\'zgartirmoqchimisiz?')) {
      updateOrderStatus(orderId, newStatus);
    }
  };

  const filteredOrders = filter === 'all' 
    ? allOrders 
    : allOrders.filter(order => order.status === filter);

  return (
    <div className="admin-orders">
      <h2>Buyurtmalarni boshqarish</h2>

      <div className="filter-tabs">
        <button 
          className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Barchasi
        </button>
        <button 
          className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Kutilmoqda
        </button>
        <button 
          className={`filter-tab ${filter === 'processing' ? 'active' : ''}`}
          onClick={() => setFilter('processing')}
        >
          Ishlov berilmoqda
        </button>
        <button 
          className={`filter-tab ${filter === 'shipped' ? 'active' : ''}`}
          onClick={() => setFilter('shipped')}
        >
          Yuborilgan
        </button>
        <button 
          className={`filter-tab ${filter === 'delivered' ? 'active' : ''}`}
          onClick={() => setFilter('delivered')}
        >
          Yetkazilgan
        </button>
      </div>

      <div className="orders-table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Mijoz</th>
              <th>Mahsulotlar</th>
              <th>Jami</th>
              <th>Sana</th>
              <th>Holat</th>
              <th>Harakat</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>
                  <div>{order.userName}</div>
                  <small>{order.userEmail}</small>
                  <div><small>{order.phoneNumber}</small></div>
                </td>
                <td>
                  {order.items.map(item => (
                    <div key={item.id}>
                      {item.name} x{item.quantity}
                    </div>
                  ))}
                </td>
                <td>${order.totalAmount.toFixed(2)}</td>
                <td>{new Date(order.orderDate).toLocaleDateString('uz-UZ')}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    {order.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleStatusChange(order.id, 'processing')}
                          className="btn-processing"
                          title="Ishlov berish"
                        >
                          <FaBox />
                        </button>
                        <button 
                          onClick={() => handleStatusChange(order.id, 'cancelled')}
                          className="btn-cancel"
                          title="Bekor qilish"
                        >
                          <FaTimes />
                        </button>
                      </>
                    )}
                    {order.status === 'processing' && (
                      <button 
                        onClick={() => handleStatusChange(order.id, 'shipped')}
                        className="btn-shipped"
                        title="Yuborish"
                      >
                        <FaTruck />
                      </button>
                    )}
                    {order.status === 'shipped' && (
                      <button 
                        onClick={() => handleStatusChange(order.id, 'delivered')}
                        className="btn-delivered"
                        title="Yetkazildi"
                      >
                        <FaCheck />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminOrders;