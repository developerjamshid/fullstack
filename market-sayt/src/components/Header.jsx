import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cartAPI } from '../services/api';
import { FaShoppingCart, FaHeart, FaUser, FaSignOutAlt } from 'react-icons/fa';

function Header({ onSearch, onCategoryChange, categories = [] }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [cartCount, setCartCount] = useState(0);

    // Savatchadagi mahsulotlar sonini olish
    useEffect(() => {
        if (user) {
            loadCartCount();
        }
    }, [user]);

    const loadCartCount = async () => {
        try {
            const data = await cartAPI.getCart();
            setCartCount(data.data.totalItems || 0);
        } catch (err) {
            console.error('Cart count error:', err);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (onSearch) {
            onSearch(searchTerm);
        }
    };

    const handleCategoryChange = (e) => {
        const value = e.target.value;
        setSelectedCategory(value);
        if (onCategoryChange) {
            onCategoryChange(value);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="header">
            <div className="logo" onClick={() => navigate('/')}>
                <h1>Market</h1>
            </div>

            <form className="search-bar" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Mahsulot qidirish..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit">Qidirish</button>
            </form>

            <select 
                className="category-select" 
                value={selectedCategory} 
                onChange={handleCategoryChange}
            >
                <option value="all">Barcha kategoriyalar</option>
                {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                        {cat.name}
                    </option>
                ))}
            </select>

            <nav className="nav-menu">
                <Link to="/">Bosh sahifa</Link>
                
                {user ? (
                    <>
                        <Link to="/cart" className="cart-icon">
                            <FaShoppingCart />
                            {cartCount > 0 && (
                                <span className="badge">{cartCount}</span>
                            )}
                        </Link>

                        <Link to="/liked" className="liked-icon">
                            <FaHeart />
                        </Link>

                        {user.role === 'admin' && (
                            <>
                                <Link to="/admin">Admin</Link>
                                <Link to="/admin/orders">Buyurtmalar</Link>
                            </>
                        )}

                        <span className="user-name">
                            <FaUser /> {user.name}
                        </span>

                        <button onClick={handleLogout} className="btn-logout">
                            <FaSignOutAlt /> Chiqish
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Kirish</Link>
                        <Link to="/register">Ro'yxatdan o'tish</Link>
                    </>
                )}
            </nav>
        </header>
    );
}

export default Header;