import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./RoomDetails.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function RoomDetails() {

  const { id } = useParams();
  const location = useLocation();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function fetchRoom() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/rooms/${id}`
        );

        if (!response.ok) {
          throw new Error("Room not found");
        }

        const data = await response.json();

        if (active) {
          setRoom(data);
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

    fetchRoom();

    return () => {
      active = false;
    };

  }, [id]);

  if (loading) {
    return <p>Loading room...</p>;
  }

  if (error || !room) {
    return <p>{error || "Room not found"}</p>;
  }

  return (
    <div className="room-details-page">

      <Navbar />

      <section className="room-details-header">
        <p>STAY IN LUXURY</p>
        <h1>{room.name}</h1>
      </section>

      <div className="room-details-container">

        <Link to="/rooms" className="back-link">
          ← Back to Rooms
        </Link>

        <img
          className="room-main-image"
          src={
            images[`../assets/${room.image}`] ||
            images["../assets/suite.webp"]
          }
          alt={room.name}
        />

        <div className="room-details-content">

          <div className="room-description">

            <h2>About This Room</h2>

            <p>{room.description}</p>

            <div className="room-specifications">
              <span>{room.capacity} Guests</span>
              <span>{room.size} m²</span>
              <span>{room.bed_type}</span>
              <span>Ocean View</span>
            </div>

            <h2>Room Amenities</h2>

            <div className="amenities">
              <span>✓ Free Wi-Fi</span>
              <span>✓ Air Conditioning</span>
              <span>✓ Private Balcony</span>
              <span>✓ Flat Screen TV</span>
              <span>✓ Private Bathroom</span>
              <span>✓ Mini Bar</span>
              <span>✓ Swimming Pool Access</span>
              <span>✓ Room Service</span>
            </div>

          </div>

          <div className="room-booking-card">

            <p>STARTING FROM</p>

            <h2>
              ${Number(room.price)}
              <small> / night</small>
            </h2>

            <p>
              Enjoy an unforgettable stay at Azure Bay
              Resort & Spa.
            </p>

            <Link
              to={`/booking/${room.type_id}`}
              state={location.state}
              className="reserve-btn"
            >
              Book Now →
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default RoomDetails;