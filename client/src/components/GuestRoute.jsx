import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

// Log in and sign up are only for signed-out visitors; send everyone else on
const GuestRoute = () => {
  const { isAuthenticated, isAuthStatusResolved } = useAuth();
  const location = useLocation();

  if (!isAuthStatusResolved) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated) {
    return <Navigate to={location.state?.from || "/dashboard"} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
