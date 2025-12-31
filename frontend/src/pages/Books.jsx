import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [addingToCart, setAddingToCart] = useState({});

    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            const response = await api.get('/books');
            setBooks(response.data);
        } catch (err) {
            setError('Failed to load books');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (bookId) => {
        if (!user) {
            navigate('/login');
            return;
        }

        setAddingToCart({ ...addingToCart, [bookId]: true });

        try {
            await api.post('/cart', { book_id: bookId, quantity: 1 });
            alert('Book added to cart!');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add to cart');
        } finally {
            setAddingToCart({ ...addingToCart, [bookId]: false });
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page">
                <div className="container">
                    <div className="alert alert-error">{error}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Discover Amazing Books</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                        Browse our collection of {books.length} books
                    </p>
                </div>

                <div className="grid grid-3">
                    {books.map((book) => (
                        <div key={book.id} className="card">
                            <img
                                src={book.image_url}
                                alt={book.title}
                                style={{
                                    width: '100%',
                                    height: '300px',
                                    objectFit: 'cover',
                                    borderRadius: 'var(--radius-sm)',
                                    marginBottom: 'var(--spacing-md)'
                                }}
                            />

                            <h3 style={{ marginBottom: 'var(--spacing-xs)' }}>{book.title}</h3>
                            <p style={{ color: 'var(--accent-bright)', marginBottom: 'var(--spacing-xs)' }}>
                                by {book.author}
                            </p>

                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '0.9rem',
                                marginBottom: 'var(--spacing-md)',
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}>
                                {book.description}
                            </p>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: 'auto'
                            }}>
                                <span style={{
                                    fontSize: '1.5rem',
                                    fontWeight: '700',
                                    color: 'var(--accent-bright)'
                                }}>
                                    ${book.price}
                                </span>

                                <button
                                    onClick={() => handleAddToCart(book.id)}
                                    className="btn btn-primary"
                                    disabled={addingToCart[book.id] || book.stock === 0}
                                >
                                    {book.stock === 0 ? 'Out of Stock' : addingToCart[book.id] ? 'Adding...' : 'Add to Cart'}
                                </button>
                            </div>

                            <p style={{
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)',
                                marginTop: 'var(--spacing-xs)'
                            }}>
                                {book.stock} in stock • {book.category}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Books;
