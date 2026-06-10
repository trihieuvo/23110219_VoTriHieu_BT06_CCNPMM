import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { notification } from 'antd';
import { getOrderDetailApi, cancelOrderApi } from '../services/orderService';
import { ArrowLeft, CheckCircle2, Package, Truck, Home, XCircle } from 'lucide-react';

const STEPS = [
  { id: 1, name: 'Đơn mới', icon: Package },
  { id: 2, name: 'Đã xác nhận', icon: CheckCircle2 },
  { id: 3, name: 'Đang chuẩn bị', icon: Package },
  { id: 4, name: 'Đang giao', icon: Truck },
  { id: 5, name: 'Đã giao', icon: Home },
];

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await getOrderDetailApi(id);
      if (res && res.data) {
        setData(res.data);
      }
    } catch (error) {
      console.error("Error fetching order detail", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này?")) return;
    setCanceling(true);
    try {
      await cancelOrderApi(id);
      notification.success({
        message: "Hủy đơn hàng",
        description: "Đã hủy đơn hàng thành công hoặc gửi yêu cầu hủy."
      });
      fetchDetail(); // Reload data
    } catch (error) {
      notification.error({
        message: "Hủy đơn hàng thất bại",
        description: error.response?.data?.message || "Không thể hủy đơn hàng."
      });
    } finally {
      setCanceling(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải dữ liệu...</div>;
  }

  if (!data || !data.order) {
    return <div className="min-h-screen flex items-center justify-center">Không tìm thấy đơn hàng.</div>;
  }

  const { order, details } = data;
  const isCanceled = order.status === 6 || order.status === 7;
  
  // Calculate if can cancel (less than 30 mins AND status <= 3)
  const diffInMins = Math.floor((new Date() - new Date(order.createdAt)) / 60000);
  const canCancel = diffInMins < 30 && order.status <= 3 && !isCanceled;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate('/orders')} className="flex items-center text-blue-600 hover:text-blue-800 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Quay lại lịch sử
        </button>

        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden mb-8">
          <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Chi tiết đơn hàng #{order._id.substring(order._id.length - 8).toUpperCase()}
              </h1>
              <p className="text-sm text-gray-500 mt-1">Đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
            </div>
            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={canceling}
                className="bg-white border border-red-500 text-red-500 hover:bg-red-50 px-4 py-2 rounded-md shadow-sm text-sm font-medium transition-colors disabled:opacity-50"
              >
                {canceling ? 'Đang xử lý...' : 'Hủy Đơn Hàng'}
              </button>
            )}
            {isCanceled && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                <XCircle className="w-4 h-4 mr-1" /> {order.status === 6 ? 'Đã hủy' : 'Yêu cầu hủy'}
              </span>
            )}
          </div>

          {/* Stepper for Status */}
          {!isCanceled && (
            <div className="px-6 py-8 border-b border-gray-200 overflow-x-auto">
              <nav aria-label="Progress">
                <ol role="list" className="flex items-center">
                  {STEPS.map((step, stepIdx) => {
                    const status = order.status;
                    const isActive = step.id === status;
                    const isComplete = step.id < status;
                    const isLastStep = stepIdx === STEPS.length - 1;

                    return (
                      <li key={step.name} className={`relative pr-8 sm:pr-20 ${isLastStep ? '' : 'flex-1'}`}>
                        {isComplete ? (
                          <div className="flex flex-col items-center group">
                            <span className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center ring-8 ring-white z-10 relative">
                              <CheckCircle2 className="w-5 h-5 text-white" aria-hidden="true" />
                            </span>
                            <span className="mt-2 text-sm font-medium text-blue-600 absolute top-10 whitespace-nowrap">{step.name}</span>
                          </div>
                        ) : isActive ? (
                          <div className="flex flex-col items-center" aria-current="step">
                            <span className="h-9 w-9 rounded-full border-2 border-blue-600 flex items-center justify-center ring-8 ring-white z-10 relative bg-white">
                              <step.icon className="w-5 h-5 text-blue-600" aria-hidden="true" />
                            </span>
                            <span className="mt-2 text-sm font-medium text-blue-600 absolute top-10 whitespace-nowrap">{step.name}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center group">
                            <span className="h-9 w-9 rounded-full border-2 border-gray-300 flex items-center justify-center ring-8 ring-white z-10 relative bg-white">
                              <step.icon className="w-5 h-5 text-gray-400" aria-hidden="true" />
                            </span>
                            <span className="mt-2 text-sm font-medium text-gray-500 absolute top-10 whitespace-nowrap">{step.name}</span>
                          </div>
                        )}
                        {!isLastStep && (
                          <div className={`absolute top-4 left-0 -ml-px mt-0.5 w-full h-0.5 ${isComplete ? 'bg-blue-600' : 'bg-gray-300'}`} aria-hidden="true" />
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
              {/* Spacer for absolute text */}
              <div className="h-8"></div>
            </div>
          )}

          <div className="p-6 md:flex md:space-x-8">
            <div className="md:w-1/2 mb-6 md:mb-0">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Thông tin nhận hàng</h3>
              <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                <p className="text-sm text-gray-600 mb-2"><span className="font-medium text-gray-900">Điện thoại:</span> {order.phone}</p>
                <p className="text-sm text-gray-600 mb-2"><span className="font-medium text-gray-900">Địa chỉ:</span> {order.address}</p>
                <p className="text-sm text-gray-600 mb-2"><span className="font-medium text-gray-900">Ghi chú:</span> {order.notes || 'Không có'}</p>
                <p className="text-sm text-gray-600"><span className="font-medium text-gray-900">Thanh toán:</span> {order.paymentMethod}</p>
              </div>
            </div>

            <div className="md:w-1/2">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Danh sách sản phẩm</h3>
              <ul className="divide-y divide-gray-200">
                {details.map((item) => (
                  <li key={item._id} className="py-3 flex">
                    <img 
                      src={item.productId?.image || "https://placehold.co/80x80?text=No+Image"} 
                      alt="" 
                      className="w-16 h-16 rounded object-cover border border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.productId?.name || 'Sản phẩm đã xóa'}</p>
                      <p className="text-sm text-gray-500 mt-1">SL: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {(item.price * item.quantity).toLocaleString('vi-VN')} đ
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-gray-200 pt-4 mt-4 flex justify-between items-center">
                <span className="text-base font-medium text-gray-900">Tổng cộng</span>
                <span className="text-xl font-bold text-blue-600">{order.totalPrice.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
