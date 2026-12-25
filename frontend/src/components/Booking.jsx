import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Booking.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function Booking() {

  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString("en-CA");

  const [room, setRoom] = useState(null);

  const [checkIn, setCheckIn] = useState(
    location.state?.checkIn || ""
  );

  const [checkOut, setCheckOut] = useState(
    location.state?.checkOut || ""
  );

  const [guests, setGuests] = useState(
    location.state?.guests || 1
  );

  const [availability, setAvailability] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [roomLoading, setRoomLoading] = useState(true);
  const [success, setSuccess] = useState(null);

  // Get room details

  useEffect(() => {

    async function fetchRoom() {
      try {
        const response = await fetch(
          `${API_URL}/rooms/${id}`
        );

        if (!response.ok) {
          throw new Error("Room not found");
        }

        const data = await response.json();

        setRoom(data);

      } catch (error) {
        setError(error.message);

      } finally {
        setRoomLoading(false);
      }
    }

    fetchRoom();

  }, [id]);

  // Calculate number of nights

  const nights = checkIn && checkOut
    ? Math.max(
        0,
        (new Date(checkOut) - new Date(checkIn)) /
        (1000 * 60 * 60 * 24)
      )
    : 0;

  const totalPrice = room
    ? Number(room.price) * nights
    : 0;

  // Reset availability when inputs change

  function resetAvailability() {
    setAvailability(null);
    setError("");
  }

  // Check room availability

  async function checkAvailability(e) {

    e.preventDefault();

    setError("");
    setAvailability(null);

    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError("Please select valid dates.");
      return;
    }

    setLoading(true);

    try {

      const params = new URLSearchParams({
        type_id: id,
        check_in: checkIn,
        check_out: checkOut,
        guests: guests
      });

      const response = await fetch(
        `${API_URL}/bookings/availability?${params}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setAvailability(data);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }

  // Confirm booking

  async function confirmBooking() {

    const token = localStorage.getItem("token");

    if (!token) {

      navigate("/login", {
        state: {
          redirectTo: `/booking/${id}`,
          bookingData: {
            checkIn,
            checkOut,
            guests
          }
        }
      });

      return;
    }

    setLoading(true);
    setError("");

    try {

      const response = await fetch(
        `${API_URL}/bookings`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            type_id: Number(id),
            check_in: checkIn,
            check_out: checkOut,
            guests: Number(guests)
          })
        }
      );

      const data = await response.json();

      if (response.status === 401) {

        localStorage.removeItem("token");

        navigate("/login", {
          state: {
            redirectTo: `/booking/${id}`,
            bookingData: {
              checkIn,
              checkOut,
              guests
            }
          }
        });

        return;
      }

      if (!response.ok) {
        setAvailability(null);
        throw new Error(data.message);
      }

      setSuccess(data);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }

  if (roomLoading) {
    return <p>Loading room...</p>;
  }

  if (!room) {
    return <p>{error || "Room not found"}</p>;
  }

  return (

    <div className="booking-page">

      <Navbar />

      <section className="booking-header">
        <p>YOUR ESCAPE AWAITS</p>
        <h1>Book Your Stay</h1>
        <span>Reserve your perfect getaway at Azure Bay.</span>
      </section>

      {success ? (

        <div className="booking-success">

          <div className="success-icon">✓</div>

          <h1>Booking Successful!</h1>

          <p>Your reservation has been received.</p>

          <p>Booking ID: #{success.booking_id}</p>

          <p>Room Number: {success.room_number}</p>

          <p>Total Price: ${success.total_price}</p>

          <p>Status: Pending Confirmation</p>

            <Link to="/my-bookings" className="booking-btn">
            View My Bookings
            </Link>

            <Link to="/" className="booking-btn">
            Back to Home
            </Link>

        </div>

      ) : (

        <div className="booking-container">

          <div className="booking-form-card">

            <h2>Reservation Details</h2>

            <p>Choose your preferred dates and guests.</p>

            <form onSubmit={checkAvailability}>

              <fieldset disabled={loading}>

                <div className="booking-dates">

                  <div className="booking-field">

                    <label>Check-in</label>

                    <input
                      type="date"
                      min={today}
                      value={checkIn}
                      required
                      onChange={(e) => {
                        setCheckIn(e.target.value);
                        resetAvailability();
                      }}
                    />

                  </div>

                  <div className="booking-field">

                    <label>Check-out</label>

                    <input
                      type="date"
                      min={checkIn || today}
                      value={checkOut}
                      required
                      onChange={(e) => {
                        setCheckOut(e.target.value);
                        resetAvailability();
                      }}
                    />

                  </div>

                </div>

                <div className="booking-field">

                  <label>Number of Guests</label>

                  <select
                    value={guests}
                    onChange={(e) => {
                      setGuests(Number(e.target.value));
                      resetAvailability();
                    }}
                  >

                    {Array.from(
                      { length: room.capacity },
                      (_, i) => i + 1
                    ).map((number) => (

                      <option key={number} value={number}>
                        {number} Guest{number > 1 ? "s" : ""}
                      </option>

                    ))}

                  </select>

                </div>

                <button
                  type="submit"
                  className="booking-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : "Check Availability"}
                </button>

              </fieldset>

            </form>

            {error && (
              <div className="booking-error">
                {error}
              </div>
            )}

            {availability && (

              <div className={
                availability.available
                  ? "availability-success"
                  : "booking-error"
              }>

                {availability.available
                  ? "✓ Room available for your selected dates."
                  : "No rooms available for these dates."}

              </div>

            )}

            {availability?.available && (

              <button
                className="booking-btn confirm-btn"
                onClick={confirmBooking}
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : "Confirm Booking"}
              </button>

            )}

          </div>

          <div className="booking-summary">

            <img
              src={
                images[`../assets/${room.image}`] ||
                images["../assets/suite.webp"]
              }
              alt={room.name}
            />

            <div className="booking-summary-content">

              <h2>{room.name}</h2>

              <p>{room.description}</p>

              <div className="summary-row">
                <span>Price per night</span>
                <strong>${Number(room.price)}</strong>
              </div>

              <div className="summary-row">
                <span>Number of nights</span>
                <strong>{nights}</strong>
              </div>

              <div className="summary-row">
                <span>Guests</span>
                <strong>{guests}</strong>
              </div>

              <div className="summary-total">
                <span>Total Price</span>
                <strong>
                  ${(availability?.total_price ?? totalPrice).toFixed(2)}
                </strong>
              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Booking;