const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    notes: { type: String, default: "" },
    paymentMethod: { type: String, default: 'COD' },
    status: { 
        type: Number, 
        default: 1, 
        enum: [1, 2, 3, 4, 5, 6, 7] 
        // 1(Mới), 2(Đã xác nhận), 3(Đang chuẩn bị), 4(Đang giao), 5(Đã giao), 6(Đã hủy), 7(Yêu cầu hủy)
    },
    totalPrice: { type: Number, required: true }
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
