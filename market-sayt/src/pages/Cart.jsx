import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaPlus, FaMinus, FaShoppingCart, FaArrowLeft, FaCreditCard } from 'react-icons/fa';

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [shippingCost, setShippingCost] = useState(5);
  const navigate = useNavigate();

  // Savatchani yuklash
  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  };

  // Mahsulot sonini o'zgartirish
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    if (newQuantity > 10) {
      alert('Har bir mahsulotdan maksimum 10 dona olish mumkin');
      return;
    }
    
    const updatedCart = cartItems.map(item =>
      item.id === productId
        ? { ...item, quantity: newQuantity }
        : item
    );
    
    setCartItems(updatedCart);

    const addToCart = async (product) => {
      await fetch("http://localhost:4001/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1
        })
      });
    
      alert("Savatchaga qo'shildi");
    };

  };


  // Mahsulotni savatchadan olib tashlash
  const removeFromCart = (productId, productName) => {
    if (window.confirm(`"${productName}" savatchadan olib tashlansinmi?`)) {
      const updatedCart = cartItems.filter(item => item.id !== productId);
      setCartItems(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
    }
  };

  // Savatchani tozalash
  const clearCart = () => {
    if (cartItems.length === 0) return;
    
    if (window.confirm('Savatchani tozalashni xohlaysizmi?')) {
      setCartItems([]);
      localStorage.removeItem('cart');
      setDiscount(0);
      setCouponCode('');
    }
  };

  // Kupon qo'llash
  const applyCoupon = () => {
    setLoading(true);
    
    // Kuponlarni tekshirish
    setTimeout(() => {
      if (couponCode.toUpperCase() === 'WELCOME10') {
        setDiscount(10);
        alert('10% chegirma qo\'llandi!');
      } else if (couponCode.toUpperCase() === 'SALE20') {
        setDiscount(20);
        alert('20% chegirma qo\'llandi!');
      } else if (couponCode.toUpperCase() === 'FREESHIP') {
        setShippingCost(0);
        alert('Bepul yetkazib berish!');
      } else {
        alert('Noto\'g\'ri kupon kodi');
        setDiscount(0);
      }
      setLoading(false);
    }, 1000);
  };

  // Yetkazib berish narxini hisoblash
  const calculateShipping = (subtotal) => {
    if (shippingCost === 0) return 0;
    return subtotal > 100 ? 0 : shippingCost; // 100$ dan yuqori bo'lsa bepul
  };

  // Umumiy summani hisoblash
  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const subtotal = calculateSubtotal();
  const shipping = calculateShipping(subtotal);
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount + shipping;

  // Buyurtma berish
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Savatchangiz bo\'sh');
      return;
    }

    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      alert('Buyurtma berish uchun tizimga kiring');
      navigate('/login');
      return;
    }

    navigate('/checkout');
  };

  // Mahsulotni sevimlilarga qo'shish va savatchadan o'chirish
  const moveToWishlist = (item) => {
    // Sevimlilarga qo'shish
    const liked = JSON.parse(localStorage.getItem('liked') || '[]');
    const exists = liked.some(l => l.id === item.id);
    
    if (!exists) {
      liked.push(item);
      localStorage.setItem('liked', JSON.stringify(liked));
    }
    
    // Savatchadan o'chirish
    removeFromCart(item.id, item.name);
    alert(`${item.name} sevimlilarga ko'chirildi`);
  };

  // Agar savatcha bo'sh bo'lsa
  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <div className="empty-cart-icon">
          <FaShoppingCart size={80} />
        </div>
        <h2>Savatchangiz bo'sh</h2>
        <p>Mahsulotlarni ko'rib chiqishni boshlang</p>
        <div className="empty-cart-actions">
          <Link to="/" className="btn btn-primary">
            Mahsulotlarni ko'rish
          </Link>
          <Link to="/liked" className="btn btn-secondary">
            Sevimlilarim
          </Link>
        </div>

        <div className="suggestions">
          <h3>Mashhur mahsulotlar</h3>
          <div className="suggestion-items">
            <div className="suggestion-item">
              <img src="https://via.placeholder.com/100" alt="product" />
              <h4>Noutbuk</h4>
              <p>$599.99</p>
              <Link to="/" className="btn btn-small">Ko'rish</Link>
            </div>
            <div className="suggestion-item">
              <img src="https://via.placeholder.com/100" alt="product" />
              <h4>Smartfon</h4>
              <p>$399.99</p>
              <Link to="/" className="btn btn-small">Ko'rish</Link>
            </div>
            <div className="suggestion-item">
              <img src="https://via.placeholder.com/100" alt="product" />
              <h4>Kitob</h4>
              <p>$29.99</p>
              <Link to="/" className="btn btn-small">Ko'rish</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h2>
          <FaShoppingCart /> Savatcha ({cartItems.length} ta mahsulot)
        </h2>
        <button onClick={clearCart} className="btn-clear">
          <FaTrash /> Savatchani tozalash
        </button>
      </div>

      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.id} className="cart-item">
              <img 
                src={item.image || 'https://via.placeholder.com/100x100'} 
                alt={item.name}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/100x100';
                }}
              />
              
              <div className="cart-item-details">
                <h3>{item.name}</h3>
                <p className="item-category">{item.category}</p>
                <p className="item-description">{item.description}</p>
                <p className="item-price">${item.price}</p>
              </div>

              <div className="cart-item-actions">
                <div className="quantity-control">
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="btn-quantity"
                    disabled={item.quantity <= 1}
                  >
                    <FaMinus />
                  </button>
                  <span className="quantity">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="btn-quantity"
                    disabled={item.quantity >= 10}
                  >
                    <FaPlus />
                  </button>
                </div>

                <div className="item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>

                <div className="item-actions">
                  <button 
                    onClick={() => moveToWishlist(item)}
                    className="btn-wishlist"
                    title="Sevimlilarga qo'shish"
                  >
                    ❤️
                  </button>
                  <button 
                    onClick={() => removeFromCart(item.id, item.name)}
                    className="btn-remove"
                    title="O'chirish"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Buyurtma haqida</h3>
          
          <div className="summary-row">
            <span>Oraliq summa:</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>

          {discount > 0 && (
            <div className="summary-row discount">
              <span>Chegirma ({discount}%):</span>
              <span>-${discountAmount.toFixed(2)}</span>
            </div>
          )}

          <div className="summary-row">
            <span>Yetkazib berish:</span>
            <span>{shipping === 0 ? 'Bepul' : `$${shipping.toFixed(2)}`}</span>
          </div>

          {subtotal < 100 && shipping > 0 && (
            <div className="free-shipping-note">
               Yana ${(100 - subtotal).toFixed(2)} qo'shing, bepul yetkazib berish!
            </div>
          )}

          <div className="summary-row total">
            <span>Jami:</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <div className="coupon-section">
            <h4>Kupon kodi</h4>
            <div className="coupon-input">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Kupon kodini kiriting"
                disabled={loading}
              />
              <button 
                onClick={applyCoupon}
                disabled={loading || !couponCode}
                className="btn-apply"
              >
                {loading ? 'Tekshirilmoqda...' : 'Qo\'llash'}
              </button>
            </div>
            <div className="coupon-examples">
              <small>Mavjud kodlar: WELCOME10, SALE20, FREESHIP</small>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            className="btn-checkout"
          >
            <FaCreditCard /> Buyurtma berish (${total.toFixed(2)})
          </button>

          <Link to="/" className="back-to-shop">
            <FaArrowLeft /> Xaridni davom ettirish
          </Link>
        </div>
      </div>

      <div className="cart-footer">
        <div className="payment-methods">
          <p>Qabul qilinadigan to'lov turlari:</p>
          <img src="https://via.placeholder.com/50x30?text=Visa" alt="Visa" />
          <img src="https://via.placeholder.com/50x30?text=Master" alt="MasterCard" />
          <img src="https://via.placeholder.com/50x30?text=UzCard" alt="UzCard" />
          <img src="https://via.placeholder.com/50x30?text=Humo" alt="Humo" />
        </div>
        <div className="security-info">
          🔒 Xavfsiz to'lov. Ma'lumotlaringiz himoyalangan
        </div>
      </div>
    </div>
  );
}

export default Cart;