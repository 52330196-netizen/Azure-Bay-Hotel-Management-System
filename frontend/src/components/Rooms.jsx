import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Rooms.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function Rooms() {
  const location = useLocation();

  const [rooms, setRooms] = useState([]);
  const [guests, setGuests] = useState(
    location.state?.guests || 0
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchRooms() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/rooms?guests=${guests}`
        );

        if (!response.ok) {
          throw new Error("Failed to load rooms");
        }

        const data = await response.json();

        if (active) {
          setRooms(data);
        }

      } catch (error) {
        if (active) {
          setError(error.message);
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchRooms();

    return () => {
      active = false;
    };

  }, [guests]);

  return (
    <div className="rooms-page">

      <Navbar />

      <section className="rooms-header">
        <p>YOUR PERFECT ESCAPE</p>
        <h1>Rooms & Suites</h1>

        <span>
          Discover comfort, elegance and breathtaking ocean views.
        </span>
      </section>

      <section className="rooms-section">

        <div className="rooms-filter">

          <h2>Find Your Perfect Room</h2>

          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          >
            <option value="0">All Rooms</option>
            <option value="1">1 Guest</option>
            <option value="2">2 Guests</option>
            <option value="3">3 Guests</option>
            <option value="4">4 Guests</option>
            <option value="5">5 Guests</option>
            <option value="6">6 Guests</option>
          </select>

        </div>

        {loading && <p>Loading rooms...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && (

          <div className="rooms-grid">

            {rooms.map((room) => (

              <div className="room-card" key={room.type_id}>

                <img
                  src={
                    images[`../assets/${room.image}`] ||
                    images["../assets/suite.webp"]
                  }
                  alt={room.name}
                />

                <div className="room-info">

                  <h2>{room.name}</h2>

                  <p>{room.description}</p>

                  <div className="room-features">
                    <span>Up to {room.capacity} Guests</span>
                    <span>{room.size} m²</span>
                    <span>Sea View</span>
                  </div>

                  <div className="room-bottom">

                    <div className="room-price">
                      <strong>${Number(room.price)}</strong>
                      <span> / night</span>
                    </div>

                    <Link
                      to={`/rooms/${room.type_id}`}
                      state={{
                        ...location.state,
                        guests
                      }}
                      className="details-btn"
                    >
                      View Details →
                    </Link>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

        {!loading && !error && rooms.length === 0 && (
          <p>No rooms match your search.</p>
        )}

      </section>

    </div>
  );
}

export default Rooms;