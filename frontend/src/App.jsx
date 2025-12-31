import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Books from './pages/Books';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import { useState, useEffect } from 'react';
import api from './services/api';

function App() {
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        const fetchCartCount = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await api.get('/cart');
                    setCartCount(response.data.items.length);
                } catch (err) {
                    console.error('Failed to fetch cart count');
                }
            }
        };

        fetchCartCount();

        // Refresh cart count every 5 seconds if logged in
        const interval = setInterval(fetchCartCount, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <AuthProvider>
            <Router>
                <Navbar cartCount={cartCount} />
                <Routes>
                    <Route path="/" element={<Books />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/orders" element={<Orders />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
