import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

function Login() {
    const [email, setEmail] = useState('admin@admin.com');
    const [password, setPassword] = useState('admin123');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [debugInfo, setDebugInfo] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setDebugInfo('');
        
        try {
            console.log('1️⃣ Login so\'rov yuborilmoqda:', { email, password });
            setDebugInfo('1. So\'rov yuborilmoqda...');
            
            const response = await fetch('http://localhost:4001/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            console.log('2️⃣ Response status:', response.status);
            setDebugInfo(`2. Response status: ${response.status}`);
            
            const data = await response.json();
            console.log('3️⃣ Server javobi:', data);
            setDebugInfo(`3. Server javobi: ${JSON.stringify(data)}`);
            
            if (data.success) {
                console.log('4️⃣ Token olish:', data.data.token);
                console.log('5️⃣ User olish:', data.data.user);
                
                // TOKEN VA USER NI SAQLASH
                localStorage.setItem('token', data.data.token);
                localStorage.setItem('user', JSON.stringify(data.data.user));
                
                console.log('6️⃣ localStorage token:', localStorage.getItem('token'));
                console.log('7️⃣ localStorage user:', localStorage.getItem('user'));
                
                setDebugInfo('6-7. Token va user saqlandi');
                
                // TEKSHIRISH - localStorage ga yozilganligiga ishonch hosil qilish
                const savedToken = localStorage.getItem('token');
                const savedUser = localStorage.getItem('user');
                
                if (!savedToken || !savedUser) {
                    console.error('❌ Token yoki user saqlanmadi!');
                    setError('Token saqlashda xatolik');
                    setLoading(false);
                    return;
                }
                
                console.log('8️ Foydalanuvchi roli:', data.data.user.role);
                
                // Admin panelga o'tish
                if (data.data.user.role === 'admin') {
                    console.log('9️⃣ Admin panelga o\'tilmoqda');
                    setDebugInfo('9. Admin panelga o\'tilmoqda');
                    navigate('/admin');
                } else {
                    console.log('9️⃣ Bosh sahifaga o\'tilmoqda');
                    setDebugInfo('9. Bosh sahifaga o\'tilmoqda');
                    navigate('/');
                }
            } else {
                console.log('❌ Server xatolik qaytardi:', data.message);
                setError(data.message || 'Login xatolik');
                setDebugInfo(`❌ Xatolik: ${data.message}`);
            }
        } catch (err) {
            console.error('❌ Catch xatosi:', err);
            setError('Serverga ulanishda xatolik: ' + err.message);
            setDebugInfo(`❌ Catch xatosi: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // TEST: localStorage ni tekshirish
    const checkLocalStorage = () => {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        alert(`Token: ${token ? 'BOR' : 'YOQ'}\nUser: ${user ? 'BOR' : 'YOQ'}`);
        console.log('LocalStorage token:', token);
        console.log('LocalStorage user:', user);
    };

    return (
        <div className="auth-container">
            <h2>Kirish</h2>
            
            {error && <div className="error-message">{error}</div>}
            
            {debugInfo && (
                <div style={{ 
                    background: '#f0f0f0', 
                    padding: '10px', 
                    margin: '10px 0',
                    borderRadius: '5px',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                }}>
                    <strong>Debug:</strong> {debugInfo}
                </div>
            )}
            
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Email:</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label>Parol:</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>

                <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={loading}
                >
                    {loading ? 'Kirish...' : 'Kirish'}
                </button>
            </form>

            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                <button 
                    onClick={checkLocalStorage}
                    style={{
                        padding: '5px 10px',
                        background: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    localStorage ni tekshirish
                </button>
                
                <button 
                    onClick={() => {
                        localStorage.clear();
                        alert('LocalStorage tozalandi');
                        checkLocalStorage();
                    }}
                    style={{
                        padding: '5px 10px',
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    localStorage tozalash
                </button>
            </div>

            <div className="demo-info">
                <p><strong>Admin:</strong> admin@admin.com / admin123</p>
            </div>
        </div>
    );
}

export default Login;