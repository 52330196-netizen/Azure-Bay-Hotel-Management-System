import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        <div className="footer-brand">

          <Link to="/" className="footer-logo">
            <h2>AZURE BAY</h2>
            <span>RESORT & SPA</span>
          </Link>

          <p>
            Experience the perfect blend of luxury,
            tranquility, and breathtaking ocean views.
            Your unforgettable escape begins here.
          </p>

        </div>

        <div className="footer-column">

          <h3>Quick Links</h3>

          <Link to="/">Home</Link>
          <Link to="/rooms">Rooms & Suites</Link>
          <Link to="/activities">Activities</Link>
          <Link to="/dining">Dining</Link>

        </div>

        <div className="footer-column">

          <h3>Guest Services</h3>

          <Link to="/rooms">Book Your Stay</Link>
          <Link to="/my-bookings">My Bookings</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/login">Login</Link>

        </div>

        <div className="footer-column">

          <h3>Your Escape Awaits</h3>

          <p>
            Discover your own piece of paradise
            at Azure Bay Resort & Spa.
          </p>

          <Link to="/rooms" className="footer-book-btn">
            Book Your Stay
          </Link>

        </div>

      </div>

      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} Azure Bay Resort
          & Spa. All rights reserved.
        </p>

      </div>

    </footer>
  );
}

export default Footer;