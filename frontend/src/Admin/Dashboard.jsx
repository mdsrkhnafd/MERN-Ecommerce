import React, { useEffect } from "react";
import "../AdminStyles/Dashboard.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import {
  fetchAdminProducts,
  fetchAllOrders,
  fetchUsers,
} from "../features/admin/adminSlice";
import {
  AddBox,
  AttachMoney,
  CheckCircle,
  Dashboard as DashboardIcon,
  Error,
  Instagram,
  Inventory,
  LinkedIn,
  People,
  ShoppingCart,
  Star,
  YouTube,
} from "@mui/icons-material";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

function Dashboard() {
  const { products, orders, totalAmount, users } = useSelector(
    (state) => state.admin,
  );
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchUsers());
    dispatch(fetchAdminProducts());
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const totalUsers = users.length;
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const inStock = products.filter((p) => p.stock > 0).length;
  const totalReviews = products.reduce(
    (acc, p) => acc + (p.reviews.length || 0),
    0,
  );

  return (
    <>
      <PageTitle title="Admin Dashboard" />
      <Navbar />

      <div className="dashboard-container">
        {/* 1st Section - Sidebar */}
        <div className="sidebar">
          <div className="logo">
            <DashboardIcon className="logo-icon" />
            Admin Dashboard
          </div>
          {/* Nav Menu */}
          <nav className="nav-menu">
            {/* Nav Section 1 */}
            <div className="nav-section">
              <h3>Products</h3>
              <Link to="/admin/products">
                <Inventory className="nav-icon" />
                All Products
              </Link>
              <Link to="/admin/product/create">
                <AddBox className="nav-icon" />
                Create Product
              </Link>
            </div>
            {/* Nav Section 2 */}
            <div className="nav-section">
              <h3>Users</h3>
              <Link to="/admin/users">
                <People className="nav-icon" />
                All Users
              </Link>
            </div>
            {/* Nav Section 3 */}
            <div className="nav-section">
              <h3>Orders</h3>
              <Link to="/admin/orders">
                <ShoppingCart className="nav-icon" />
                All Orders
              </Link>
            </div>
            {/* Nav Section 4 */}
            <div className="nav-section">
              <h3>Reviews</h3>
              <Link to="/admin/reviews">
                <Star className="nav-icon" />
                All Reviews
              </Link>
            </div>
          </nav>
        </div>

        {/* 2nd Section - Main Content */}
        <div className="main-content">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-box">
              <People className="icon" />
              <h3>Total Users</h3>
              <p>{totalUsers}</p>
            </div>

            <div className="stat-box">
              <Inventory className="icon" />
              <h3>Total Products</h3>
              <p>{totalProducts}</p>
            </div>

            <div className="stat-box">
              <ShoppingCart className="icon" />
              <h3>Total Orders</h3>
              <p>{totalOrders}</p>
            </div>

            <div className="stat-box">
              <AttachMoney className="icon" />
              <h3>Total Revenue</h3>
              <p>{totalAmount}/-</p>
            </div>

            <div className="stat-box">
              <Star className="icon" />
              <h3>Total Reviews</h3>
              <p>{totalReviews}</p>
            </div>

            <div className="stat-box">
              <Error className="icon" />
              <h3>Out of Stock</h3>
              <p>{outOfStock}</p>
            </div>

            <div className="stat-box">
              <CheckCircle className="icon" />
              <h3>In Stock</h3>
              <p>{inStock}</p>
            </div>
          </div>

          {/* Social Links */}
          <div className="social-stats">
            <div className="social-box instagram">
              <Instagram />
              <h3>Instagram</h3>
              <p>123K Followers</p>
              <p>12 Posts</p>
            </div>

            <div className="social-box linkedin">
              <LinkedIn />
              <h3>LinkedIn</h3>
              <p>55K Followers</p>
              <p>6 Posts</p>
            </div>

            <div className="social-box youtube">
              <YouTube />
              <h3>Youtube</h3>
              <p>12K Followers</p>
              <p>8 Videos</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
