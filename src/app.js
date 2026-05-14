require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const orderRoutes = require('./routes/orders');

/**
 * MICROSERVICE COMPONENT: Main Application Entry Point
 * This is a standalone Node.js + Express REST microservice for processing orders.
 */

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/orders', orderRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'Order Processing Service' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Order microservice running on port ${PORT}`);
});
