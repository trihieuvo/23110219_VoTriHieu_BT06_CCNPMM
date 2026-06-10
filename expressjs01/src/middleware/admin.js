const User = require('../models/user');

const admin = async (req, res, next) => {
    try {
        // req.user đã được thiết lập bởi auth middleware
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Bạn chưa đăng nhập hoặc token không hợp lệ" });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Người dùng không tồn tại" });
        }

        if (user.role !== 'Admin') {
            return res.status(403).json({ message: "Bạn không có quyền truy cập tính năng này (Yêu cầu quyền Admin)" });
        }

        next();
    } catch (error) {
        return res.status(500).json({ message: "Lỗi hệ thống khi phân quyền Admin" });
    }
};

module.exports = admin;
