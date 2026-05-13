import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Loader from "./Loader";

function ProtectedRoute({ element, authRoute = false, adminOnly = false }) {
  const { loading, isAuthenticated, user } = useSelector((state) => state.user);

  const location = useLocation();

  // ⛔ wait until auth is known
  if (loading) return <Loader />;

  // 🔒 NOT LOGGED IN → block protected pages
  if (!isAuthenticated && !authRoute) {
    return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  }

  // 🔒 LOGGED IN → block login/register pages
  if (isAuthenticated && authRoute) {
    return <Navigate to="/" replace />;
  }

  // 🔒 ADMIN ONLY ROUTE
  if (adminOnly && (!user || user.role !== "admin")) {
    return <Navigate to="/" replace />;
  }

  return element;
}

export default ProtectedRoute;
