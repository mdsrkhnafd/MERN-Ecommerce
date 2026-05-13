import React, { useState, useEffect } from "react";
import "../UserStyles/Form.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
  removeError,
  removeSuccess,
  updatePassword,
} from "../features/user/userSlice";
import Loader from "../components/Loader";
import { useNavigate } from "react-router-dom";

function UpdatePassword() {
  const { loading, error, success } = useSelector((state) => state.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleUpdatePasswordSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const formData = new FormData();
    formData.set("oldPassword", oldPassword);
    formData.set("newPassword", newPassword);
    formData.set("confirmNewPassword", confirmPassword);

    const res = await dispatch(updatePassword(formData));

    if (res?.payload?.success) {
      toast.success(res.payload.message || "Password updated successfully");

      // optional redirect
      navigate("/profile");
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
    }
  }, [error, dispatch, navigate]);

  return (
    <>
      <Navbar />
      <PageTitle title="Update Password" />

      <div className="container update-container">
        <div className="form-content">
          <form className="form" onSubmit={handleUpdatePasswordSubmit}>
            <h2>Update Password</h2>

            {/* Old Password */}
            <div className="input-group">
              <input
                type="password"
                name="oldPassword"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Old Password"
              />
            </div>

            {/* New Password */}
            <div className="input-group">
              <input
                type="password"
                name="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password"
              />
            </div>
            {/* Confirm Password */}
            <div className="input-group">
              <input
                type="password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
              />
            </div>

            <button className="authBtn">
              {loading ? "Loading..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default UpdatePassword;
