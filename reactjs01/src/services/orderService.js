import axios from '../util/axios-customize';

export const checkoutApi = async (data) => {
    return await axios.post('/v1/api/orders/checkout', data);
};

export const getOrderHistoryApi = async () => {
    return await axios.get('/v1/api/orders/history');
};

export const getOrderDetailApi = async (id) => {
    return await axios.get(`/v1/api/orders/${id}`);
};

export const cancelOrderApi = async (id) => {
    return await axios.put(`/v1/api/orders/${id}/cancel`);
};
