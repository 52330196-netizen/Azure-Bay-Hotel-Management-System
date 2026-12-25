import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {

  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  let user = null;

  try {
    if (localStorage.getItem("token")) {
      user = JSON.parse(localStorage.getItem("user"));
    }
  } catch {
    user = null;
  }

  function handleLogout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setMenuOpen(false);

    navigate("/login", { replace: true });
  }

  return (

    <nav className="navbar">

      <Link to="/" className="logo">
        <h2>AZURE BAY</h2>
        <span>RESORT & SPA</span>
      </Link>

      <button
        className="mobile-menu-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>

        <Link to="/">Home</Link>
        <Link to="/rooms">Rooms</Link>
        <Link to="/activities">Activities</Link>
        <Link to="/dining">Dining</Link>
        <Link to="/contact">Contact</Link>

        {user ? (

          <>

            <span className="nav-user">
              Hi, {user.name.split(" ")[0]}
            </span>

            {user.role === "customer" && (
              <Link to="/my-bookings">
                My Bookings
              </Link>
            )}

            {user.role === "admin" && (
              <Link to="/admin">
                Dashboard
              </Link>
            )}

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>

          </>

        ) : (

          <Link to="/login">Login</Link>

        )}

        <Link to="/rooms" className="nav-book-btn">
          Book Your Stay
        </Link>

      </div>

    </nav>
  );
}

export default Navbar;