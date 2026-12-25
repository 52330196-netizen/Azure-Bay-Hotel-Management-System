import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import BookingSearch from "./BookingSearch";
import Reviews from "./Reviews";
import hero from "../assets/hero2.png";
import "./Home.css";

function Home() {
  return (
    <div>

      <Navbar />

      <section
        className="hero"
        style={{ backgroundImage: `url(${hero})` }}
      >

        <div className="hero-content">

          <p className="hero-label">
            A FIVE-STAR BEACHFRONT EXPERIENCE
          </p>

          <h1>
            Your Escape Begins
            <br />
            Where the Ocean
            <br />
            <em>Meets Luxury.</em>
          </h1>

          <p className="hero-description">
            Discover turquoise waters, breathtaking views,
            and unforgettable experiences at Azure Bay
            Resort & Spa.
          </p>

          <Link to="/rooms" className="explore-btn">
            Explore Our Rooms →
          </Link>

        </div>
        
      </section>
        <BookingSearch />
        <Reviews />
    </div>
  );
}

export default Home;