const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// All order routes require authentication
router.use(authMiddleware);

// @route   POST /api/orders
// @desc    Place an order from cart items
// @access  Private
router.post('/', async (req, res) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Get user's cart items with book details
        const [cartItems] = await connection.query(
            `SELECT c.id, c.quantity, c.book_id,
              b.title, b.price, b.stock
       FROM cart c
       JOIN books b ON c.book_id = b.id
       WHERE c.user_id = ?`,
            [req.user.userId]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // Validate stock availability
        for (const item of cartItems) {
            if (item.stock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({
                    message: `Insufficient stock for "${item.title}". Available: ${item.stock}, Requested: ${item.quantity}`
                });
            }
        }

        // Calculate total amount
        const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Create order
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
            [req.user.userId, totalAmount, 'completed']
        );

        const orderId = orderResult.insertId;

        // Insert order items and update stock
        for (const item of cartItems) {
            // Insert order item
            await connection.query(
                'INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.book_id, item.quantity, item.price]
            );

            // Reduce book stock
            await connection.query(
                'UPDATE books SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.book_id]
            );
        }

        // Clear user's cart
        await connection.query('DELETE FROM cart WHERE user_id = ?', [req.user.userId]);

        await connection.commit();

        res.status(201).json({
            message: 'Order placed successfully',
            orderId,
            totalAmount: totalAmount.toFixed(2),
            itemCount: cartItems.length
        });

    } catch (error) {
        await connection.rollback();
        console.error('Order placement error:', error);
        res.status(500).json({ message: 'Failed to place order' });
    } finally {
        connection.release();
    }
});

// @route   GET /api/orders
// @desc    Get user's order history
// @access  Private
router.get('/', async (req, res) => {
    try {
        // Get orders with items
        const [orders] = await db.query(
            `SELECT o.id, o.total_amount, o.status, o.created_at,
              GROUP_CONCAT(
                CONCAT(oi.quantity, 'x ', b.title)
                SEPARATOR ', '
              ) as items,
              COUNT(oi.id) as item_count
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN books b ON oi.book_id = b.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
            [req.user.userId]
        );

        res.json(orders);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ message: 'Failed to fetch orders' });
    }
});

// @route   GET /api/orders/:id
// @desc    Get single order details
// @access  Private
router.get('/:id', async (req, res) => {
    try {
        // Get order
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Get order items
        const [items] = await db.query(
            `SELECT oi.*, b.title, b.author, b.image_url
       FROM order_items oi
       JOIN books b ON oi.book_id = b.id
       WHERE oi.order_id = ?`,
            [req.params.id]
        );

        res.json({
            order: orders[0],
            items
        });
    } catch (error) {
        console.error('Get order details error:', error);
        res.status(500).json({ message: 'Failed to fetch order details' });
    }
});

module.exports = router;
