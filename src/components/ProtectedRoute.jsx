// components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/" />;
  }

  // If admin tries to access regular dashboard, redirect to admin
  if (user.role === "admin" && window.location.pathname === "/dashboard") {
    return <Navigate to="/admin" />;
  }

  // If regular user tries to access admin, redirect to dashboard
  if (user.role !== "admin" && window.location.pathname === "/admin") {
    return <Navigate to="/dashboard" />;
  }

  // If admin tries to access any regular page (expenses, income, etc.)
  if (user.role === "admin") {
    const regularPages = ["/expenses", "/income", "/budget", "/savings", "/bills", "/analytics"];
    if (regularPages.includes(window.location.pathname)) {
      return <Navigate to="/admin" />;
    }
  }

  return children;
}

export default ProtectedRoute;