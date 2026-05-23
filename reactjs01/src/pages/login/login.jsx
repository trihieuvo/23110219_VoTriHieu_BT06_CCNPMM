import React, { useContext } from 'react';
import { Button, Form, Input, notification, Row, Col, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from '../../util/axios-customize';
import { AuthContext } from '../../context/auth.context';
import { fetchCart } from '../../services/cartService';
import { setCart } from '../../redux/cartSlice';

const LoginPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { setAuth } = useContext(AuthContext);

    const onFinish = async (values) => {
        try {
            const res = await axios.post('/v1/api/login', values);
            if (res && res.data && res.data.EC === 0) {
                localStorage.setItem("access_token", res.data.access_token);
                setAuth({
                    isAuthenticated: true,
                    user: {
                        email: res.data.user.email,
                        name: res.data.user.name
                    }
                });

                // Load cart after login
                try {
                    const cartRes = await fetchCart();
                    if (cartRes && cartRes.data) {
                        dispatch(setCart(cartRes.data));
                    }
                } catch (cartErr) {
                    console.log("Error loading cart after login", cartErr);
                }

                notification.success({
                    message: "Đăng nhập",
                    description: "Thành công"
                });
                navigate("/");
            } else {
                notification.error({
                    message: "Đăng nhập",
                    description: res?.data?.EM || "Đăng nhập thất bại"
                });
            }
        } catch (error) {
            notification.error({
                message: "Đăng nhập",
                description: error.response?.data?.EM || error.message || "Đăng nhập thất bại"
            });
        }
    };

    return (
        <div style={{ margin: "50px" }}>
            <Row justify="center">
                <Col xs={24} md={12}>
                    <Divider>Đăng nhập</Divider>
                    <Form name="login" onFinish={onFinish} layout="vertical">
                        <Form.Item label="Email" name="email" rules={[{ required: true }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item label="Password" name="password" rules={[{ required: true }]}>
                            <Input.Password />
                        </Form.Item>
                        <Form.Item>
                            <Button type="primary" htmlType="submit">Login</Button>
                        </Form.Item>
                    </Form>
                </Col>
            </Row>
        </div>
    );
};

export default LoginPage;