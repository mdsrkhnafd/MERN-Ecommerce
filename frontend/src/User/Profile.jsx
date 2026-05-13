import React, { useEffect } from "react";
import "../UserStyles/Profile.css";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import { removeError, removeSuccess } from "../features/user/userSlice";

function Profile() {
  const { loading, isAuthenticated, user } = useSelector((state) => state.user);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // ✅ redirect if not logged in
  useEffect(() => {
    if (!isAuthenticated && !loading) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, navigate, loading]);

  // ✅ prevent crash BEFORE user loads
  if (loading || !user) {
    return <Loader />;
  }

  return (
    <div className="profile-container">
      <PageTitle title={`${user?.name || "User"} Profile`} />

      <div className="profile-image">
        <h1 className="profile-heading">My Profile</h1>

        <img
          src={user?.avatar?.url ? user.avatar.url : "./images/avatar.png"}
          alt="User Profile"
          className="profile-image"
        />

        <Link
          to="/profile/update"
          onClick={() => {
            dispatch(removeSuccess());
            dispatch(removeError());
          }}
        >
          Update Profile
        </Link>
      </div>

      <div className="profile-details">
        <div className="profile-detail">
          <h2>Username:</h2>
          <p>{user?.name}</p>
        </div>

        <div className="profile-detail">
          <h2>Email:</h2>
          <p>{user?.email}</p>
        </div>

        <div className="profile-detail">
          <h2>Joined On:</h2>
          <p>
            {user?.createdAt ? String(user.createdAt).substr(0, 10) : "N/A"}
          </p>
        </div>
      </div>

      <div className="profile-buttons">
        <Link to="/orders/user">My Orders</Link>
        <Link to="/password/update">Change Password</Link>
      </div>
    </div>
  );
}

export default Profile;
