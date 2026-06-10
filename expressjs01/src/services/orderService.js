const Order = require('../models/Order');
const OrderDetail = require('../models/OrderDetail');
const cartService = require('./cartService');
const Product = require('../models/Product');

const checkout = async (userId, data) => {
    try {
        const { address, phone, notes, paymentMethod } = data;
        
        // Lấy giỏ hàng từ Redis
        const cartData = await cartService.getCart(userId);
        if (!cartData || cartData.items.length === 0) {
            throw new Error("Cart is empty");
        }

        // 1. Kiểm tra tồn kho của tất cả sản phẩm trong giỏ hàng
        const productIds = cartData.items.map(item => item.productId._id || item.productId);
        const products = await Product.find({ _id: { $in: productIds } });

        for (const item of cartData.items) {
            const prodId = (item.productId._id || item.productId).toString();
            const dbProduct = products.find(p => p._id.toString() === prodId);
            if (!dbProduct) {
                throw new Error(`Sản phẩm với ID ${prodId} không tồn tại trong hệ thống.`);
            }
            if (dbProduct.stock < item.quantity) {
                throw new Error(`Sản phẩm "${dbProduct.name}" không đủ số lượng trong kho (Yêu cầu: ${item.quantity}, Hiện còn: ${dbProduct.stock}).`);
            }
        }

        // 2. Trừ tồn kho (stock) và cộng số lượng đã bán (sold)
        for (const item of cartData.items) {
            const prodId = item.productId._id || item.productId;
            const updateResult = await Product.updateOne(
                { _id: prodId, stock: { $gte: item.quantity } },
                { 
                    $inc: { 
                        stock: -item.quantity, 
                        sold: item.quantity 
                    } 
                }
            );
            
            // Phòng trường hợp có tranh chấp tồn kho xảy ra song song cực kỳ nhanh
            if (updateResult.modifiedCount === 0) {
                throw new Error(`Có lỗi xảy ra khi cập nhật tồn kho cho sản phẩm. Vui lòng thử lại.`);
            }
        }

        // 3. Tạo order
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

        // 4. Lưu chi tiết đơn hàng (order details)
        const orderDetails = cartData.items.map(item => ({
            orderId: savedOrder._id,
            productId: item.productId._id || item.productId,
            quantity: item.quantity,
            price: item.price
        }));
        await OrderDetail.insertMany(orderDetails);

        // 5. Xóa giỏ hàng sau khi đặt hàng thành công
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

            // Hoàn lại tồn kho cho các sản phẩm trong đơn hàng
            const details = await OrderDetail.find({ orderId });
            for (const item of details) {
                await Product.updateOne(
                    { _id: item.productId },
                    { 
                        $inc: { 
                            stock: item.quantity, 
                            sold: -item.quantity 
                        } 
                    }
                );
            }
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
