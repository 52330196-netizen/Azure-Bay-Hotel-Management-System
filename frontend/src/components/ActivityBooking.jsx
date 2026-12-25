import { useState, useEffect } from "react";
import {
  useParams,
  useNavigate,
  useLocation,
  Link
} from "react-router-dom";

import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Booking.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function ActivityBooking() {

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [activity, setActivity] = useState(null);

  const [date, setDate] = useState(
    location.state?.date || ""
  );

  const [time, setTime] = useState(
    location.state?.time || ""
  );

  const [guests, setGuests] = useState(
    location.state?.guests || 1
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [success, setSuccess] = useState(null);

  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Beirut",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  useEffect(() => {

    async function fetchActivity() {

      try {

        const response = await fetch(
          `${API_URL}/activities/${id}`
        );

        if (!response.ok) {
          throw new Error("Activity not found");
        }

        const data = await response.json();

        setActivity(data);

      } catch (error) {

        setError(error.message);

      } finally {

        setPageLoading(false);
      }
    }

    fetchActivity();

  }, [id]);

  function redirectToLogin() {

    navigate("/login", {
      state: {
        redirectTo: `/activity-booking/${id}`,
        bookingData: {
          date,
          time,
          guests
        }
      }
    });
  }

  async function handleBooking(e) {

    e.preventDefault();

    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      redirectToLogin();
      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/activities/book`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            activity_id: Number(id),
            booking_date: date,
            booking_time: time,
            guests: Number(guests)
          })
        }
      );

      const data = await response.json();

      if (response.status === 401) {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        redirectToLogin();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message);
      }

      setSuccess(data);

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);
    }
  }

  if (pageLoading) {
    return <p>Loading activity...</p>;
  }

  if (!activity) {
    return <p>{error || "Activity not found"}</p>;
  }

  const totalPrice = Number(activity.price) * guests;

  return (

    <div className="booking-page">

      <Navbar />

      <section className="booking-header">

        <p>MAKE MEMORIES</p>

        <h1>Book Your Experience</h1>

        <span>
          Enjoy unforgettable moments at Azure Bay.
        </span>

      </section>

      {success ? (

        <div className="booking-success">

          <div className="success-icon">✓</div>

          <h1>Activity Booked!</h1>

          <p>{success.activity_name}</p>

          <p>
            Booking ID: #{success.activity_booking_id}
          </p>

          <p>
            Total Price: ${Number(success.total_price).toFixed(2)}
          </p>

          <p>Status: Pending Confirmation</p>

          <Link
                to="/my-bookings"
                state={{ tab: "activities" }}
                className="booking-btn"
                >
                My Bookings
            </Link>

          <Link to="/activities" className="booking-btn">
            Explore More Activities
          </Link>

        </div>

      ) : (

        <div className="booking-container">

          <div className="booking-form-card">

            <h2>Activity Reservation</h2>

            <p>Select your preferred date and time.</p>

            <form onSubmit={handleBooking}>

              <fieldset disabled={loading}>

                <div className="booking-field">

                  <label>Booking Date</label>

                  <input
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />

                </div>

                <div className="booking-field">

                  <label>Booking Time</label>

                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />

                </div>

                <div className="booking-field">

                  <label>Number of Guests</label>

                  <select
                    value={guests}
                    onChange={(e) =>
                      setGuests(Number(e.target.value))
                    }
                  >

                    {Array.from(
                      { length: 20 },
                      (_, i) => i + 1
                    ).map((number) => (

                      <option key={number} value={number}>
                        {number} Guest{number > 1 ? "s" : ""}
                      </option>

                    ))}

                  </select>

                </div>

                {error && (
                  <div className="booking-error">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="booking-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Booking..."
                    : "Confirm Activity Booking"}
                </button>

              </fieldset>

            </form>

          </div>

          <div className="booking-summary">

            <img
              src={
                images[`../assets/${activity.image}`] ||
                images["../assets/hero.webp"]
              }
              alt={activity.name}
            />

            <div className="booking-summary-content">

              <h2>{activity.name}</h2>

              <p>{activity.description}</p>

              <div className="summary-row">
                <span>Duration</span>
                <strong>{activity.duration}</strong>
              </div>

              <div className="summary-row">
                <span>Price per person</span>
                <strong>${Number(activity.price)}</strong>
              </div>

              <div className="summary-row">
                <span>Guests</span>
                <strong>{guests}</strong>
              </div>

              <div className="summary-total">

                <span>Total Price</span>

                <strong>
                  ${totalPrice.toFixed(2)}
                </strong>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default ActivityBooking;