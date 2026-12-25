import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import Navbar from "./Navbar";
import MyActivityBookings from "./MyActivityBookings";
import ReviewForm from "./ReviewForm";

import { API_URL } from "./api";

import "./MyBookings.css";
import "./Reviews.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function MyBookings() {

  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.state?.tab === "activities"
      ? "activities"
      : "rooms"
  );

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancelling, setCancelling] = useState(null);

  const [reviewBookingId, setReviewBookingId] = useState(null);

  const token = localStorage.getItem("token");


  // Handle expired session

  function logoutExpiredSession() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  }


  // Fetch room bookings

  async function fetchBookings() {

    if (!token) {
      logoutExpiredSession();
      return;
    }

    setLoading(true);
    setError("");

    try {

      const response = await fetch(
        `${API_URL}/bookings/my`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        logoutExpiredSession();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load bookings"
        );
      }

      setBookings(data);

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);
    }
  }


  useEffect(() => {

    if (activeTab === "rooms") {
      fetchBookings();
    }

  }, [activeTab]);


  // Change active tab

  function changeTab(tab) {

    setActiveTab(tab);
    setError("");
    setMessage("");
    setReviewBookingId(null);
  }


  // Cancel booking

  async function cancelBooking(id) {

    if (!window.confirm(
      "Are you sure you want to cancel this booking?"
    )) {
      return;
    }

    setCancelling(id);
    setError("");
    setMessage("");

    try {

      const response = await fetch(
        `${API_URL}/bookings/${id}/cancel`,
        {
          method: "PUT",

          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        logoutExpiredSession();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to cancel booking"
        );
      }

      setBookings((previous) =>
        previous.map((booking) =>
          booking.booking_id === id
            ? { ...booking, status: "cancelled" }
            : booking
        )
      );

      setMessage("Booking cancelled successfully.");

    } catch (error) {

      setError(error.message);

    } finally {

      setCancelling(null);
    }
  }


  // Format booking dates

  function formatDate(date) {

    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Beirut"
      }
    );
  }


  // Check if booking can be cancelled

  function canCancel(booking) {

    const today = new Intl.DateTimeFormat(
      "sv-SE",
      {
        timeZone: "Asia/Beirut",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }
    ).format(new Date());

    const checkIn = String(booking.check_in).slice(0, 10);

    return (
      ["pending", "confirmed"].includes(booking.status) &&
      checkIn > today
    );
  }


  // Get payment status

  function getPaymentStatus(booking) {

    if (Number(booking.total_price) === 0) {
      return "No Payment Required";
    }

    if (Number(booking.is_paid) === 1) {
      return "Paid";
    }

    if (booking.status === "cancelled") {
      return "Cancelled";
    }

    return "Unpaid";
  }


  return (

    <div className="my-bookings-page">

      <Navbar />

      {/* Page Header */}

      <div className="my-bookings-header">

        <p>YOUR PERSONAL GETAWAY</p>

        <h1>My Bookings</h1>

        <span>
          View and manage your reservations at Azure Bay.
        </span>

      </div>


      <div className="my-bookings-container">

        {/* Booking Tabs */}

        <div className="booking-tabs">

          <button
            className={
              activeTab === "rooms" ? "active" : ""
            }
            onClick={() => changeTab("rooms")}
            disabled={cancelling !== null}
          >
            Room Reservations
          </button>

          <button
            className={
              activeTab === "activities" ? "active" : ""
            }
            onClick={() => changeTab("activities")}
            disabled={cancelling !== null}
          >
            Activity Reservations
          </button>

        </div>


        {/* Activity Bookings */}

        {activeTab === "activities" ? (

          <MyActivityBookings />

        ) : (

          <>

            {/* Error Message */}

            {error && (

              <div className="my-bookings-error">
                {error}
              </div>

            )}


            {/* Success Message */}

            {message && (

              <div className="my-bookings-success">
                {message}
              </div>

            )}


            {/* Loading */}

            {loading ? (

              <p>Loading your bookings...</p>

            ) : bookings.length === 0 ? (

              /* Empty Bookings */

              <div className="empty-bookings">

                <h2>No Reservations Yet</h2>

                <p>
                  Your next unforgettable escape awaits.
                  Explore our rooms and book your stay.
                </p>

                <Link
                  to="/rooms"
                  className="explore-rooms-btn"
                >
                  Explore Rooms
                </Link>

              </div>

            ) : (

              /* Room Booking List */

              <div className="my-bookings-list">

                {bookings.map((booking) => (

                  <div
                    className="my-booking-card"
                    key={booking.booking_id}
                  >

                    {/* Room Image */}

                    <img
                      src={
                        images[`../assets/${booking.image}`] ||
                        images["../assets/suite.webp"]
                      }
                      alt={booking.room_name}
                    />


                    <div className="my-booking-info">

                      {/* Booking Reference and Status */}

                      <div className="my-booking-top">

                        <span className="booking-reference">

                          Booking #{booking.booking_id}

                        </span>

                        <span
                          className={
                            `booking-status ${booking.status}`
                          }
                        >

                          {booking.status.replaceAll("_", " ")}

                        </span>

                      </div>


                      {/* Room Name */}

                      <h2>{booking.room_name}</h2>


                      {/* Booking Details */}

                      <div className="my-booking-details">

                        <div>

                          <span>Check-in</span>

                          <strong>
                            {formatDate(booking.check_in)}
                          </strong>

                        </div>

                        <div>

                          <span>Check-out</span>

                          <strong>
                            {formatDate(booking.check_out)}
                          </strong>

                        </div>

                        <div>

                          <span>Guests</span>

                          <strong>
                            {booking.guests}
                          </strong>

                        </div>

                        <div>

                          <span>Room Number</span>

                          <strong>
                            {booking.room_number}
                          </strong>

                        </div>

                      </div>


                      {/* Price, Payment and Cancellation */}

                      <div className="my-booking-bottom">

                        <div>

                          <span>Total Price</span>

                          <h3>

                            ${Number(
                              booking.total_price
                            ).toFixed(2)}

                          </h3>

                          <p
                            className={
                              `booking-payment-status ${
                                Number(booking.is_paid) === 1
                                  ? "paid"
                                  : "unpaid"
                              }`
                            }
                          >

                            {getPaymentStatus(booking)}

                          </p>

                        </div>


                        {canCancel(booking) && (

                          <button
                            className="cancel-booking-btn"
                            disabled={cancelling !== null}
                            onClick={() =>
                              cancelBooking(booking.booking_id)
                            }
                          >

                            {cancelling === booking.booking_id
                              ? "Cancelling..."
                              : "Cancel Booking"}

                          </button>

                        )}

                      </div>


                      {/* Review Section */}

                      {booking.status === "checked_out" && (

                        <div className="booking-review-section">

                          {booking.review_id ? (

                            <p className="review-completed">

                              ✓ Review submitted

                            </p>

                          ) : reviewBookingId ===
                            booking.booking_id ? (

                            <ReviewForm

                              bookingId={booking.booking_id}

                              onCancel={() =>
                                setReviewBookingId(null)
                              }

                              onSuccess={() => {

                                setReviewBookingId(null);

                                setMessage(
                                  "Thank you for your review!"
                                );

                                fetchBookings();

                              }}

                            />

                          ) : (

                            <button
                              className="review-submit-btn"
                              onClick={() =>
                                setReviewBookingId(
                                  booking.booking_id
                                )
                              }
                            >

                              Write a Review

                            </button>

                          )}

                        </div>

                      )}

                    </div>

                  </div>

                ))}

              </div>

            )}

          </>

        )}

      </div>

    </div>
  );
}

export default MyBookings;