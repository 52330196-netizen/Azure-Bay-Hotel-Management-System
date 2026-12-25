import { useState, useEffect } from "react";
import { adminRequest } from "./adminApi";
import "./AdminManagement.css";

function AdminPayments() {

  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [bookingId, setBookingId] = useState("");
  const [method, setMethod] = useState("cash");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {

    try {
      const [paymentData, bookingData] = await Promise.all([
        adminRequest("/payments"),
        adminRequest("/unpaid-bookings")
      ]);

      setPayments(paymentData);
      setBookings(bookingData);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);


  async function handlePayment(e) {

    e.preventDefault();

    if (!window.confirm(
      "Confirm that the payment was received?"
    )) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const result = await adminRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          booking_id: Number(bookingId),
          payment_method: method
        })
      });

      setMessage(result.message);
      setBookingId("");

      await loadData();

    } catch (error) {
      setError(error.message);

    } finally {
      setSaving(false);
    }
  }


  async function refundPayment(id) {

    if (!window.confirm(
      "Confirm that the money has already been returned to the customer?"
    )) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const result = await adminRequest(
        `/payments/${id}/refund`,
        { method: "PUT" }
      );

      setMessage(result.message);

      await loadData();

    } catch (error) {
      setError(error.message);

    } finally {
      setSaving(false);
    }
  }


  const selectedBooking = bookings.find(
    (booking) => booking.booking_id === Number(bookingId)
  );

  const revenue = payments
    .filter((payment) => payment.status === "paid")
    .reduce(
      (total, payment) => total + Number(payment.amount),
      0
    );


  return (

    <div className="admin-management">

      <div className="admin-page-heading">
        <h1>Manage Payments</h1>
        <p>Record received payments and manage refunds.</p>
      </div>

      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <span>Total Revenue</span>
          <h2>${revenue.toFixed(2)}</h2>
        </div>

        <div className="admin-stat-card">
          <span>Unpaid Reservations</span>
          <h2>{bookings.length}</h2>
        </div>

        <div className="admin-stat-card">
          <span>Paid Transactions</span>
          <h2>
            {payments.filter(p => p.status === "paid").length}
          </h2>
        </div>

      </div>

      {error && <div className="admin-error">{error}</div>}

      {message && (
        <div className="admin-success">{message}</div>
      )}

      <div className="admin-form-card">

        <h2>Record Payment</h2>

        <form onSubmit={handlePayment}>

          <fieldset disabled={saving || loading}>

            <div className="admin-form-grid">

              <div className="admin-form-field">

                <label>Booking</label>

                <select
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  required
                >

                  <option value="">Select Booking</option>

                  {bookings.map((booking) => (

                    <option
                      key={booking.booking_id}
                      value={booking.booking_id}
                    >
                      #{booking.booking_id} - {booking.full_name}
                      {" - $"}{Number(booking.total_price).toFixed(2)}
                    </option>

                  ))}

                </select>

              </div>

              <div className="admin-form-field">

                <label>Payment Method</label>

                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card at Hotel</option>
                </select>

              </div>

              <div className="admin-form-field">

                <label>Amount</label>

                <input
                  value={
                    selectedBooking
                      ? `$${Number(selectedBooking.total_price).toFixed(2)}`
                      : ""
                  }
                  readOnly
                />

              </div>

            </div>

            <div className="admin-form-actions">

              <button
                type="submit"
                className="admin-primary-btn"
                disabled={!bookingId || saving}
              >
                {saving ? "Saving..." : "Record Payment"}
              </button>

            </div>

          </fieldset>

        </form>

      </div>

      <div className="admin-table-card">

        <div className="admin-table-heading">
          <h2>Payment History</h2>
        </div>

        {loading ? (

          <p>Loading payments...</p>

        ) : !payments.length ? (

          <p>No payments recorded yet.</p>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {payments.map((payment) => (

                  <tr key={payment.payment_id}>

                    <td>#{payment.payment_id}</td>
                    <td>#{payment.booking_id}</td>
                    <td>{payment.full_name}</td>

                    <td>
                      ${Number(payment.amount).toFixed(2)}
                    </td>

                    <td>{payment.payment_method}</td>

                    <td>{payment.paid_at || "—"}</td>

                    <td>
                      <span className={`admin-status ${payment.status}`}>
                        {payment.status}
                      </span>
                    </td>

                    <td>

                      {payment.status === "paid" && (

                        <button
                          className="admin-delete-btn"
                          disabled={saving}
                          onClick={() =>
                            refundPayment(payment.payment_id)
                          }
                        >
                          Record Refund
                        </button>

                      )}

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

export default AdminPayments;