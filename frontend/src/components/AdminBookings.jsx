import { useState, useEffect } from "react";
import { adminRequest } from "./adminApi";
import "./AdminManagement.css";

const roomTransitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["checked_in", "cancelled"],
  checked_in: ["checked_out"],
  checked_out: [],
  cancelled: []
};

const activityTransitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: []
};

function AdminBookings() {

  const [activeTab, setActiveTab] = useState("rooms");
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isRoom = activeTab === "rooms";

  const endpoint = isRoom
    ? "/bookings"
    : "/activity-bookings";

  const transitions = isRoom
    ? roomTransitions
    : activityTransitions;

  useEffect(() => {

    let active = true;

    async function fetchBookings() {

      setLoading(true);
      setError("");
      setMessage("");
      setBookings([]);

      try {

        const data = await adminRequest(endpoint);

        if (active) {
          setBookings(data);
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

    fetchBookings();

    return () => {
      active = false;
    };

  }, [endpoint]);


  function changeTab(tab) {

    setActiveTab(tab);
    setStatusFilter("all");
    setSearch("");
    setMessage("");
    setError("");
    setBookings([]);
    setLoading(true);
  }


  async function updateStatus(id, status) {

    if (!status) return;

    if (!window.confirm(
      `Change booking status to ${status.replaceAll("_", " ")}?`
    )) {
      return;
    }

    setUpdating(true);
    setError("");
    setMessage("");

    try {

      await adminRequest(
        `${endpoint}/${id}/status`,
        {
          method: "PUT",

          body: JSON.stringify({ status })
        }
      );

      setBookings((previous) =>
        previous.map((booking) => {

          const bookingId = isRoom
            ? booking.booking_id
            : booking.activity_booking_id;

          return bookingId === id
            ? { ...booking, status }
            : booking;
        })
      );

      setMessage("Booking updated successfully.");

    } catch (error) {

      setError(error.message);

    } finally {

      setUpdating(false);
    }
  }


  const filteredBookings = bookings.filter((booking) => {

    const text = search.trim().toLowerCase();

    const searchableText = [
      booking.full_name,
      booking.email,
      booking.phone,
      booking.room_number,
      booking.room_name,
      booking.activity_name,
      booking.booking_id,
      booking.activity_booking_id
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(text);

    const matchesStatus =
      statusFilter === "all" ||
      booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });


  return (

    <div className="admin-management">

      <div className="admin-page-heading">

        <h1>Manage Bookings</h1>

        <p>
          View and manage room and activity reservations.
        </p>

      </div>

      {/* Tabs */}

      <div className="admin-tabs">

        <button
          className={isRoom ? "active" : ""}
          onClick={() => changeTab("rooms")}
          disabled={updating || isRoom}
        >
          Room Reservations
        </button>

        <button
          className={!isRoom ? "active" : ""}
          onClick={() => changeTab("activities")}
          disabled={updating || !isRoom}
        >
          Activity Reservations
        </button>

      </div>

      {/* Filters */}

      <div className="admin-toolbar">

        <input
          type="search"
          placeholder="Search bookings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >

          <option value="all">All Statuses</option>

          {Object.keys(transitions).map((status) => (

            <option key={status} value={status}>

              {status.replaceAll("_", " ")}

            </option>

          ))}

        </select>

      </div>

      {error && (
        <div className="admin-error">{error}</div>
      )}

      {message && (
        <div className="admin-success">{message}</div>
      )}

      <div className="admin-table-card">

        <div className="admin-table-heading">

          <h2>
            {isRoom ? "Room Bookings" : "Activity Bookings"}
          </h2>

          <span>
            {filteredBookings.length} Reservations
          </span>

        </div>

        {loading ? (

          <p>Loading bookings...</p>

        ) : filteredBookings.length === 0 ? (

          <p>No bookings found.</p>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>

                  <th>ID</th>
                  <th>Customer</th>
                  <th>{isRoom ? "Room" : "Activity"}</th>
                  <th>{isRoom ? "Check-in" : "Date"}</th>
                  <th>{isRoom ? "Check-out" : "Time"}</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>

                </tr>

              </thead>

              <tbody>

                {filteredBookings.map((booking) => {

                  const id = isRoom
                    ? booking.booking_id
                    : booking.activity_booking_id;

                  const allowedStatuses =
                    transitions[booking.status] || [];

                  return (

                    <tr key={id}>

                      <td>#{id}</td>

                      <td>

                        <div className="admin-customer-cell">

                          <strong>
                            {booking.full_name}
                          </strong>

                          <small>
                            {booking.email}
                          </small>

                        </div>

                      </td>

                      <td>

                        {isRoom ? (

                          <div className="admin-customer-cell">

                            <strong>
                              Room {booking.room_number}
                            </strong>

                            <small>
                              {booking.room_name}
                            </small>

                          </div>

                        ) : (

                          booking.activity_name

                        )}

                      </td>

                      <td>
                        {isRoom
                          ? booking.check_in
                          : booking.booking_date}
                      </td>

                      <td>
                        {isRoom
                          ? booking.check_out
                          : String(booking.booking_time).slice(0, 5)}
                      </td>

                      <td>{booking.guests}</td>

                      <td>
                        ${Number(booking.total_price).toFixed(2)}
                      </td>

                      <td>

                        <span className={`admin-status ${booking.status}`}>

                          {booking.status.replaceAll("_", " ")}

                        </span>

                      </td>

                      <td>

                        {allowedStatuses.length > 0 ? (

                          <select
                            className="admin-action-select"
                            value=""
                            disabled={updating}
                            onChange={(e) =>
                              updateStatus(id, e.target.value)
                            }
                          >

                            <option value="">
                              Change Status
                            </option>

                            {allowedStatuses.map((status) => (

                              <option key={status} value={status}>

                                {status.replaceAll("_", " ")}

                              </option>

                            ))}

                          </select>

                        ) : (

                          <span className="admin-no-action">
                            No actions
                          </span>

                        )}

                      </td>

                    </tr>

                  );

                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );
}

export default AdminBookings;