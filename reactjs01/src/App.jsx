import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useContext } from "react";
import { useDispatch } from "react-redux";
import LoginPage from "./pages/login/login";
import RegisterPage from "./pages/register/register";
import UserPage from "./pages/user";
import Header from "./components/layout/header";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import ProductSearch from "./pages/ProductSearch";
import axios from "./util/axios-customize";
import { AuthContext } from "./context/auth.context";
import { fetchCart } from "./services/cartService";
import { setCart } from "./redux/cartSlice";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderHistory from "./pages/OrderHistory";
import OrderDetail from "./pages/OrderDetail";

function App() {
  const { setAuth } = useContext(AuthContext);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchAccountAndCart = async () => {
      try {
        const res = await axios.get('/v1/api/account');
        if (res && res.data) {
          setAuth({
            isAuthenticated: true,
            user: {
              email: res.data.email,
              name: res.data.name
            }
          });

          // Load cart when user is logged in
          const cartRes = await fetchCart();
          if (cartRes && cartRes.data) {
            dispatch(setCart(cartRes.data));
          }
        }
      } catch (error) {
        console.log("Chưa đăng nhập hoặc token hết hạn");
      }
    }
    if (localStorage.getItem('access_token')) {
      fetchAccountAndCart();
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow bg-gray-50">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/search" element={<ProductSearch />} />
            <Route path="/user" element={<UserPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;