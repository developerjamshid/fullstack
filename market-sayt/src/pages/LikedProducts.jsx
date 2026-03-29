import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaShoppingCart } from 'react-icons/fa';

function LikedProducts() {
  const [likedItems, setLikedItems] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const savedLiked = localStorage.getItem('liked');
    const savedCart = localStorage.getItem('cart');
    
    if (savedLiked) setLikedItems(JSON.parse(savedLiked));
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  const removeFromLiked = (productId) => {
    const updatedLiked = likedItems.filter(item => item.id !== productId);
    setLikedItems(updatedLiked);
    localStorage.setItem('liked', JSON.stringify(updatedLiked));
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      const updatedCart = cart.map(item =>
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      setCart(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
    } else {
      const updatedCart = [...cart, { ...product, quantity: 1 }];
      setCart(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
    }
    
    alert(`${product.name} savatchaga qo'shildi!`);
  };

  if (likedItems.length === 0) {
    return (
      <div className="liked-container">
        <h2>Sevimli mahsulotlar</h2>
        <p className="empty-liked">Sevimli mahsulotlar ro'yxati bo'sh</p>
        <Link to="/" className="btn btn-primary">Mahsulotlarni ko'rish</Link>
      </div>
    );
  }

  return (
    <div className="liked-container">
      <h2>Sevimli mahsulotlar</h2>
      
      <div className="products-grid">
        {likedItems.map(product => (
          <div key={product.id} className="product-card">
            <img src={product.image || 'https://via.placeholder.com/200x150'} alt={product.name} className="product-image" />
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">${product.price}</p>
              <p className="product-category">{product.category}</p>
              
              <div className="product-actions">
                <button 
                  onClick={() => addToCart(product)}
                  className="btn btn-primary"
                >
                  <FaShoppingCart /> Savatchaga
                </button>
                
                <button 
                  onClick={() => removeFromLiked(product.id)}
                  className="btn btn-like active"
                >
                  <FaHeart /> Olib tashlash
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LikedProducts;