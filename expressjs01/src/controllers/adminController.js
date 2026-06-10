const Order = require('../models/Order');
const OrderDetail = require('../models/OrderDetail');
const Product = require('../models/Product');

const getAdminOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        let query = {};
        if (status) {
            query.status = Number(status);
        }

        const pageNum = Number(page);
        const limitNum = Number(limit);
        const skip = (pageNum - 1) * limitNum;

        const data = await Order.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .populate('userId', 'name email');

        const total = await Order.countDocuments(query);
        const totalPages = Math.ceil(total / limitNum);

        return res.status(200).json({
            data,
            total,
            currentPage: pageNum,
            totalPages
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (status === undefined) {
            return res.status(400).json({ message: "Thiếu thông tin trạng thái (status)" });
        }

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        }

        const oldStatus = order.status;
        const newStatus = Number(status);

        // Nếu chuyển sang trạng thái 6 (Đã hủy) từ một trạng thái khác 6
        if (newStatus === 6 && oldStatus !== 6) {
            // Hoàn lại tồn kho cho các sản phẩm trong đơn hàng
            const details = await OrderDetail.find({ orderId: id });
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
        }

        order.status = newStatus;
        await order.save();

        return res.status(200).json({ 
            message: "Cập nhật trạng thái đơn hàng thành công", 
            order 
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAdminOrders,
    updateOrderStatus
};
