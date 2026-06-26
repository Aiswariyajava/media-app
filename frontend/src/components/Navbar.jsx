import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" id="nav-logo">
          <span className="logo-icon">✦</span> SocialSphere
        </Link>
      </div>
      <div className="navbar-links">
        {user ? (
          <>
            <Link to="/" id="nav-home" className="nav-link">
              Home
            </Link>
            <Link
              to={`/profile/${user.username}`}
              id="nav-profile"
              className="nav-link"
            >
              <span className="avatar-circle">
                {user.username?.[0]?.toUpperCase()}
              </span>
              {user.username}
            </Link>
            <button id="nav-logout" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" id="nav-login" className="nav-link">
              Login
            </Link>
            <Link to="/signup" id="nav-signup" className="btn-primary">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
