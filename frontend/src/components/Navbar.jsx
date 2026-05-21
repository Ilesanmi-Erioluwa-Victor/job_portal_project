/*
  Top navigation that changes links based on authentication role.
*/
import { NavLink, Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <BriefcaseBusiness size={24} />
        <span>SME Job Portal</span>
      </Link>
      <nav>
        {!isAuthenticated && (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
        {user?.role === "EMPLOYER" && (
          <>
            <NavLink to="/post-job">Post Job</NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <button type="button" className="navButton" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </>
        )}
        {user?.role === "JOBSEEKER" && (
          <>
            <NavLink to="/jobs">Browse Jobs</NavLink>
            <NavLink to="/profile">My Profile</NavLink>
            <button type="button" className="navButton" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
