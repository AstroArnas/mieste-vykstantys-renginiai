import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ClientRoute() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "client") {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}

export default ClientRoute;