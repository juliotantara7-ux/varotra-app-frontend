// src/features/auth/ProtectedRoute.tsx
import type { JSX } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";


interface Props {
  roles?: string[];
  children?: JSX.Element;
}

const ProtectedRoute = ({ roles, children }: Props) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  if (roles && !roles.includes(role || "")) {
    return <Navigate to="/" replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;