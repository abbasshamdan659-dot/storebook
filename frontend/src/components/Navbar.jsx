import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = ({ cartCount = 0 }) => {
    const { user, logout } = useContext(AuthContext);

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <Link to="/" className="navbar-brand">
                    📚 Bookstore
                </Link>

                <div className="navbar-links">
                    <Link to="/" className="nav-link">Books</Link>

                    {user ? (
                        <>
                            <Link to="/orders" className="nav-link">Orders</Link>
                            <Link to="/cart" className="nav-link">
                                <span className="cart-icon">
                                    🛒
                                    {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                                </span>
                            </Link>
                            <span className="nav-link" style={{ color: 'var(--accent-bright)' }}>
                                {user.username}
                            </span>
                            <button onClick={logout} className="btn btn-secondary btn-small">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-primary btn-small">Login</Link>
                            <Link to="/signup" className="btn btn-secondary btn-small">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
