import React, { useState, useEffect } from "react";
import "../UserStyles/Form.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  forgotPassword,
  removeError,
  removeSuccess,
} from "../features/user/userSlice";
import Loader from "../components/Loader";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
  const { error, loading, message, success } = useSelector(
    (state) => state.user,
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  useEffect(() => {
    dispatch(removeSuccess());
    dispatch(removeError());
  }, [dispatch]);

  const handleForgotEmail = (e) => {
    e.preventDefault();

    const myForm = new FormData();
    myForm.set("email", email);

    dispatch(forgotPassword(myForm));
    setEmail("");
  };

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeError());
    }

    if (success) {
      toast.success(message, {
        position: "top-center",
        autoClose: 3000,
      });

      dispatch(removeSuccess());
      navigate("/profile");
    }
  }, [error, success, dispatch, navigate, message]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <PageTitle title="Forgot Password" />
          <Navbar />

          {/* CLEAN CENTER LAYOUT */}
          <div className="form-container">
            <div className="container">
              <div className="form-content">
                <form className="form" onSubmit={handleForgotEmail}>
                  <h2>Forgot Password</h2>

                  <div className="input-group">
                    <input
                      type="email"
                      placeholder="Enter your registered email"
                      name="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <button className="authBtn">Send</button>
                </form>
              </div>
            </div>
          </div>

          <Footer />
        </>
      )}
    </>
  );
}

export default ForgotPassword;
