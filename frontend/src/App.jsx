import React, { useEffect, useState, useMemo } from "react";
import Home from "../src/pages/Home";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import ProductDetails from "./pages/ProductDetails.jsx";
import Products from "./pages/Products.jsx";
import Register from "./User/Register.jsx";
import Login from "./User/Login.jsx";
import Profile from "./User/Profile.jsx";
import UpdateProfile from "./User/UpdateProfile.jsx";
import UserDashboard from "./User/UserDashboard.jsx";

import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "./features/user/userSlice";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import UpdatePassword from "./User/UpdatePassword.jsx";
import ForgotPassword from "./User/ForgotPassword.jsx";
import ResetPassoword from "./User/ResetPassoword.jsx";
import Cart from "./Cart/Cart.jsx";
import Shipping from "../src/Cart/Shipping.jsx";
import OrderConfirm from "./Cart/OrderConfirm.jsx";
import Payment from "./Cart/Payment.jsx";
import Success from "./Cart/Success.jsx";
import Cancel from "./Cart/Cancel.jsx"; // Fixed: Importing your custom Cancel page

// STRIPE IMPORTS
import axios from "axios";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import MyOrders from "./Orders/MyOrders.jsx";
import OrderDetails from "./Orders/OrderDetails.jsx";
import Dashboard from "./Admin/Dashboard.jsx";
import ProductList from "./Admin/ProductList.jsx";
import { Create } from "@mui/icons-material";
import CreateProduct from "./Admin/CreateProduct.jsx";
import UpdateProduct from "./Admin/UpdateProduct.jsx";
import UserList from "./Admin/UserList.jsx";
import UpdateRole from "./Admin/UpdateRole.jsx";
import OrdersList from "./Admin/OrdersList.jsx";
import UpdateOrder from "./Admin/UpdateOrder.jsx";
import ReviewsList from "./Admin/ReviewsList.jsx";

function App() {
  const dispatch = useDispatch();
  const [stripeApiKey, setStripeApiKey] = useState("");

  const { user, isAuthenticated } = useSelector((state) => state.user);

  // Stable reference for Stripe promise to prevent cascading render error
  const stripePromise = useMemo(() => {
    return stripeApiKey ? loadStripe(stripeApiKey) : null;
  }, [stripeApiKey]);

  // Function to get API Key from backend
  async function getStripeApiKey() {
    try {
      const { data } = await axios.get("/api/v1/getKey");
      setStripeApiKey(data.stripeApiKey);
    } catch (error) {
      console.log("Error fetching Stripe Key", error);
    }
  }

  // ONLY LOAD USER FROM BACKEND
  useEffect(() => {
    if (localStorage.getItem("user")) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  // Fetch stripe key when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      getStripeApiKey();
    }
  }, [isAuthenticated]);

  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:keyword" element={<Products />} />

        {/* AUTH ROUTES */}
        <Route
          path="/login"
          element={<ProtectedRoute element={<Login />} authRoute={true} />}
        />
        <Route
          path="/register"
          element={<ProtectedRoute element={<Register />} authRoute={true} />}
        />

        {/* PROTECTED USER ROUTES */}
        <Route
          path="/profile"
          element={<ProtectedRoute element={<Profile />} />}
        />
        <Route
          path="/profile/update"
          element={<ProtectedRoute element={<UpdateProfile />} />}
        />
        <Route
          path="/password/update"
          element={<ProtectedRoute element={<UpdatePassword />} />}
        />
        <Route path="/password/forgot" element={<ForgotPassword />} />
        <Route path="/reset/:token" element={<ResetPassoword />} />

        {/* CART & SHIPPING ROUTES */}
        <Route path="/cart" element={<Cart />} />
        <Route
          path="/shipping"
          element={<ProtectedRoute element={<Shipping />} />}
        />
        <Route
          path="/order/confirm"
          element={<ProtectedRoute element={<OrderConfirm />} />}
        />

        {/* STRIPE PAYMENT ROUTE */}
        <Route
          path="/process/payment"
          element={
            stripePromise && (
              <Elements stripe={stripePromise}>
                <ProtectedRoute element={<Payment />} />
              </Elements>
            )
          }
        />

        {/* SUCCESS & CANCEL ROUTES */}
        <Route path="/success" element={<Success />} />
        <Route path="/cancel" element={<Cancel />} />
        <Route
          path="/orders/user"
          element={<ProtectedRoute element={<MyOrders />} />}
        />
        <Route
          path="/order/:orderId"
          element={<ProtectedRoute element={<OrderDetails />} />}
        />
        {/* ADMIN ROUTES */}
        <Route
          path="/admin/dashboard"
          element={<ProtectedRoute element={<Dashboard />} adminOnly={true} />}
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute element={<ProductList />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/product/create"
          element={
            <ProtectedRoute element={<CreateProduct />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/product/:updateId"
          element={
            <ProtectedRoute element={<UpdateProduct />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/users"
          element={<ProtectedRoute element={<UserList />} adminOnly={true} />}
        />
        <Route
          path="/admin/user/:userId"
          element={<ProtectedRoute element={<UpdateRole />} adminOnly={true} />}
        />
        <Route
          path="/admin/orders"
          element={<ProtectedRoute element={<OrdersList />} adminOnly={true} />}
        />
        <Route
          path="/admin/order/:orderId"
          element={
            <ProtectedRoute element={<UpdateOrder />} adminOnly={true} />
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute element={<ReviewsList />} adminOnly={true} />
          }
        />
      </Routes>

      {/* USER DASHBOARD WIDGET */}
      {isAuthenticated && user && <UserDashboard user={user} />}
    </Router>
  );
}

export default App;
