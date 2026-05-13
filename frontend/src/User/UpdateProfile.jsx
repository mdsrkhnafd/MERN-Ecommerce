import React, { useState, useEffect } from "react";
import "../UserStyles/Form.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import {
  removeError,
  removeSuccess,
  updateUserProfile,
} from "../features/user/userSlice";
import Loader from "../components/Loader";
import { useNavigate } from "react-router-dom";

function UpdateProfile() {
  const { user, error, loading, message, success } = useSelector(
    (state) => state.user,
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ✅ preload user data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("./images/avatar.png");

  useEffect(() => {
    dispatch(removeSuccess());
    dispatch(removeError());
  }, [dispatch]);

  const profileImageUpdate = (e) => {
    if (e.target.name === "avatar") {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setAvatarPreview(reader.result);
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  // ✅ submit
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.set("name", name);
    formData.set("email", email);

    if (avatar) formData.set("avatar", avatar);

    const res = await dispatch(updateUserProfile(formData));

    if (res?.payload?.success) {
      toast.success(res.payload.message || "Profile updated");
      navigate("/profile");
    }
  };

  // ❌ error handling
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setAvatarPreview(user.avatar.url || "./images/avatar.png");
    }
  }, [user]);

  return (
    <>
      <Navbar />

      {loading ? (
        <Loader />
      ) : (
        <div className="container update-container">
          <div className="form-content">
            <form
              className="form"
              encType="multipart/form-data"
              onSubmit={handleUpdateProfile}
            >
              <h2>Update Profile</h2>

              {/* avatar */}
              <div className="input-group avatar-group">
                <input
                  type="file"
                  accept="image/*"
                  className="file-input"
                  name="avatar"
                  onChange={profileImageUpdate}
                />

                <img
                  src={avatarPreview}
                  alt="User Profile"
                  className="avatar"
                />
              </div>

              {/* name */}
              <div className="input-group">
                <input
                  type="text"
                  value={name}
                  name="name"
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              {/* email */}
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button className="authBtn">
                {loading ? "Updating..." : "Update Profile"}
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

export default UpdateProfile;
