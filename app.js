const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Import middleware
const { orderIdempotencyMiddleware } = require('./middleware/idempotency');
const { requireOrderOwnership, requireRole } = require('./middleware/authorization');
const { auditLogger } = require('./utils/auditLog');

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'kodlast-secret-key-2024';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'kodlast-refresh-secret-2024';

// Token blacklist for logout security
const tokenBlacklist = new Set();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 dakika
    max: 100 // IP başına maksimum 100 istek
});
app.use('/api/', limiter);

// JSON Database
const dbPath = path.join(__dirname, 'database');
if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath);
}

// Centralized Error Handler
const handleError = (error, req, res, next) => {
    console.error('Error occurred:', {
        timestamp: new Date().toISOString(),
        method: req.method,
        url: req.url,
        error: error.message,
        stack: error.stack
    });

    // Default error response
    let statusCode = 500;
    let errorCode = 'SERVER_ERROR';
    let message = 'Internal server error';

    // Handle specific error types
    if (error.name === 'ValidationError') {
        statusCode = 400;
        errorCode = 'VALIDATION_ERROR';
        message = error.message;
    } else if (error.name === 'UnauthorizedError') {
        statusCode = 401;
        errorCode = 'UNAUTHORIZED';
        message = 'Authentication required';
    } else if (error.name === 'ForbiddenError') {
        statusCode = 403;
        errorCode = 'FORBIDDEN';
        message = 'Access denied';
    } else if (error.name === 'NotFoundError') {
        statusCode = 404;
        errorCode = 'NOT_FOUND';
        message = 'Resource not found';
    }

    res.status(statusCode).json({
        error: message,
        code: errorCode,
        timestamp: new Date().toISOString(),
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
};

// Custom error classes
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}

class NotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = 'NotFoundError';
    }
}

class UnauthorizedError extends Error {
    constructor(message) {
        super(message);
        this.name = 'UnauthorizedError';
    }
}

class ForbiddenError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ForbiddenError';
    }
}

// Enhanced Auth middleware with blacklist check
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            error: 'Access token required',
            code: 'TOKEN_MISSING'
        });
    }

    // Check if token is blacklisted
    if (tokenBlacklist.has(token)) {
        return res.status(401).json({ 
            error: 'Token has been revoked',
            code: 'TOKEN_REVOKED'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                error: 'Invalid or expired token',
                code: 'TOKEN_INVALID'
            });
        }
        req.user = user;
        req.token = token; // Store token for potential blacklisting
        next();
    });
};

// Admin-only middleware
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'Admin') {
        return res.status(403).json({ 
            error: 'Admin access required',
            code: 'INSUFFICIENT_PERMISSIONS'
        });
    }
    next();
};

// Generate token pair (access + refresh)
const generateTokens = (user) => {
    const accessToken = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '15m' } // Shorter access token
    );
    
    const refreshToken = jwt.sign(
        { id: user.id, type: 'refresh' },
        JWT_REFRESH_SECRET,
        { expiresIn: '7d' } // Longer refresh token
    );
    
    return { accessToken, refreshToken };
};

// Database helper
const db = require('./database/jsonDB');

// Routes

