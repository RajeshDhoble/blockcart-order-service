const firestoreService = require('../services/firestoreService');

/**
 * MICROSERVICE COMPONENT: Order Controller
 * Logic for processing orders and managing stock.
 */

exports.processOrder = async (req, res) => {
    try {
        const { orderId, buyerId, items, deliveryAddress, totalAmount } = req.body;

        // 1. Validate required fields
        if (!orderId || !buyerId || !items || !deliveryAddress) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const invoiceItems = [];

        // 2. Check stock and deduct quantity
        for (const item of items) {
            const bookData = await firestoreService.getBookStock(item.bookId);

            if (!bookData || bookData.quantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for book: ${bookData ? bookData.title : item.bookId}`
                });
            }

            const newQuantity = bookData.quantity - item.quantity;
            await firestoreService.updateBookStock(item.bookId, newQuantity);

            invoiceItems.push({
                bookId: item.bookId,
                title: bookData.title,
                quantity: item.quantity,
                price: bookData.price
            });

            // 3. Notify Seller
            await firestoreService.createNotification(bookData.sellerId, {
                message: `New order received for "${bookData.title}"`,
                orderId: orderId
            });
        }

        // 4. Create Invoice
        await firestoreService.createInvoice(orderId, {
            buyerId,
            items: invoiceItems,
            totalAmount,
            deliveryAddress
        });

        res.status(200).json({
            success: true,
            orderId,
            invoiceId: orderId, // Using orderId as invoiceId for simplicity
            message: 'Order processed successfully and stock updated'
        });

    } catch (error) {
        console.error('Error processing order:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

exports.getStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const status = await firestoreService.getOrderStatus(orderId);

        if (!status) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.status(200).json({ status });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching status', error: error.message });
    }
};
