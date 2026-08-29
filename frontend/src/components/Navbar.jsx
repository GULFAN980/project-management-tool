import { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { ThemeContext } from "../context/ThemeContext";

import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { theme, toggleTheme } = useContext(ThemeContext);

  const token = localStorage.getItem("token");
  const isAuthenticated = !!token;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/", { replace: true });
    window.location.reload();
  };

  return (
    <header className="main-navbar">
      <div className="navbar-container">

        {/* LOGO */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✓</span>
          <span>TaskFlow</span>
        </Link>

        {/* NAVIGATION */}
        <nav className="navbar-links">

          <Link
            to="/"
            className={
              location.pathname === "/"
                ? "active-nav"
                : ""
            }
          >
            Home
          </Link>

          {isAuthenticated && (
            <>
              <Link
                to="/dashboard"
                className={
                  location.pathname === "/dashboard"
                    ? "active-nav"
                    : ""
                }
              >
                Dashboard
              </Link>

              <Link
                to="/projects"
                className={
                  location.pathname.startsWith("/projects")
                    ? "active-nav"
                    : ""
                }
              >
                Projects
              </Link>
            </>
          )}

        </nav>

        {/* RIGHT SIDE */}
        <div className="navbar-actions">

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title="Toggle Dark / Light Mode"
            type="button"
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="login-link"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="register-link"
              >
                Get Started
              </Link>
            </>
          ) : (
            <button
              className="logout-btn"
              onClick={handleLogout}
              type="button"
            >
              Logout
            </button>
          )}

        </div>

      </div>
    </header>
  );
}

export default Navbar;