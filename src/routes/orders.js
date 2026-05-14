const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

/**
 * MICROSERVICE COMPONENT: Order Routes
 */

router.post('/process', orderController.processOrder);
router.get('/:orderId/status', orderController.getStatus);

module.exports = router;
