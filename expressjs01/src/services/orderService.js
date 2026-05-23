const Order = require('../models/Order');
const OrderDetail = require('../models/OrderDetail');
const cartService = require('./cartService');

const checkout = async (userId, data) => {
    try {
        const { address, phone, notes, paymentMethod } = data;
        
        // Lấy giỏ hàng từ Redis
        const cartData = await cartService.getCart(userId);
        if (!cartData || cartData.items.length === 0) {
            throw new Error("Cart is empty");
        }

        // Tạo order
        const newOrder = new Order({
            userId,
            address,
            phone,
            notes,
            paymentMethod: paymentMethod || 'COD',
            totalPrice: cartData.totalPrice,
            status: 1 // 1: Mới
        });
        const savedOrder = await newOrder.save();

        // Lưu order details
        const orderDetails = cartData.items.map(item => ({
            orderId: savedOrder._id,
            productId: item.productId._id || item.productId,
            quantity: item.quantity,
            price: item.price
        }));
        await OrderDetail.insertMany(orderDetails);

        // Xóa giỏ hàng sau khi đặt hàng thành công
        await cartService.clearCart(userId);

        return savedOrder;
    } catch (error) {
        throw error;
    }
};

const getOrderHistory = async (userId) => {
    try {
        const orders = await Order.find({ userId }).sort({ createdAt: -1 });
        return orders;
    } catch (error) {
        throw error;
    }
};

const getOrderDetail = async (orderId) => {
    try {
        const order = await Order.findById(orderId);
        if (!order) throw new Error("Order not found");

        const details = await OrderDetail.find({ orderId }).populate('productId', 'name image price');
        return { order, details };
    } catch (error) {
        throw error;
    }
};

const cancelOrder = async (orderId, userId) => {
    try {
        const order = await Order.findOne({ _id: orderId, userId });
        if (!order) throw new Error("Order not found");

        const now = new Date();
        const diffInMs = now - new Date(order.createdAt);
        const diffInMins = Math.floor(diffInMs / 60000);

        if (diffInMins >= 30) {
            throw new Error("Cannot cancel order after 30 minutes");
        }

        if (order.status === 1 || order.status === 2) {
            order.status = 6; // Hủy thành công
        } else if (order.status === 3) {
            order.status = 7; // Yêu cầu hủy
        } else {
            throw new Error("Order cannot be canceled at current status");
        }

        await order.save();
        return order;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    checkout,
    getOrderHistory,
    getOrderDetail,
    cancelOrder
};
