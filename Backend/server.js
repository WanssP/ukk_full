const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const md5 = require('md5');
const axios = require('axios'); // ✅ Tambah axios untuk proxy image

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'library_management'
});

db.connect(err => {
    if (err) throw err;
    console.log('Database connected');
});

// Middleware untuk verifikasi token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: 'No token provided' });
    
    const userId = token.replace('Bearer ', '');
    db.query('SELECT * FROM user WHERE id = ?', [userId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(401).json({ error: 'Invalid token' });
        }
        req.user = results[0];
        next();
    });
};

app.get('/', (req, res) => {
    res.json({ message: 'Backend berjalan!' });
});

// ✅ Proxy Image — agar gambar dari URL manapun bisa ditampilkan tanpa CORS
app.get('/api/proxy-image', async (req, res) => {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({ error: 'URL parameter is required' });
    }

    // Validasi URL harus http/https
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 8000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': new URL(url).origin,
                'Cache-Control': 'no-cache'
            }
        });

        const contentType = response.headers['content-type'] || 'image/jpeg';

        // Pastikan response adalah gambar
        if (!contentType.startsWith('image/')) {
            return res.status(400).json({ error: 'URL does not point to an image' });
        }

        // Cache gambar di browser selama 1 hari
        res.set('Content-Type', contentType);
        res.set('Cache-Control', 'public, max-age=86400');
        res.set('Access-Control-Allow-Origin', '*');
        res.send(response.data);

    } catch (err) {
        console.error('Proxy image error:', err.message);
        // Kirim 302 redirect ke placeholder jika gagal
        res.status(500).json({ error: 'Failed to fetch image', detail: err.message });
    }
});

// Auth endpoints
app.post('/api/register', (req, res) => {
    const { username, password, email } = req.body;
    const hashedPassword = md5(password);
    
    db.query(
        'INSERT INTO user (username, password, email, role) VALUES (?, ?, ?, ?)',
        [username, hashedPassword, email, 'user'],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'Username or email already exists' });
                }
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Registration successful' });
        }
    );
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = md5(password);
    
    db.query(
        'SELECT * FROM user WHERE username = ? AND password = ?',
        [username, hashedPassword],
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0) {
                return res.status(401).json({ error: 'Invalid username or password' });
            }
            
            const user = results[0];
            delete user.password;
            res.json({ 
                success: true, 
                user: user,
                token: user.id.toString()
            });
        }
    );
});

// Books CRUD
app.get('/api/books', (req, res) => {
    db.query('SELECT * FROM books ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/api/books/:id', (req, res) => {
    db.query('SELECT * FROM books WHERE id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results[0]);
    });
});

app.post('/api/books', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    const { title, author, publisher, year, isbn, category, stock, description, cover_image } = req.body;
    db.query(
        'INSERT INTO books (title, author, publisher, year, isbn, category, stock, description, cover_image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [title, author, publisher, year, isbn, category, stock, description, cover_image],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: result.insertId });
        }
    );
});

app.put('/api/books/:id', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    const { title, author, publisher, year, isbn, category, stock, description, cover_image } = req.body;
    db.query(
        'UPDATE books SET title=?, author=?, publisher=?, year=?, isbn=?, category=?, stock=?, description=?, cover_image=? WHERE id=?',
        [title, author, publisher, year, isbn, category, stock, description, cover_image, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

app.delete('/api/books/:id', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    db.query('DELETE FROM books WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Transactions CRUD
app.get('/api/transactions', verifyToken, (req, res) => {
    let query = `
        SELECT t.*, u.username, b.title as book_title 
        FROM transactions t
        JOIN user u ON t.user_id = u.id
        JOIN books b ON t.book_id = b.id
    `;
    
    if (req.user.role === 'user') {
        query += ' WHERE t.user_id = ' + req.user.id;
    }
    
    query += ' ORDER BY t.created_at DESC';
    
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// User membuat permintaan peminjaman (status: pending)
app.post('/api/transactions', verifyToken, (req, res) => {
    const { book_id, borrow_date, due_date, kelas, notes } = req.body;
    const user_id = req.user.id;

    if (!kelas) {
        return res.status(400).json({ error: 'Kelas wajib diisi' });
    }

    db.query('SELECT stock FROM books WHERE id = ?', [book_id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(400).json({ error: 'Book not found' });
        }
        if (results[0].stock <= 0) {
            return res.status(400).json({ error: 'Book out of stock' });
        }

        db.query(
            'SELECT COUNT(*) as total FROM transactions WHERE user_id = ? AND status IN ("pending", "borrowed")',
            [user_id],
            (err, countResults) => {
                if (err) return res.status(500).json({ error: err.message });
                if (countResults[0].total >= 3) {
                    return res.status(400).json({ 
                        error: 'Kamu sudah meminjam/memiliki 3 buku aktif. Kembalikan buku terlebih dahulu.' 
                    });
                }

                db.query(
                    'INSERT INTO transactions (user_id, book_id, borrow_date, due_date, kelas, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [user_id, book_id, borrow_date, due_date, kelas, notes || null, 'pending'],
                    (err, result) => {
                        if (err) return res.status(500).json({ error: err.message });
                        res.json({ 
                            success: true, 
                            id: result.insertId,
                            message: 'Borrow request created. Waiting for admin approval.' 
                        });
                    }
                );
            }
        );
    });
});

// Admin approve peminjaman (pending -> borrowed)
app.put('/api/transactions/:id/approve', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    const transactionId = req.params.id;
    
    db.query('SELECT * FROM transactions WHERE id = ?', [transactionId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        
        const transaction = results[0];
        if (transaction.status !== 'pending') {
            return res.status(400).json({ error: 'Only pending transactions can be approved' });
        }
        
        db.query('SELECT stock FROM books WHERE id = ?', [transaction.book_id], (err, bookResults) => {
            if (err) return res.status(500).json({ error: err.message });
            if (bookResults[0].stock <= 0) {
                return res.status(400).json({ error: 'Book out of stock' });
            }
            
            db.query('UPDATE books SET stock = stock - 1 WHERE id = ?', [transaction.book_id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                
                db.query(
                    'UPDATE transactions SET status = ? WHERE id = ?',
                    ['borrowed', transactionId],
                    (err) => {
                        if (err) return res.status(500).json({ error: err.message });
                        res.json({ success: true, message: 'Borrow request approved' });
                    }
                );
            });
        });
    });
});

// Admin reject peminjaman (pending -> rejected)
app.put('/api/transactions/:id/reject', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    const transactionId = req.params.id;
    const { reason } = req.body;
    
    db.query('SELECT * FROM transactions WHERE id = ?', [transactionId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        
        const transaction = results[0];
        if (transaction.status !== 'pending') {
            return res.status(400).json({ error: 'Only pending transactions can be rejected' });
        }
        
        db.query(
            'UPDATE transactions SET status = ?, notes = ? WHERE id = ?',
            ['rejected', reason || 'Rejected by admin', transactionId],
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: 'Borrow request rejected' });
            }
        );
    });
});

// User request pengembalian (borrowed -> return_requested)
app.put('/api/transactions/:id/request-return', verifyToken, (req, res) => {
    const transactionId = req.params.id;
    
    db.query('SELECT * FROM transactions WHERE id = ?', [transactionId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        
        const transaction = results[0];
        if (transaction.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        
        if (transaction.status !== 'borrowed') {
            return res.status(400).json({ error: 'Only borrowed books can be returned' });
        }
        
        db.query(
            'UPDATE transactions SET status = ? WHERE id = ?',
            ['return_requested', transactionId],
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ 
                    success: true, 
                    message: 'Return request submitted. Waiting for admin confirmation.' 
                });
            }
        );
    });
});

