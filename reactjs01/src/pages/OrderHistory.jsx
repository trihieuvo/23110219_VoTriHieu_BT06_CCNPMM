import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrderHistoryApi } from '../services/orderService';
import { Eye, Clock } from 'lucide-react';

const ORDER_STATUS = {
  1: { text: 'Mới', color: 'bg-blue-100 text-blue-800' },
  2: { text: 'Đã xác nhận', color: 'bg-indigo-100 text-indigo-800' },
  3: { text: 'Đang chuẩn bị', color: 'bg-yellow-100 text-yellow-800' },
  4: { text: 'Đang giao', color: 'bg-orange-100 text-orange-800' },
  5: { text: 'Đã giao', color: 'bg-green-100 text-green-800' },
  6: { text: 'Đã hủy', color: 'bg-red-100 text-red-800' },
  7: { text: 'Yêu cầu hủy', color: 'bg-gray-100 text-gray-800' },
};

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await getOrderHistoryApi();
      if (res && res.data) {
        setOrders(res.data);
      }
    } catch (error) {
      console.error("Error fetching order history", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Lịch Sử Đơn Hàng</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
          <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Chưa có đơn hàng nào</h3>
          <p className="mt-1 text-gray-500">Bạn chưa thực hiện giao dịch nào.</p>
          <div className="mt-6">
            <Link to="/" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
              Bắt đầu mua sắm
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã Đơn
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày Đặt
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tổng Tiền
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng Thái
                  </th>
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Chi tiết</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{order._id.substring(order._id.length - 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.totalPrice.toLocaleString('vi-VN')} đ
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${ORDER_STATUS[order.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                        {ORDER_STATUS[order.status]?.text || 'Không xác định'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link to={`/orders/${order._id}`} className="text-blue-600 hover:text-blue-900 inline-flex items-center">
                        <Eye className="w-4 h-4 mr-1" /> Xem
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
