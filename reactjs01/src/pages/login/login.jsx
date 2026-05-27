import React, { useContext, useState } from 'react';
import { Button, Form, Input, notification, Row, Col, Divider, Modal, Spin } from 'antd';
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

    const [isForgotModalVisible, setIsForgotModalVisible] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [resetForm] = Form.useForm();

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
                        <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Vui lòng nhập email!' }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}>
                            <Input.Password />
                        </Form.Item>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <Button type="primary" htmlType="submit">Login</Button>
                            <a onClick={() => setIsForgotModalVisible(true)} style={{ lineHeight: '32px' }}>Quên mật khẩu?</a>
                        </div>
                    </Form>
                </Col>
            </Row>

            <Modal
                title="Quên mật khẩu"
                open={isForgotModalVisible}
                onCancel={() => setIsForgotModalVisible(false)}
                footer={null}
            >
                <Spin spinning={isResetting}>
                    <Form form={resetForm} onFinish={async (values) => {
                        setIsResetting(true);
                        try {
                            const res = await axios.post('/v1/api/reset-password', {
                                email: values.resetEmail,
                                newPassword: values.newPassword
                            });
                            if (res && res.data && res.data.EC === 0) {
                                notification.success({
                                    message: "Thành công",
                                    description: "Cập nhật mật khẩu thành công. Vui lòng đăng nhập lại."
                                });
                                setIsForgotModalVisible(false);
                                resetForm.resetFields();
                            } else {
                                notification.error({
                                    message: "Lỗi",
                                    description: res?.data?.EM || "Cập nhật thất bại"
                                });
                            }
                        } catch (error) {
                            notification.error({
                                message: "Lỗi",
                                description: error.response?.data?.EM || "Lỗi hệ thống"
                            });
                        }
                        setIsResetting(false);
                    }} layout="vertical">
                        <Form.Item label="Email của bạn" name="resetEmail" rules={[{ required: true, type: 'email', message: 'Vui lòng nhập email hợp lệ!' }]}>
                            <Input placeholder="Nhập email tài khoản" />
                        </Form.Item>
                        <Form.Item label="Mật khẩu mới" name="newPassword" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu mới!' }]}>
                            <Input.Password placeholder="Nhập mật khẩu mới" />
                        </Form.Item>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                                Cập nhật mật khẩu
                            </Button>
                        </Form.Item>
                    </Form>
                </Spin>
            </Modal>
        </div>
    );
};

export default LoginPage;