const express = require('express');
const router = express.Router();
const db = require('../config/db');

// @route   GET /api/books
// @desc    Get all books
// @access  Public
router.get('/', async (req, res) => {
    try {
        const [books] = await db.query('SELECT * FROM books ORDER BY created_at DESC');
        res.json(books);
    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/books/:id
// @desc    Get single book by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const [books] = await db.query('SELECT * FROM books WHERE id = ?', [req.params.id]);

        if (books.length === 0) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.json(books[0]);
    } catch (error) {
        console.error('Get book error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/books
// @desc    Add a new book (for demo/admin purposes)
// @access  Public (should be protected in production)
router.post('/', async (req, res) => {
    try {
        const { title, author, description, price, image_url, stock, category } = req.body;

        const [result] = await db.query(
            'INSERT INTO books (title, author, description, price, image_url, stock, category) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, author, description, price, image_url, stock, category]
        );

        res.status(201).json({
            message: 'Book added successfully',
            bookId: result.insertId
        });
    } catch (error) {
        console.error('Add book error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
