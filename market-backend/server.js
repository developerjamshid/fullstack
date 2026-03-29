const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
require('dotenv').config();

const { sequelize } = require('./models');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');

const app = express();

// CORS sozlamalari
app.use(cors({
    origin: "*",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// OPTIONS so'rovlariga javob berish (faqat bir marta)
app.options('*', cors());

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger
swaggerSpec(app)
// Routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true,
        message: 'Server ishlayapti',
        frontend: 'http://localhost:3000',
        time: new Date()
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint topilmadi'
    });
});

const PORT = process.env.PORT || 4001;

// Serverni ishga tushirish
const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log(' Database connected');
        
        await sequelize.sync({ alter: true });
        console.log(' Database synced');
        
        app.listen(PORT, () => {
            console.log(` Backend: http://localhost:${PORT}`);
            console.log(` Swagger: http://localhost:${PORT}/api-docs`);
            console.log(` Frontend: http://localhost:3000`);
            console.log(` Frontend (IP): http://10.134.95.238:3000`);
        });
    } catch (error) {
        console.error(' Server error:', error);
        process.exit(1);
    }
};

startServer();

// Xatolarni ushlash
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled rejection:', err);
    process.exit(1);
});