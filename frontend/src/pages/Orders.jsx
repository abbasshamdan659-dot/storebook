import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null);

    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, [user, navigate]);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders');
            setOrders(response.data);
        } catch (err) {
            console.error('Failed to load orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const viewOrderDetails = async (orderId) => {
        try {
            const response = await api.get(`/orders/${orderId}`);
            setOrderDetails(response.data);
            setSelectedOrder(orderId);
        } catch (err) {
            alert('Failed to load order details');
        }
    };

    const closeDetails = () => {
        setSelectedOrder(null);
        setOrderDetails(null);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="page">
                <div className="container">
                    <div className="page-header">
                        <h1 className="page-title">My Orders</h1>
                    </div>

                    <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-xl)' }}>
                        <h2>No orders yet</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--spacing-sm)' }}>
                            Start shopping and place your first order!
                        </p>
                        <button
                            onClick={() => navigate('/')}
                            className="btn btn-primary"
                            style={{ marginTop: 'var(--spacing-md)' }}
                        >
                            Browse Books
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">My Orders</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
                    </p>
                </div>

                <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                    {orders.map((order) => (
                        <div key={order.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-sm)' }}>
                                <div>
                                    <h3 style={{ marginBottom: 'var(--spacing-xs)' }}>Order #{order.id}</h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        {formatDate(order.created_at)}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--accent-bright)' }}>
                                        ${parseFloat(order.total_amount).toFixed(2)}
                                    </p>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: 'var(--radius-sm)',
                                        background: 'rgba(76, 175, 80, 0.2)',
                                        color: 'var(--success)',
                                        fontSize: '0.85rem',
                                        fontWeight: '600',
                                        marginTop: 'var(--spacing-xs)'
                                    }}>
                                        {order.status}
                                    </span>
                                </div>
                            </div>

                            <div style={{
                                padding: 'var(--spacing-sm)',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: 'var(--radius-sm)',
                                marginBottom: 'var(--spacing-sm)'
                            }}>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    <strong>{order.item_count}</strong> {order.item_count === 1 ? 'item' : 'items'}: {order.items}
                                </p>
                            </div>

                            <button
                                onClick={() => viewOrderDetails(order.id)}
                                className="btn btn-secondary btn-small"
                            >
                                View Details
                            </button>
                        </div>
                    ))}
                </div>

                {/* Order Details Modal */}
                {selectedOrder && orderDetails && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: 'var(--spacing-md)'
                    }} onClick={closeDetails}>
                        <div className="card" style={{
                            maxWidth: '600px',
                            width: '100%',
                            maxHeight: '80vh',
                            overflow: 'auto'
                        }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                                <h2>Order #{orderDetails.order.id}</h2>
                                <button onClick={closeDetails} className="btn btn-secondary btn-small">✕</button>
                            </div>

                            <div style={{ marginBottom: 'var(--spacing-md)' }}>
                                <p style={{ color: 'var(--text-secondary)' }}>
                                    Placed on: {formatDate(orderDetails.order.created_at)}
                                </p>
                                <p style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--accent-bright)', marginTop: 'var(--spacing-xs)' }}>
                                    Total: ${parseFloat(orderDetails.order.total_amount).toFixed(2)}
                                </p>
                            </div>

                            <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Order Items</h3>

                            <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                                {orderDetails.items.map((item) => (
                                    <div key={item.id} style={{
                                        display: 'flex',
                                        gap: 'var(--spacing-sm)',
                                        padding: 'var(--spacing-sm)',
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}>
                                        <img
                                            src={item.image_url}
                                            alt={item.title}
                                            style={{
                                                width: '60px',
                                                height: '80px',
                                                objectFit: 'cover',
                                                borderRadius: 'var(--radius-sm)'
                                            }}
                                        />
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{item.title}</h4>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                by {item.author}
                                            </p>
                                            <p style={{ color: 'var(--accent-bright)', marginTop: '0.25rem' }}>
                                                {item.quantity} × ${parseFloat(item.price).toFixed(2)} = ${(item.quantity * item.price).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
