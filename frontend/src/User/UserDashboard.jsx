import React, { useState } from "react";
import "../UserStyles/UserDashboard.css";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { logout, removeSuccess } from "../features/user/userSlice";
import { clearCart } from "../features/cart/cartSlice";

function UserDashboard({ user }) {
  const { cartItems } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [menuVisible, setMenuVisible] = useState(false);

  const handleNavigate = (path) => {
    setMenuVisible(false);
    setTimeout(() => {
      navigate(path);
    }, 0);
  };

  const logoutUser = () => {
    dispatch(logout())
      .unwrap()
      .then(() => {
        // Clear cart first
        localStorage.removeItem("cartItems");
        dispatch(clearCart());

        toast.success("Logout successful", {
          position: "top-center",
          autoClose: 3000,
        });

        dispatch(removeSuccess());

        navigate("/login");
      })
      .catch((error) => {
        toast.error(error.message || "Logout failed. Please try again.", {
          position: "top-center",
          autoClose: 3000,
        });
      });

    setMenuVisible(false);
  };

  const options = [
    { name: "Orders", funcName: () => handleNavigate("/orders/user") },
    { name: "Account", funcName: () => handleNavigate("/profile") },
    {
      name: `Cart (${cartItems.length})`,
      funcName: () => handleNavigate("/cart"),
      isCart: true,
    },
    { name: "Logout", funcName: logoutUser },
  ];

  if (user?.role === "admin") {
    options.unshift({
      name: "Admin Dashboard",
      funcName: () => handleNavigate("/admin/dashboard"),
    });
  }

  return (
    <>
      {/* Overlay */}
      <div
        className={`overlay ${menuVisible ? "show" : ""}`}
        onClick={() => setMenuVisible(false)}
      />

      {/* Dashboard */}
      <div className="dashboard-container">
        <div
          className="profile-header"
          onClick={() => setMenuVisible(!menuVisible)}
        >
          <img
            src={user?.avatar?.url || "./images/avatar.png"}
            alt="Profile"
            className="profile-avatar"
          />
          <span className="profile-name">{user?.name || "User"}</span>
        </div>

        {menuVisible && (
          <div className="menu-options">
            {options.map((option) => (
              <button
                key={option.name}
                className={`menu-option-btn ${
                  option.isCart && cartItems.length > 0 ? "cart-not-empty" : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  option.funcName();
                }}
              >
                {option.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default UserDashboard;
