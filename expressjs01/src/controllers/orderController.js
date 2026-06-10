const { checkout, getOrderHistory, getOrderDetail, cancelOrder } = require('../services/orderService');

const checkoutCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const order = await checkout(userId, req.body);
        return res.status(200).json({ message: "Checkout successful", order });
    } catch (error) {
        const status = (error.message === "Cart is empty" || error.message.includes("không đủ") || error.message.includes("không tồn tại")) ? 400 : 500;
        return res.status(status).json({ message: error.message });
    }
};

const getHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await getOrderHistory(userId);
        return res.status(200).json(orders);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await getOrderDetail(id);
        return res.status(200).json(result);
    } catch (error) {
        const status = error.message === "Order not found" ? 404 : 500;
        return res.status(status).json({ message: error.message });
    }
};

const cancel = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const order = await cancelOrder(id, userId);
        return res.status(200).json({ message: "Order canceled successfully", order });
    } catch (error) {
        const status = error.message === "Order not found" ? 404 : 400;
        return res.status(status).json({ message: error.message });
    }
};

module.exports = {
    checkoutCart,
    getHistory,
    getDetail,
    cancel
};
