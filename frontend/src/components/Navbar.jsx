import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5000/api/auth/logout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">AI</span>
        <span className="sidebar-brand-name">Code Review Assistant</span>
      </div>

      <nav className="sidebar-nav">
        <Link to="/dashboard" className={isActive("/dashboard") || isActive("/projects") ? "active" : ""}>
          Dashboard
        </Link>
        <Link to="/submit" className={isActive("/submit") ? "active" : ""}>
          Submit Code
        </Link>
        <Link to="/profile" className={isActive("/profile") ? "active" : ""}>
          Profile
        </Link>
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout}>Log out</button>
      </div>
    </aside>
  );
}

export default Navbar;
