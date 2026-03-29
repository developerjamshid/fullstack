import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { FaTruck, FaCreditCard, FaMoneyBill, FaMapMarkerAlt, FaPhone } from 'react-icons/fa';

function Checkout() {
  const { user } = useAuth();
  const { createOrder } = useOrders();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    city: '',
    zipCode: '',
    phone: '',
    paymentMethod: 'cash'
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const cartItems = JSON.parse(savedCart);
      if (cartItems.length === 0) {
        navigate('/');
      }
      setCart(cartItems);
      setFormData(prev => ({
        ...prev,
        fullName: user.name || ''
      }));
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const orderData = {
      items: cart,
      totalAmount: calculateTotal(),
      shippingAddress: `${formData.address}, ${formData.city}, ${formData.zipCode}`,
      phoneNumber: formData.phone,
      paymentMethod: formData.paymentMethod
    };

    const result = createOrder(orderData);

    if (result.success) {
      // Savatchani tozalash
      localStorage.removeItem('cart');
      
      // Muvaffaqiyatli buyurtma sahifasiga o'tish
      navigate(`/order-success/${result.orderId}`);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.address || !formData.city || !formData.phone) {
        alert('Iltimos, barcha maydonlarni to\'ldiring');
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  if (!user) return null;

  return (
    <div className="checkout-container">
      <h2>Buyurtma berish</h2>

      <div className="checkout-steps">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <span className="step-number">1</span>
          <span className="step-title">Ma'lumotlar</span>
        </div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <span className="step-number">2</span>
          <span className="step-title">To'lov</span>
        </div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <span className="step-number">3</span>
          <span className="step-title">Tasdiqlash</span>
        </div>
      </div>

      <div className="checkout-content">
        {step === 1 && (
          <div className="checkout-form">
            <h3><FaMapMarkerAlt /> Yetkazib berish ma'lumotlari</h3>
            
            <div className="form-group">
              <label>To'liq ism:</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Manzil:</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Ko'cha, uy, xonadon"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Shahar:</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Pochta indeksi:</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label><FaPhone /> Telefon:</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+998 90 123 45 67"
                required
              />
            </div>

            <button onClick={handleNextStep} className="btn btn-primary">
              Keyingi qadam
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="checkout-form">
            <h3><FaCreditCard /> To'lov usuli</h3>
            
            <div className="payment-methods">
              <label className="payment-method">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={formData.paymentMethod === 'cash'}
                  onChange={handleInputChange}
                />
                <FaMoneyBill />
                <div>
                  <strong>Naqd pul</strong>
                  <p>Yetkazib berishda naqd to'lov</p>
                </div>
              </label>

              <label className="payment-method">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={formData.paymentMethod === 'card'}
                  onChange={handleInputChange}
                />
                <FaCreditCard />
                <div>
                  <strong>Plastik karta</strong>
                  <p>Online to'lov (UzCard, Humo)</p>
                </div>
              </label>
            </div>

            <div className="form-actions">
              <button onClick={handlePrevStep} className="btn btn-secondary">
                Ortga
              </button>
              <button onClick={handleNextStep} className="btn btn-primary">
                Keyingi qadam
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="checkout-confirm">
            <h3>Buyurtmani tasdiqlash</h3>
            
            <div className="order-summary">
              <h4>Mahsulotlar:</h4>
              {cart.map(item => (
                <div key={item.id} className="order-item">
                  <span>{item.name} x {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              
              <div className="order-total">
                <strong>Jami:</strong>
                <strong>${calculateTotal().toFixed(2)}</strong>
              </div>
            </div>

            <div className="delivery-info">
              <h4>Yetkazib berish:</h4>
              <p><strong>Manzil:</strong> {formData.address}, {formData.city}</p>
              <p><strong>Telefon:</strong> {formData.phone}</p>
              <p><strong>To'lov:</strong> {formData.paymentMethod === 'cash' ? 'Naqd' : 'Karta'}</p>
            </div>

            <div className="form-actions">
              <button onClick={handlePrevStep} className="btn btn-secondary">
                Ortga
              </button>
              <button onClick={handleSubmit} className="btn btn-success">
                Buyurtmani tasdiqlash
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Checkout;