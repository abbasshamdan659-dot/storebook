const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// All cart routes require authentication
router.use(authMiddleware);

// @route   GET /api/cart
// @desc    Get user's cart items
// @access  Private
router.get('/', async (req, res) => {
    try {
        const [cartItems] = await db.query(
            `SELECT c.id, c.quantity, c.added_at,
              b.id as book_id, b.title, b.author, b.price, b.image_url, b.stock
       FROM cart c
       JOIN books b ON c.book_id = b.id
       WHERE c.user_id = ?
       ORDER BY c.added_at DESC`,
            [req.user.userId]
        );

        // Calculate total
        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        res.json({
            items: cartItems,
            total: total.toFixed(2)
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/cart
// @desc    Add item to cart
// @access  Private
router.post('/', async (req, res) => {
    try {
        const { book_id, quantity = 1 } = req.body;

        // Check if book exists and has stock
        const [books] = await db.query('SELECT * FROM books WHERE id = ?', [book_id]);

        if (books.length === 0) {
            return res.status(404).json({ message: 'Book not found' });
        }

        if (books[0].stock < quantity) {
            return res.status(400).json({ message: 'Insufficient stock' });
        }

        // Check if item already in cart
        const [existingItems] = await db.query(
            'SELECT * FROM cart WHERE user_id = ? AND book_id = ?',
            [req.user.userId, book_id]
        );

        if (existingItems.length > 0) {
            // Update quantity
            const newQuantity = existingItems[0].quantity + quantity;

            if (books[0].stock < newQuantity) {
                return res.status(400).json({ message: 'Insufficient stock' });
            }

            await db.query(
                'UPDATE cart SET quantity = ? WHERE id = ?',
                [newQuantity, existingItems[0].id]
            );

            res.json({ message: 'Cart updated successfully' });
        } else {
            // Add new item
            await db.query(
                'INSERT INTO cart (user_id, book_id, quantity) VALUES (?, ?, ?)',
                [req.user.userId, book_id, quantity]
            );

            res.status(201).json({ message: 'Item added to cart' });
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/cart/:id
// @desc    Update cart item quantity
// @access  Private
router.put('/:id', async (req, res) => {
    try {
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        // Get cart item
        const [cartItems] = await db.query(
            'SELECT c.*, b.stock FROM cart c JOIN books b ON c.book_id = b.id WHERE c.id = ? AND c.user_id = ?',
            [req.params.id, req.user.userId]
        );

        if (cartItems.length === 0) {
            return res.status(404).json({ message: 'Cart item not found' });
        }

        if (cartItems[0].stock < quantity) {
            return res.status(400).json({ message: 'Insufficient stock' });
        }

        await db.query('UPDATE cart SET quantity = ? WHERE id = ?', [quantity, req.params.id]);

        res.json({ message: 'Cart updated successfully' });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/cart/:id
// @desc    Remove item from cart
// @access  Private
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM cart WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Cart item not found' });
        }

        res.json({ message: 'Item removed from cart' });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/cart
// @desc    Clear entire cart
// @access  Private
router.delete('/', async (req, res) => {
    try {
        await db.query('DELETE FROM cart WHERE user_id = ?', [req.user.userId]);
        res.json({ message: 'Cart cleared successfully' });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
