import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import './App.css';

const API_URL = '/api';

function App() {
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchUser();
        }
        fetchProducts();
    }, []);

    // API calls
    const fetchUser = async () => {
        try {
            const res = await fetch(`${API_URL}/users/profile`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await res.json();
            if (data.success) setUser(data.data);
        } catch (err) { console.error(err); }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${API_URL}/products`);
            const data = await res.json();
            if (data.success) setProducts(data.data.products || []);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchCart = async () => {
        if (!user) return;
        try {
            const res = await fetch(`${API_URL}/cart`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await res.json();
            if (data.success) setCart(data.data.items || []);
        } catch (err) { console.error(err); }
    };

    // Auth
    const login = async (email, password) => {
        try {
            const res = await fetch(`${API_URL}/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem('token', data.token);
                setUser(data.user);
                return { success: true };
            }
            return { success: false, message: data.message };
        } catch (err) { return { success: false, message: err.message }; }
    };

    const register = async (userData) => {
        try {
            const res = await fetch(`${API_URL}/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem('token', data.token);
                setUser(data.user);
                return { success: true };
            }
            return { success: false, message: data.message };
        } catch (err) { return { success: false, message: err.message }; }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    // Cart
    const addToCart = async (product) => {
        if (!user) { alert('Iltimos, avval tizimga kiring'); return; }
        try {
            const res = await fetch(`${API_URL}/cart/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ productId: product.id })
            });
            const data = await res.json();
            if (data.success) {
                alert(`${product.name} savatchaga qo'shildi!`);
                fetchCart();
            }
        } catch (err) { alert('Xatolik yuz berdi'); }
    };

    // Admin
    const addProduct = async (productData) => {
        try {
            const res = await fetch(`${API_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(productData)
            });
            const data = await res.json();
            if (data.success) {
                alert('Mahsulot qo\'shildi!');
                fetchProducts();
            }
        } catch (err) { alert('Xatolik yuz berdi'); }
    };

    const deleteProduct = async (id) => {
        if (!confirm('Mahsulotni o\'chirishni xohlaysizmi?')) return;
        try {
            const res = await fetch(`${API_URL}/products/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await res.json();
            if (data.success) {
                alert('Mahsulot o\'chirildi!');
                fetchProducts();
            }
        } catch (err) { alert('Xatolik yuz berdi'); }
    };

    // Pages
    function HomePage() {
        return (
            <div className="home">
                <h2>Barcha mahsulotlar</h2>
                {loading ? <p>Yuklanmoqda...</p> : (
                    <div className="products-grid">
                        {products.map(p => (
                            <div key={p.id} className="product-card">
                                <img src={p.images?.[0] || 'https://via.placeholder.com/200'} alt={p.name} />
                                <h3>{p.name}</h3>
                                <p className="price">${p.price}</p>
                                <button onClick={() => addToCart(p)}>Savatchaga</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    function LoginPage() {
        const [email, setEmail] = useState('');
        const [password, setPassword] = useState('');
        const [error, setError] = useState('');
        const navigate = useNavigate();

        const handleSubmit = async (e) => {
            e.preventDefault();
            const result = await login(email, password);
            if (result.success) navigate('/');
            else setError(result.message);
        };

        return (
            <div className="auth-container">
                <h2>Kirish</h2>
                {error && <div className="error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
                    <input type="password" placeholder="Parol" value={password} onChange={e => setPassword(e.target.value)} required />
                    <button type="submit">Kirish</button>
                </form>
                <p>Hisobingiz yo'qmi? <Link to="/register">Ro'yxatdan o'tish</Link></p>
            </div>
        );
    }

    function RegisterPage() {
        const [name, setName] = useState('');
        const [email, setEmail] = useState('');
        const [password, setPassword] = useState('');
        const [error, setError] = useState('');
        const navigate = useNavigate();

        const handleSubmit = async (e) => {
            e.preventDefault();
            const result = await register({ name, email, password });
            if (result.success) navigate('/');
            else setError(result.message);
        };

        return (
            <div className="auth-container">
                <h2>Ro'yxatdan o'tish</h2>
                {error && <div className="error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <input type="text" placeholder="Ism" value={name} onChange={e => setName(e.target.value)} required />
                    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
                    <input type="password" placeholder="Parol" value={password} onChange={e => setPassword(e.target.value)} required minLength="6" />
                    <button type="submit">Ro'yxatdan o'tish</button>
                </form>
                <p>Hisobingiz bormi? <Link to="/login">Kirish</Link></p>
            </div>
        );
    }

    function CartPage() {
        useEffect(() => { fetchCart(); }, [user]);

        return (
            <div className="cart">
                <h2>Savatcha</h2>
                {cart.length === 0 ? <p>Savatcha bo'sh</p> : (
                    <div>
                        {cart.map((item, i) => (
                            <div key={i} className="cart-item">
                                <span>{item.name} x{item.quantity} = ${item.price * item.quantity}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    function AdminPage() {
        const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '' });

        const handleSubmit = (e) => {
            e.preventDefault();
            addProduct({ ...newProduct, categoryId: 1, stock: 10 });
            setNewProduct({ name: '', price: '', description: '' });
        };

        return (
            <div className="admin">
                <h2>Admin Panel</h2>
                <div className="add-product">
                    <h3>Yangi mahsulot</h3>
                    <form onSubmit={handleSubmit}>
                        <input placeholder="Nomi" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
                        <input type="number" placeholder="Narxi" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required />
                        <textarea placeholder="Tavsif" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                        <button type="submit">Qo'shish</button>
                    </form>
                </div>
                <div className="products-list">
                    <h3>Mahsulotlar</h3>
                    {products.map(p => (
                        <div key={p.id} className="admin-product">
                            <span>{p.name} - ${p.price}</span>
                            <button onClick={() => deleteProduct(p.id)}>O'chirish</button>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="app">
            <header className="header">
                <h1 className="logo" onClick={() => window.location.href = '/'}>Market</h1>
                <nav>
                    <Link to="/">Bosh sahifa</Link>
                    <Link to="/cart">Savatcha ({cart.length})</Link>
                    {user ? (
                        <>
                            <span>{user.name}</span>
                            {user.role === 'admin' && <Link to="/admin">Admin</Link>}
                            <button onClick={logout}>Chiqish</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Kirish</Link>
                            <Link to="/register">Ro'yxatdan o'tish</Link>
                        </>
                    )}
                </nav>
            </header>

            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/cart" element={user ? <CartPage /> : <LoginPage />} />
                    <Route path="/admin" element={user?.role === 'admin' ? <AdminPage /> : <LoginPage />} />
                </Routes>
            </main>

            <footer className="footer">© 2026 Market</footer>
        </div>
    );
}

export default App;