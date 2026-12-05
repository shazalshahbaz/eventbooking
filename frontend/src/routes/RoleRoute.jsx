import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// ProtectedRoute ke ANDAR use hota hai: <RoleRoute roles={["admin"]} />
export default function RoleRoute({ roles }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}