// Admin confirm pengembalian (return_requested -> returned)
app.put('/api/transactions/:id/confirm-return', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    const transactionId = req.params.id;
    const return_date = new Date().toISOString().split('T')[0];
    
    db.query('SELECT * FROM transactions WHERE id = ?', [transactionId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        
        const transaction = results[0];
        if (transaction.status !== 'return_requested') {
            return res.status(400).json({ error: 'Only return requested transactions can be confirmed' });
        }
        
        const dueDate = new Date(transaction.due_date);
        const returnDate = new Date(return_date);
        let fine = 0;
        
        if (returnDate > dueDate) {
            const diffDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
            db.query('SELECT key_value FROM app_data WHERE key_name = "fine_per_day"', (err, appData) => {
                const finePerDay = appData && appData[0]?.key_value ? parseInt(appData[0].key_value) : 1000;
                fine = diffDays * finePerDay;
                updateTransaction(transaction, return_date, fine);
            });
        } else {
            updateTransaction(transaction, return_date, fine);
        }
        
        function updateTransaction(transaction, return_date, fine) {
            db.query(
                'UPDATE transactions SET return_date = ?, status = ?, fine = ? WHERE id = ?',
                [return_date, 'returned', fine, transactionId],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    db.query('UPDATE books SET stock = stock + 1 WHERE id = ?', [transaction.book_id], (err) => {
                        if (err) return res.status(500).json({ error: err.message });
                        res.json({ 
                            success: true, 
                            fine: fine,
                            message: 'Return confirmed successfully' 
                        });
                    });
                }
            );
        }
    });
});

// Admin langsung return (backward compatibility)
app.put('/api/transactions/:id/return', verifyToken, (req, res) => {
    const transactionId = req.params.id;
    const return_date = new Date().toISOString().split('T')[0];
    
    db.query('SELECT * FROM transactions WHERE id = ?', [transactionId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const transaction = results[0];
        if (transaction.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        
        const dueDate = new Date(transaction.due_date);
        const returnDate = new Date(return_date);
        let fine = 0;
        
        if (returnDate > dueDate) {
            const diffDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
            db.query('SELECT key_value FROM app_data WHERE key_name = "fine_per_day"', (err, appData) => {
                const finePerDay = appData && appData[0]?.key_value ? parseInt(appData[0].key_value) : 1000;
                fine = diffDays * finePerDay;
                updateTransaction(transaction, return_date, fine);
            });
        } else {
            updateTransaction(transaction, return_date, fine);
        }
        
        function updateTransaction(transaction, return_date, fine) {
            db.query(
                'UPDATE transactions SET return_date = ?, status = ?, fine = ? WHERE id = ?',
                [return_date, 'returned', fine, transactionId],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    db.query('UPDATE books SET stock = stock + 1 WHERE id = ?', [transaction.book_id], (err) => {
                        if (err) return res.status(500).json({ error: err.message });
                        res.json({ success: true, fine: fine });
                    });
                }
            );
        }
    });
});

app.delete('/api/transactions/:id', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    db.query('DELETE FROM transactions WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// App Data CRUD
app.get('/api/appdata', (req, res) => {
    db.query('SELECT * FROM app_data', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.put('/api/appdata/:key', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin only' });
    }
    
    const { key_value } = req.body;
    db.query(
        'UPDATE app_data SET key_value = ? WHERE key_name = ?',
        [key_value, req.params.key],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});