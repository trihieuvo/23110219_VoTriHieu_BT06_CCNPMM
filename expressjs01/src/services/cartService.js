const Cart = require('../models/Cart');
const { redisClient } = require('../config/redis');
const Product = require('../models/Product');

const getCartRedisKey = (userId) => `cart:${userId}`;

const syncCartToDB = async (userId, cartData) => {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
        cart = new Cart({ userId, items: cartData.items, totalPrice: cartData.totalPrice });
    } else {
        cart.items = cartData.items;
        cart.totalPrice = cartData.totalPrice;
    }
    await cart.save();
};

const calculateTotal = (items) => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

const getCart = async (userId) => {
    try {
        const redisKey = getCartRedisKey(userId);
        const cachedCart = await redisClient.get(redisKey);
        
        if (cachedCart) {
            return JSON.parse(cachedCart);
        }

        // If not in redis, get from DB
        const cart = await Cart.findOne({ userId }).populate('items.productId');
        if (cart) {
            const cartData = { items: cart.items, totalPrice: cart.totalPrice };
            await redisClient.set(redisKey, JSON.stringify(cartData), { EX: 3600 * 24 }); // expire in 24 hours
            return cartData;
        }

        return { items: [], totalPrice: 0 };
    } catch (error) {
        console.error("getCart Error: ", error);
        throw error;
    }
};

const addToCart = async (userId, productId, quantity) => {
    try {
        const product = await Product.findById(productId);
        if (!product) throw new Error("Product not found");

        const redisKey = getCartRedisKey(userId);
        let cartData = await getCart(userId);
        
        const existingItemIndex = cartData.items.findIndex(item => 
            item.productId.toString() === productId || item.productId._id?.toString() === productId
        );

        if (existingItemIndex > -1) {
            cartData.items[existingItemIndex].quantity += quantity;
        } else {
            cartData.items.push({
                productId,
                quantity,
                price: product.price,
                name: product.name,
                image: product.image
            });
        }

        cartData.totalPrice = calculateTotal(cartData.items);
        
        await redisClient.set(redisKey, JSON.stringify(cartData), { EX: 3600 * 24 });
        await syncCartToDB(userId, cartData);
        
        return cartData;
    } catch (error) {
        throw error;
    }
};

const updateQuantity = async (userId, productId, quantity) => {
    try {
        const redisKey = getCartRedisKey(userId);
        let cartData = await getCart(userId);

        const existingItemIndex = cartData.items.findIndex(item => 
            item.productId.toString() === productId || item.productId._id?.toString() === productId
        );

        if (existingItemIndex > -1) {
            cartData.items[existingItemIndex].quantity = quantity;
            if (cartData.items[existingItemIndex].quantity <= 0) {
                cartData.items.splice(existingItemIndex, 1);
            }
            cartData.totalPrice = calculateTotal(cartData.items);
            
            await redisClient.set(redisKey, JSON.stringify(cartData), { EX: 3600 * 24 });
            await syncCartToDB(userId, cartData);
        }
        return cartData;
    } catch (error) {
        throw error;
    }
};

const removeFromCart = async (userId, productId) => {
    try {
        const redisKey = getCartRedisKey(userId);
        let cartData = await getCart(userId);

        cartData.items = cartData.items.filter(item => 
            item.productId.toString() !== productId && item.productId._id?.toString() !== productId
        );
        cartData.totalPrice = calculateTotal(cartData.items);
        
        await redisClient.set(redisKey, JSON.stringify(cartData), { EX: 3600 * 24 });
        await syncCartToDB(userId, cartData);
        
        return cartData;
    } catch (error) {
        throw error;
    }
};

const clearCart = async (userId) => {
    try {
        const redisKey = getCartRedisKey(userId);
        await redisClient.del(redisKey);
        await syncCartToDB(userId, { items: [], totalPrice: 0 });
    } catch (error) {
        throw error;
    }
};

module.exports = {
    getCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart
};
