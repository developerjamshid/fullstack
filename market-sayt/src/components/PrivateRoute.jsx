import { Navigate } from 'react-router-dom';

function PrivateRoute({ children }) {
    const token = localStorage.getItem('token');
    console.log('🔑 Token bor mi?', token ? 'HA' : 'YOQ');
    
    if (!token) {
        return <Navigate to="/login" />;
    }
    
    return children;
}

export default PrivateRoute;