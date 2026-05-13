import React, { useState, useEffect } from "react";
import "../UserStyles/Form.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { login, removeError } from "../features/user/userSlice";

function Login() {
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const { loading, error, isAuthenticated } = useSelector(
    (state) => state.user,
  );

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const redirect = new URLSearchParams(location.search).get("redirect") || "/";

  const loginSubmit = (e) => {
    e.preventDefault();

    dispatch(
      login({
        email: loginEmail,
        password: loginPassword,
      }),
    );
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, redirect]);

  return (
    <div className="form-container">
      <div className="container">
        <div className="form-content">
          <form className="form" onSubmit={loginSubmit}>
            <h2>Login</h2>

            <div className="input-group">
              <input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>

            <button className="authBtn">
              {loading ? "Loading..." : "Sign In"}
            </button>

            <p className="form-links">
              Forgot Your Password?{" "}
              <Link to="/password/forgot">Reset Here</Link>
            </p>

            <p className="form-links">
              Don't have an account? <Link to="/register">Sign up here</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
