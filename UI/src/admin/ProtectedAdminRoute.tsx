import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthServices } from "./services/authService";

const ProtectedAdminRoute = () => {
  const authService = new AuthServices();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const result = await authService.isAdminAuthenticated();
        setIsAuthenticated(result);
      } catch {
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  if (isAuthenticated === null) return <p>Loading...</p>;

  return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export default ProtectedAdminRoute;
