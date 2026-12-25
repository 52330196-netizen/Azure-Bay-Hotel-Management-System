import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import "./MyBookings.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function MyActivityBookings() {

  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancelling, setCancelling] = useState(null);

  const token = localStorage.getItem("token");

  function expiredSession() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  }

  useEffect(() => {

    async function fetchBookings() {

      try {

        const response = await fetch(
          `${API_URL}/activities/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401) {
          expiredSession();
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setBookings(data);

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);
      }
    }

    fetchBookings();

  }, []);

  async function cancelBooking(id) {

    if (!window.confirm("Cancel this activity booking?")) {
      return;
    }

    setError("");
    setMessage("");
    setCancelling(id);

    try {

      const response = await fetch(
        `${API_URL}/activities/bookings/${id}/cancel`,
        {
          method: "PUT",

          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        expiredSession();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setBookings((previous) =>
        previous.map((booking) =>
          booking.activity_booking_id === id
            ? { ...booking, status: "cancelled" }
            : booking
        )
      );

      setMessage("Activity booking cancelled successfully.");

    } catch (error) {

      setError(error.message);

    } finally {

      setCancelling(null);
    }
  }

  function canCancel(booking) {

    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Beirut",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());

    return (
      ["pending", "confirmed"].includes(booking.status) &&
      String(booking.booking_date).slice(0, 10) > today
    );
  }

  return (

    <div className="my-bookings-list">

      {loading && <p>Loading activity bookings...</p>}

      {error && (
        <div className="my-bookings-error">
          {error}
        </div>
      )}

      {message && (
        <div className="my-bookings-success">
          {message}
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (

        <div className="empty-bookings">

          <h2>No Activity Reservations Yet</h2>

          <p>Discover unforgettable experiences at Azure Bay.</p>

          <Link
            to="/activities"
            className="explore-rooms-btn"
          >
            Explore Activities
          </Link>

        </div>

      )}

      {bookings.map((booking) => (

        <div
          className="my-booking-card"
          key={booking.activity_booking_id}
        >

          <img
            src={
              images[`../assets/${booking.image}`] ||
              images["../assets/hero.webp"]
            }
            alt={booking.activity_name}
          />

          <div className="my-booking-info">

            <div className="my-booking-top">

              <span className="booking-reference">
                Booking #{booking.activity_booking_id}
              </span>

              <span className={`booking-status ${booking.status}`}>
                {booking.status}
              </span>

            </div>

            <h2>{booking.activity_name}</h2>

            <div className="my-booking-details">

              <div>
                <span>Date</span>
                <strong>
                  {String(booking.booking_date).slice(0, 10)}
                </strong>
              </div>

              <div>
                <span>Time</span>
                <strong>
                  {booking.booking_time.slice(0, 5)}
                </strong>
              </div>

              <div>
                <span>Guests</span>
                <strong>{booking.guests}</strong>
              </div>

              <div>
                <span>Duration</span>
                <strong>{booking.duration}</strong>
              </div>

            </div>

            <div className="my-booking-bottom">

              <div>
                <span>Total Price</span>
                <h3>
                  ${Number(booking.total_price).toFixed(2)}
                </h3>
              </div>

              {canCancel(booking) && (

                <button
                  className="cancel-booking-btn"
                  onClick={() =>
                    cancelBooking(booking.activity_booking_id)
                  }
                  disabled={cancelling !== null}
                >
                  {cancelling === booking.activity_booking_id
                    ? "Cancelling..."
                    : "Cancel Booking"}
                </button>

              )}

            </div>

          </div>

        </div>

      ))}

    </div>
  );
}

export default MyActivityBookings;