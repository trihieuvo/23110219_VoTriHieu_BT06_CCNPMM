const { createUserService, loginService, resetPasswordService } = require('../services/userService');
const User = require('../models/user');

const createUser = async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ EM: "Missing fields", EC: -1 });
    const data = await createUserService(name, email, password);
    if (data && data.EC === 0) {
        return res.status(200).json(data);
    } else {
        return res.status(400).json(data || { EM: "Đăng ký thất bại", EC: -1 });
    }
}

const handleLogin = async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ EM: "Missing email/password", EC: -1 });
    const data = await loginService(email, password);
    if (data && data.EC === 0) {
        return res.status(200).json(data);
    } else {
        return res.status(400).json(data || { EM: "Email/Password không hợp lệ hoặc lỗi", EC: -1 });
    }
}

const getUser = async (req, res) => {
    try {
        const data = await User.find({}).select("-password");
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ EM: "Lỗi server", EC: -1 });
    }
}

const getAccount = async (req, res) => {
    return res.status(200).json(req.user);
}

const resetPassword = async (req, res) => {
    const { email, newPassword } = req.body || {};
    if (!email || !newPassword) return res.status(400).json({ EM: "Vui lòng nhập Email và Mật khẩu mới", EC: -1 });
    
    const data = await resetPasswordService(email, newPassword);
    if (data && data.EC === 0) {
        return res.status(200).json(data);
    } else {
        return res.status(400).json(data || { EM: "Cập nhật mật khẩu thất bại", EC: -1 });
    }
}

module.exports = { createUser, handleLogin, getUser, getAccount, resetPassword };