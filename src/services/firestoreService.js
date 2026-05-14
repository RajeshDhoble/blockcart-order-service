const admin = require('firebase-admin');

/**
 * MICROSERVICE COMPONENT: Firestore Service
 * Handles secure communication with Firebase Firestore using Admin SDK.
 */

// Initialize Firebase Admin (Assumes serviceAccountKey.json is provided or ENV vars are set)
// In a real Render.com deployment, use environment variables for security.
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
    });
}

const db = admin.firestore();

const getBookStock = async (bookId) => {
    const bookRef = db.collection('books').doc(bookId);
    const doc = await bookRef.get();
    return doc.exists ? doc.data() : null;
};

const updateBookStock = async (bookId, newQuantity) => {
    await db.collection('books').doc(bookId).update({
        quantity: newQuantity,
        isAvailable: newQuantity > 0
    });
};

const createInvoice = async (orderId, invoiceData) => {
    await db.collection('invoices').doc(orderId).set({
        ...invoiceData,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        status: 'confirmed'
    });
};

const createNotification = async (sellerId, notificationData) => {
    await db.collection('notifications').doc(sellerId).collection('user_notifications').add({
        ...notificationData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        isRead: false
    });
};

const getOrderStatus = async (orderId) => {
    const orderDoc = await db.collection('orders').doc(orderId).get();
    return orderDoc.exists ? orderDoc.data().status : null;
};

module.exports = {
    getBookStock,
    updateBookStock,
    createInvoice,
    createNotification,
    getOrderStatus
};
