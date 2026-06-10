const express = require('express');
const { createUser, handleLogin, getUser, getAccount, resetPassword } = require('../controllers/userController');
const { getCategories } = require('../controllers/categoryController');
const {
    getProducts,
    getHomeProducts,
    getProductDetail,
    getRelatedProducts,
    getTopSellingProducts,
    getMostViewedProducts,
} = require('../controllers/productController');
const auth = require('../middleware/auth');

const routerAPI = express.Router();

routerAPI.get("/", (req, res) => {
    return res.status(200).json("Hello world api");
})

// Auth
routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);
routerAPI.get("/user", auth, getUser);
routerAPI.get("/account", auth, getAccount);
routerAPI.post("/reset-password", resetPassword);

// Category
routerAPI.get("/categories", getCategories);

// Product — các route cố định phải đứng TRƯỚC route dynamic /:id
routerAPI.get("/products", getProducts);
routerAPI.get("/products/home", getHomeProducts);
routerAPI.get("/products/top-selling", getTopSellingProducts);
routerAPI.get("/products/most-viewed", getMostViewedProducts);
routerAPI.get("/products/:id", getProductDetail);
routerAPI.get("/products/:id/related", getRelatedProducts);

const { getCart, addToCart, updateQuantity, removeFromCart } = require('../controllers/cartController');
const { checkoutCart, getHistory, getDetail, cancel } = require('../controllers/orderController');

// Cart
routerAPI.get("/cart", auth, getCart);
routerAPI.post("/cart", auth, addToCart);
routerAPI.put("/cart", auth, updateQuantity);
routerAPI.delete("/cart/:productId", auth, removeFromCart);

// Orders
routerAPI.post("/orders/checkout", auth, checkoutCart);
routerAPI.get("/orders/history", auth, getHistory);
routerAPI.get("/orders/:id", auth, getDetail);
routerAPI.put("/orders/:id/cancel", auth, cancel);

const { getAdminOrders, updateOrderStatus } = require('../controllers/adminController');
const admin = require('../middleware/admin');

// Admin
routerAPI.get("/admin/orders", auth, admin, getAdminOrders);
routerAPI.put("/admin/orders/:id/status", auth, admin, updateOrderStatus);

module.exports = routerAPI;