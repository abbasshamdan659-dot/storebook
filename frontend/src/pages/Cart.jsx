import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Cart = () => {
    const [cartData, setCartData] = useState({ items: [], total: 0 });
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState({});

    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchCart();
    }, [user, navigate]);

    const fetchCart = async () => {
        try {
            const response = await api.get('/cart');
            setCartData(response.data);
        } catch (err) {
            console.error('Failed to load cart:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (cartItemId, newQuantity) => {
        if (newQuantity < 1) return;

        setUpdating({ ...updating, [cartItemId]: true });

        try {
            await api.put(`/cart/${cartItemId}`, { quantity: newQuantity });
            await fetchCart();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update quantity');
        } finally {
            setUpdating({ ...updating, [cartItemId]: false });
        }
    };

    const removeItem = async (cartItemId) => {
        if (!confirm('Remove this item from cart?')) return;

        try {
            await api.delete(`/cart/${cartItemId}`);
            await fetchCart();
        } catch (err) {
            alert('Failed to remove item');
        }
    };

    const clearCart = async () => {
        if (!confirm('Clear entire cart?')) return;

        try {
            await api.delete('/cart');
            await fetchCart();
        } catch (err) {
            alert('Failed to clear cart');
        }
    };

    const placeOrder = async () => {
        if (cartData.items.length === 0) {
            alert('Your cart is empty');
            return;
        }

        if (!confirm(`Place order for $${cartData.total}?`)) return;

        try {
            const response = await api.post('/orders');
            alert(`Order placed successfully! Order #${response.data.orderId}\nTotal: $${response.data.totalAmount}`);
            navigate('/orders');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to place order');
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (cartData.items.length === 0) {
        return (
            <div className="page">
                <div className="container">
                    <div className="page-header">
                        <h1 className="page-title">Shopping Cart</h1>
                    </div>

                    <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-xl)' }}>
                        <h2>Your cart is empty</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--spacing-sm)' }}>
                            Start adding some books to your cart!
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
                    <h1 className="page-title">Shopping Cart</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {cartData.items.length} {cartData.items.length === 1 ? 'item' : 'items'} in your cart
                    </p>
                </div>

                <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                    {cartData.items.map((item) => (
                        <div key={item.id} className="card">
                            <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
                                <img
                                    src={item.image_url}
                                    alt={item.title}
                                    style={{
                                        width: '120px',
                                        height: '160px',
                                        objectFit: 'cover',
                                        borderRadius: 'var(--radius-sm)'
                                    }}
                                />

                                <div style={{ flex: 1 }}>
                                    <h3>{item.title}</h3>
                                    <p style={{ color: 'var(--accent-bright)' }}>by {item.author}</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        Stock: {item.stock}
                                    </p>
                                </div>

                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--accent-bright)' }}>
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                        ${item.price} each
                                    </p>

                                    <div style={{
                                        display: 'flex',
                                        gap: 'var(--spacing-xs)',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        marginTop: 'var(--spacing-sm)'
                                    }}>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            className="btn btn-secondary btn-small"
                                            disabled={updating[item.id] || item.quantity <= 1}
                                        >
                                            -
                                        </button>

                                        <span style={{
                                            padding: '0 var(--spacing-sm)',
                                            fontWeight: '600',
                                            minWidth: '40px',
                                            textAlign: 'center'
                                        }}>
                                            {item.quantity}
                                        </span>

                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            className="btn btn-secondary btn-small"
                                            disabled={updating[item.id] || item.quantity >= item.stock}
                                        >
                                            +
                                        </button>

                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="btn btn-danger btn-small"
                                            style={{ marginLeft: 'var(--spacing-sm)' }}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="card" style={{ marginTop: 'var(--spacing-lg)' }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--spacing-md)'
                    }}>
                        <h2>Total:</h2>
                        <h2 style={{ color: 'var(--accent-bright)' }}>${cartData.total}</h2>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        <button onClick={placeOrder} className="btn btn-primary" style={{ flex: 1 }}>
                            Proceed to Checkout
                        </button>
                        <button onClick={clearCart} className="btn btn-secondary">
                            Clear Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
