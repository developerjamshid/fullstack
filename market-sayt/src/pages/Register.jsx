import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { register } = useAuth();  // BU QATOR BORLIGINI TEKSHIRING
    const navigate = useNavigate();

    console.log('Register.js - register funksiyasi:', register); // TEKSHIRISH

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            console.log('📤 Register so\'rov:', formData);
            
            const result = await register(formData);
            console.log('📥 Register natija:', result);
            
            if (result.success) {
                navigate('/');
            } else {
                setError(result.message || 'Ro\'yxatdan o\'tishda xatolik');
            }
        } catch (err) {
            console.error(' Register xatosi:', err);
            setError('Serverga ulanishda xatolik');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <h2>Ro'yxatdan o'tish</h2>
            
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Ism:</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label>Email:</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label>Parol:</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength="6"
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label>Telefon (ixtiyoriy):</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label>Manzil (ixtiyoriy):</label>
                    <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows="2"
                        disabled={loading}
                    />
                </div>

                <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={loading}
                >
                    {loading ? 'Ro\'yxatdan o\'tish...' : 'Ro\'yxatdan o\'tish'}
                </button>
            </form>

            <p className="auth-link">
                Hisobingiz bormi? <Link to="/login">Kirish</Link>
            </p>
        </div>
    );
}

export default Register;