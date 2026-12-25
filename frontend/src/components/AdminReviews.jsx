import { useState, useEffect } from "react";
import { adminRequest } from "./adminApi";
import "./AdminManagement.css";

function AdminReviews() {

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    async function loadReviews() {
      try {
        const data = await adminRequest("/reviews");
        setReviews(data);

      } catch (error) {
        setError(error.message);

      } finally {
        setLoading(false);
      }
    }

    loadReviews();

  }, []);


  async function deleteReview(id) {

    if (!window.confirm("Delete this review?")) return;

    setBusy(true);
    setError("");

    try {

      await adminRequest(`/reviews/${id}`, {
        method: "DELETE"
      });

      setReviews((previous) =>
        previous.filter((review) =>
          review.review_id !== id
        )
      );

    } catch (error) {
      setError(error.message);

    } finally {
      setBusy(false);
    }
  }


  const average = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating),
          0
        ) / reviews.length
      ).toFixed(1)
    : "—";


  return (

    <div className="admin-management">

      <div className="admin-page-heading">
        <h1>Manage Reviews</h1>
        <p>Monitor guest feedback and resort ratings.</p>
      </div>

      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <span>Average Rating</span>
          <h2>{average} / 5</h2>
        </div>

        <div className="admin-stat-card">
          <span>Total Reviews</span>
          <h2>{reviews.length}</h2>
        </div>

      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading && <p>Loading reviews...</p>}

      {!loading && !reviews.length && (
        <p>No reviews yet.</p>
      )}

      <div className="admin-message-list">

        {reviews.map((review) => (

          <div
            className="admin-message-card"
            key={review.review_id}
          >

            <div className="admin-message-top">

              <div>
                <h3>{review.full_name}</h3>
                <p>{review.room_name}</p>
                <small>{review.review_date}</small>
              </div>

              <span className="review-stars">
                {"★".repeat(Number(review.rating))}
                {"☆".repeat(5 - Number(review.rating))}
              </span>

            </div>

            <p className="admin-message-body">
              {review.comment}
            </p>

            <button
              className="admin-delete-btn"
              disabled={busy}
              onClick={() => deleteReview(review.review_id)}
            >
              Delete Review
            </button>

          </div>

        ))}

      </div>

    </div>
  );
}

export default AdminReviews;