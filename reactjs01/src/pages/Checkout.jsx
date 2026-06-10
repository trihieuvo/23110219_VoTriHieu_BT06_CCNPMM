import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { notification } from 'antd';
import { checkoutApi } from '../services/orderService';
import { clearCart } from '../redux/cartSlice';

const Checkout = () => {
  const { items, totalPrice } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    address: '',
    phone: '',
    notes: '',
    paymentMethod: 'COD'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await checkoutApi(formData);
      if (res && res.data) {
        // Clear cart locally
        dispatch(clearCart());
        notification.success({
          message: "Đặt hàng thành công",
          description: "Đơn hàng của bạn đã được ghi nhận và đang chờ xử lý."
        });
        navigate('/orders');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || "Đã xảy ra lỗi khi đặt hàng.";
      setError(errMsg);
      notification.error({
        message: "Đặt hàng thất bại",
        description: errMsg
      });
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Không có sản phẩm để thanh toán</h2>
        <button onClick={() => navigate('/')} className="text-blue-600 hover:underline">Quay lại trang chủ</button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-10 text-center">Thanh Toán</h1>
        
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
          {/* Form */}
          <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 mb-8 lg:mb-0">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-2">Thông tin giao hàng</h2>
            {error && <div className="mb-4 text-red-600 bg-red-50 p-3 rounded-md border border-red-200">{error}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">Địa chỉ giao hàng (*)</label>
                <div className="mt-1">
                  <input
                    type="text"
                    id="address"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3 border"
                    placeholder="Nhập địa chỉ nhận hàng..."
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Số điện thoại (*)</label>
                <div className="mt-1">
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3 border"
                    placeholder="Nhập số điện thoại liên hệ..."
                  />
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Ghi chú (Tùy chọn)</label>
                <div className="mt-1">
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    value={formData.notes}
                    onChange={handleChange}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3 border"
                    placeholder="Ghi chú thêm về đơn hàng..."
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Phương thức thanh toán</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      id="cod"
                      name="paymentMethod"
                      type="radio"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleChange}
                      value="COD"
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                    />
                    <label htmlFor="cod" className="ml-3 block text-sm font-medium text-gray-700">
                      Thanh toán khi nhận hàng (COD)
                    </label>
                  </div>
                  <div className="flex items-center opacity-50 cursor-not-allowed">
                    <input
                      id="ewallet"
                      name="paymentMethod"
                      type="radio"
                      disabled
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 cursor-not-allowed"
                    />
                    <label htmlFor="ewallet" className="ml-3 block text-sm font-medium text-gray-700 cursor-not-allowed">
                      Ví điện tử (Momo, ZaloPay) - Đang bảo trì
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:bg-blue-400"
                >
                  {loading ? 'Đang xử lý...' : 'Xác Nhận Đặt Hàng'}
                </button>
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 h-fit">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Đơn hàng của bạn</h2>
            <ul className="divide-y divide-gray-200 border-b border-gray-200 pb-6 mb-6">
              {items.map((item) => (
                <li key={item.productId._id || item.productId} className="py-4 flex">
                  <img src={item.image || "https://placehold.co/100x100?text=No+Image"} alt={item.name} className="w-16 h-16 rounded-md object-cover border border-gray-200" />
                  <div className="ml-4 flex-1">
                    <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">SL: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{(item.price * item.quantity).toLocaleString('vi-VN')} đ</p>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between">
              <dt className="text-lg font-bold text-gray-900">Tổng cộng</dt>
              <dd className="text-2xl font-bold text-blue-600">{totalPrice.toLocaleString('vi-VN')} đ</dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
