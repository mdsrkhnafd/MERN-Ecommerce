import React, { useState, useEffect } from "react";
import "../UserStyles/Form.css";
import PageTitle from "../components/PageTitle";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  removeError,
  removeSuccess,
  resetPassword,
} from "../features/user/userSlice";
import Loader from "../components/Loader";

function ResetPassword() {
  const { error, success, loading } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [password, setPassword] = useState("");
  const [confirm, setConfirmPassword] = useState("");

  const { token } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(removeSuccess());
    dispatch(removeError());
  }, [dispatch]);

  const resetPasswordSubmit = (e) => {
    e.preventDefault();

    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }

    const myForm = new FormData();
    myForm.set("password", password);
    myForm.set("confirmPassword", confirm);
    myForm.set("token", token);

    dispatch(resetPassword({ token, passwordData: myForm }));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeError());
    }

    if (success) {
      toast.success("Password reset successfully");
      dispatch(removeSuccess());
      navigate("/login");
    }
  }, [error, success, dispatch, navigate]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title="Reset Password" />

          {/* CENTER WRAPPER (SAME SYSTEM AS ALL FORMS) */}
          <div className="form-container">
            <div className="container">
              <div className="form-content">
                <form className="form" onSubmit={resetPasswordSubmit}>
                  <h2>Reset Password</h2>

                  <div className="input-group">
                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className="input-group">
                    <input
                      type="password"
                      placeholder="Confirm password"
                      value={confirm}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button className="authBtn">Reset Password</button>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default ResetPassword;