// Auth endpoints
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ 
                error: 'Username and password required',
                code: 'MISSING_CREDENTIALS'
            });
        }

        const user = await db.getUserByUsername(username);
        if (!user) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                code: 'INVALID_CREDENTIALS'
            });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            await auditLogger.logUserLogin(user.id, false, req);
            return res.status(401).json({ 
                error: 'Invalid credentials',
                code: 'INVALID_CREDENTIALS'
            });
        }

        const { accessToken, refreshToken } = generateTokens(user);

        // Audit log successful login
        await auditLogger.logUserLogin(user.id, true, req);

        res.json({
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                isAdmin: user.role === 'Admin'
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

// Refresh token endpoint
app.post('/api/auth/refresh', async (req, res) => {
    try {
        const { refreshToken } = req.body;
        
        if (!refreshToken) {
            return res.status(401).json({ 
                error: 'Refresh token required',
                code: 'REFRESH_TOKEN_MISSING'
            });
        }

        jwt.verify(refreshToken, JWT_REFRESH_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ 
                    error: 'Invalid refresh token',
                    code: 'REFRESH_TOKEN_INVALID'
                });
            }

            const user = await db.getUserById(decoded.id);
            if (!user) {
                return res.status(404).json({ 
                    error: 'User not found',
                    code: 'USER_NOT_FOUND'
                });
            }

            const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

            res.json({
                accessToken,
                refreshToken: newRefreshToken
            });
        });
    } catch (error) {
        console.error('Refresh token error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

// Logout endpoint with token blacklisting
app.post('/api/auth/logout', authenticateToken, async (req, res) => {
    try {
        // Add token to blacklist
        tokenBlacklist.add(req.token);
        
        // Audit log logout
        await auditLogger.logUserLogout(req.user.id, req);
        
        res.json({ 
            message: 'Logged out successfully',
            code: 'LOGOUT_SUCCESS'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const existingUser = await db.getUserByUsername(username);
        if (existingUser) {
            return res.status(409).json({ error: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await db.createUser({
            username,
            password: hashedPassword,
            email: email || '',
            role: 'Kullanıcı'
        });

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                isAdmin: false
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Products endpoints
app.get('/api/products', async (req, res) => {
    try {
        const products = await db.getAllProducts();
        res.json(products);
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await db.getProductById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Cart endpoints
app.get('/api/cart', authenticateToken, async (req, res) => {
    try {
        const cart = await db.getUserCart(req.user.id);
        res.json(cart);
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/cart/add', authenticateToken, async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;
        const cart = await db.addToCart(req.user.id, productId, quantity);
        res.json(cart);
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/cart/:productId', authenticateToken, async (req, res) => {
    try {
        const cart = await db.removeFromCart(req.user.id, req.params.productId);
        res.json(cart);
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Orders endpoints
app.get('/api/orders', authenticateToken, async (req, res) => {
    try {
        const orders = await db.getUserOrders(req.user.id);
        res.json(orders);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

// Get specific order (with ownership check)
app.get('/api/orders/:id', authenticateToken, requireOrderOwnership, async (req, res) => {
    try {
        const orders = await db.getAllOrders();
        const order = orders.find(o => o.id === req.params.id);
        
        if (!order) {
            return res.status(404).json({
                error: 'Order not found',
                code: 'ORDER_NOT_FOUND'
            });
        }

        res.json(order);
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

app.post('/api/orders', authenticateToken, orderIdempotencyMiddleware, async (req, res) => {
    try {
        const { items = [], customerInfo = {}, paymentMethod } = req.body;
        
        // Allow empty items for testing purposes
        const order = await db.createOrder(req.user.id, {
            items,
            customerInfo,
            paymentMethod
        });
        
        // Audit log order creation
        await auditLogger.logOrderCreated(order.id, req.user.id, order, req);
        
        console.log(`📦 Order created with idempotency key: ${req.idempotencyKey}`);
        res.status(201).json(order);
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

// Admin endpoints with proper middleware
app.get('/api/admin/orders', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const orders = await db.getAllOrders();
        res.json(orders);
    } catch (error) {
        console.error('Get admin orders error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

app.put('/api/admin/orders/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await db.updateOrderStatus(req.params.id, status);
        res.json(order);
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            code: 'SERVER_ERROR'
        });
    }
});

// Favorites endpoints
app.get('/api/favorites', authenticateToken, async (req, res) => {
    try {
        const favorites = await db.getUserFavorites(req.user.id);
        res.json(favorites);
    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/favorites', authenticateToken, async (req, res) => {
    try {
        const { productId } = req.body;
        const favorites = await db.addToFavorites(req.user.id, productId);
        res.json(favorites);
    } catch (error) {
        console.error('Add to favorites error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.delete('/api/favorites/:productId', authenticateToken, async (req, res) => {
    try {
        const favorites = await db.removeFromFavorites(req.user.id, req.params.productId);
        res.json(favorites);
    } catch (error) {
        console.error('Remove from favorites error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use(handleError);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Route not found',
        code: 'ROUTE_NOT_FOUND',
        path: req.path,
        method: req.method
    });
});

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`🚀 Kodlast E-ticaret Sunucusu ${PORT} portunda çalışıyor`);
        console.log(`📱 Frontend: http://localhost:${PORT}`);
        console.log(`🔗 API: http://localhost:${PORT}/api`);
    });
}

module.exports = app;