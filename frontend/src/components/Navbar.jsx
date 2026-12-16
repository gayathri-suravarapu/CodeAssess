import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    checkLogin();
  }, [location.pathname]);

  const checkLogin = async () => {
    try {
      const response = await fetch("https://codeassess-production-c99d2237.up.railway.app/api/auth/me", {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Login check failed:", error);
      setUser(null);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("https://codeassess-production-c99d2237.up.railway.app/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });

      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="navbar">
      <div className="logo">CodeAssess</div>

      <div className="nav-buttons">

        <Link to="/" className="login-btn">
          Home
        </Link>

        {user && (
          <>
            <Link to="/dashboard" className="login-btn">
              Dashboard
            </Link>

            <Link to="/problems" className="login-btn">
              Problems
            </Link>

            <Link to="/leaderboard" className="login-btn">
              Leaderboard
            </Link>
          </>
        )}

        {user ? (
          <>
            <span className="account-name">
              {user.fullName || user.email}
            </span>

            <button className="register-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/register" className="register-btn">
              Register
            </Link>
          </>
        )}

      </div>
    </nav>
  );
}

export default Navbar;