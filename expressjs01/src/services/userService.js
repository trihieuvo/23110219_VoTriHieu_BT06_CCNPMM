require("dotenv").config();
const User = require("../models/user");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const saltRounds = 10;

const createUserService = async (name, email, password) => {
    try {
        //check user exist
        const user = await User.findOne({ email });
        if (user) {
            return {
                EC: 1,
                EM: "Email đã tồn tại, vui lòng chọn email khác"
            };
        }

        //hash user password
        const hashPassword = await bcrypt.hash(password, saltRounds)
        //save user to database
        let result = await User.create({
            name: name,
            email: email,
            password: hashPassword,
            role: "User"
        })
        return {
            EC: 0,
            EM: "Đăng ký tài khoản thành công",
            data: result
        };

    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: "Lỗi hệ thống khi đăng ký"
        };
    }
}

const loginService = async (email1, password) => {
    try {
        //fetch user by email
        const user = await User.findOne({ email: email1 });
        if (user) {
            //compare password
            const isMatchPassword = await bcrypt.compare(password, user.password);
            if (!isMatchPassword) {
                return {
                    EC: 2,
                    EM: "Email/Password không hợp lệ"
                }
            } else {
                //create an access token
                const payload = {
                    id: user._id,
                    email: user.email,
                    name: user.name
                }

                const access_token = jwt.sign(
                    payload,
                    process.env.JWT_SECRET,
                    {
                        expiresIn: process.env.JWT_EXPIRE
                    }
                )
                return {
                    EC: 0,
                    access_token,
                    user: {
                        email: user.email,
                        name: user.name
                    }
                };
            }
        } else {
            return {
                EC: 1,
                EM: "Tài khoản không tồn tại"
            }
        }
    } catch (error) {
        console.log(error);
        return null;
    }
}

const resetPasswordService = async (email, newPassword) => {
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return {
                EC: 1,
                EM: "Tài khoản với email này không tồn tại"
            };
        }

        const hashPassword = await bcrypt.hash(newPassword, saltRounds);
        await User.updateOne({ email }, { password: hashPassword });

        return {
            EC: 0,
            EM: "Cập nhật mật khẩu thành công"
        };
    } catch (error) {
        console.log("Reset password error: ", error);
        return {
            EC: -1,
            EM: "Lỗi hệ thống khi cập nhật mật khẩu"
        };
    }
}

module.exports = { createUserService, loginService, resetPasswordService };