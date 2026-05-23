import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { fetchCart, updateQuantityApi, removeFromCartApi } from '../services/cartService';
import { setCart } from '../redux/cartSlice';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, totalPrice } = useSelector((state) => state.cart);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const res = await fetchCart();
      if (res && res.data) {
        dispatch(setCart(res.data));
      }
    } catch (error) {
      console.error("Error loading cart", error);
    }
  };

  const handleUpdateQuantity = async (productId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;
    try {
      const res = await updateQuantityApi(productId, newQuantity);
      if (res && res.data) {
        dispatch(setCart(res.data));
      }
    } catch (error) {
      console.error("Error updating quantity", error);
    }
  };

  const handleRemove = async (productId) => {
    try {
      const res = await removeFromCartApi(productId);
      if (res && res.data) {
        dispatch(setCart(res.data));
      }
    } catch (error) {
      console.error("Error removing item", error);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <ShoppingBag className="w-24 h-24 text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Giỏ hàng của bạn đang trống</h2>
        <p className="text-gray-500 mb-8 text-center">Hãy thêm sản phẩm vào giỏ hàng để tiến hành thanh toán nhé.</p>
        <Link to="/" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-full transition-colors duration-300">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Giỏ Hàng</h1>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
        <div className="lg:col-span-8">
          <ul role="list" className="border-t border-b border-gray-200 divide-y divide-gray-200">
            {items.map((item) => (
              <li key={item.productId._id || item.productId} className="flex py-6 sm:py-10">
                <div className="flex-shrink-0">
                  <img
                    src={item.image || "https://placehold.co/150x150?text=No+Image"}
                    alt={item.name}
                    className="w-24 h-24 rounded-md object-center object-cover sm:w-32 sm:h-32 border border-gray-200"
                  />
                </div>

                <div className="ml-4 flex-1 flex flex-col justify-between sm:ml-6">
                  <div className="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                    <div>
                      <div className="flex justify-between">
                        <h3 className="text-lg font-medium text-gray-900 hover:text-blue-600 transition-colors">
                          <Link to={`/product/${item.productId._id || item.productId}`}>{item.name}</Link>
                        </h3>
                      </div>
                      <p className="mt-1 text-sm font-medium text-gray-900">{item.price.toLocaleString('vi-VN')} đ</p>
                    </div>

                    <div className="mt-4 sm:mt-0 sm:pr-9">
                      <div className="flex items-center border border-gray-300 rounded-md w-max">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId._id || item.productId, item.quantity, -1)}
                          className="px-3 py-1 text-gray-600 hover:bg-gray-100 transition-colors rounded-l-md"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 py-1 text-gray-900 font-medium border-x border-gray-300">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId._id || item.productId, item.quantity, 1)}
                          className="px-3 py-1 text-gray-600 hover:bg-gray-100 transition-colors rounded-r-md"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="absolute top-0 right-0">
                        <button
                          type="button"
                          onClick={() => handleRemove(item.productId._id || item.productId)}
                          className="-m-2 p-2 inline-flex text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <span className="sr-only">Xóa</span>
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Order summary */}
        <section className="mt-16 bg-gray-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8 lg:mt-0 lg:col-span-4 border border-gray-200 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900">Tổng quan đơn hàng</h2>

          <dl className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <dt className="text-sm text-gray-600">Tạm tính</dt>
              <dd className="text-sm font-medium text-gray-900">{totalPrice.toLocaleString('vi-VN')} đ</dd>
            </div>
            <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
              <dt className="text-base font-medium text-gray-900">Tổng cộng</dt>
              <dd className="text-xl font-bold text-blue-600">{totalPrice.toLocaleString('vi-VN')} đ</dd>
            </div>
          </dl>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full bg-blue-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-blue-500 transition-colors duration-300"
            >
              Tiến hành thanh toán
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Cart;
