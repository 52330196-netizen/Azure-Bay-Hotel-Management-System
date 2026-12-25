import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";

function AdminOverview({ setActivePage }) {

  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    async function fetchOverview() {

      try {

        const token = localStorage.getItem("token");

        const response = await fetch(
          `${API_URL}/admin/overview`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        if (
          response.status === 401 ||
          response.status === 403
        ) {

          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login", { replace: true });

          return;
        }

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load dashboard"
          );
        }

        setData(result);

      } catch (error) {

        if (error.name !== "AbortError") {
          setError(error.message);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOverview();

    return () => controller.abort();

  }, [navigate]);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <div className="admin-error">{error}</div>;
  }

  if (!data) {
    return <p>No dashboard data available.</p>;
  }

  const stats = [

    {
      title: "Total Bookings",
      value: data.total_bookings,
      page: "bookings"
    },

    {
      title: "Total Customers",
      value: data.total_customers,
      page: "customers"
    },

    {
      title: "Total Rooms",
      value: data.total_rooms,
      page: "rooms"
    },

    {
      title: "Total Revenue",
      value: `$${Number(
        data.total_revenue
      ).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      page: "payments"
    },

    {
      title: "Pending Bookings",
      value: data.pending_bookings,
      page: "bookings"
    },

    {
      title: "Activity Bookings",
      value: data.activity_bookings,
      page: "activities"
    },

    {
      title: "Unread Messages",
      value: data.unread_messages,
      page: "messages"
    }

  ];

  return (

    <div className="admin-overview">

      <div className="admin-page-heading">

        <h1>Dashboard Overview</h1>

        <p>
          Monitor your resort's performance and operations.
        </p>

      </div>

      <div className="admin-stats-grid">

        {stats.map((stat) => (

          <button
            className="admin-stat-card"
            key={stat.title}
            onClick={() => setActivePage(stat.page)}
          >

            <span>{stat.title}</span>

            <h2>{stat.value}</h2>

            <small>View Details →</small>

          </button>

        ))}

      </div>

      <div className="admin-table-card">

        <div className="admin-table-heading">

          <h2>Recent Bookings</h2>

          <button
            onClick={() => setActivePage("bookings")}
          >
            View All
          </button>

        </div>

        {data.recent_bookings.length === 0 ? (

          <p>No bookings yet.</p>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Room</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {data.recent_bookings.map((booking) => (

                  <tr key={booking.booking_id}>

                    <td>#{booking.booking_id}</td>

                    <td>{booking.full_name}</td>

                    <td>{booking.room_number}</td>

                    <td>{booking.check_in}</td>

                    <td>{booking.check_out}</td>

                    <td>
                      ${Number(
                        booking.total_price
                      ).toFixed(2)}
                    </td>

                    <td>

                      <span
                        className={
                          `admin-status ${booking.status}`
                        }
                      >
                        {booking.status.replaceAll("_", " ")}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );
}

export default AdminOverview;