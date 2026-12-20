import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Client-side route UX guard. Spring Security must enforce the same roles server-side. */
export default function ProtectedRoute({ role, children }) {
  const { currentUser, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return <div className="min-h-screen grid place-items-center text-slate-500" role="status">Checking your session…</div>;
  }
  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  const actualRole = String(currentUser.role || "").toLowerCase();
  if (role && actualRole !== role.toLowerCase()) {
    return <Navigate to={`/${actualRole}/dashboard`} replace />;
  }
  return children;
}
