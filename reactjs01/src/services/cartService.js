import axios from '../util/axios-customize';

export const fetchCart = async () => {
    return await axios.get('/v1/api/cart');
};

export const addToCartApi = async (productId, quantity = 1) => {
    return await axios.post('/v1/api/cart', { productId, quantity });
};

export const updateQuantityApi = async (productId, quantity) => {
    return await axios.put('/v1/api/cart', { productId, quantity });
};

export const removeFromCartApi = async (productId) => {
    return await axios.delete(`/v1/api/cart/${productId}`);
};
