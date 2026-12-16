import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    fetch("https://codeassess-production-c99d2237.up.railway.app/api/auth/me", {
      credentials: "include"
    })
      .then((response) => {
        setAuthenticated(response.ok);
      })
      .catch(() => {
        setAuthenticated(false);
      })
      .finally(() => {
        setChecking(false);
      });
  }, []);

  if (checking) {
    return <h2>Checking login...</h2>;
  }

  return authenticated
    ? children
    : <Navigate to="/login" replace />;
}

export default ProtectedRoute;