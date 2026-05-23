const cartService = require('../services/cartService');

const getCart = async (req, res) => {
    try {
        const userId = req.user.id; // from auth middleware
        const cart = await cartService.getCart(userId);
        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const addToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, quantity } = req.body;
        if (!productId || !quantity) {
            return res.status(400).json({ message: "Missing productId or quantity" });
        }
        const cart = await cartService.addToCart(userId, productId, quantity);
        return res.status(200).json(cart);
    } catch (error) {
        const status = error.message === "Product not found" ? 404 : 500;
        return res.status(status).json({ message: error.message });
    }
};

const updateQuantity = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, quantity } = req.body;
        if (!productId || quantity === undefined) {
            return res.status(400).json({ message: "Missing productId or quantity" });
        }
        const cart = await cartService.updateQuantity(userId, productId, quantity);
        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;
        const cart = await cartService.removeFromCart(userId, productId);
        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateQuantity,
    removeFromCart
};
