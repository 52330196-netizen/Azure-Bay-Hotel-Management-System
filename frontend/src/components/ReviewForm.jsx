import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import "./Reviews.css";

function ReviewForm({ bookingId, onSuccess, onCancel }) {

  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {

    e.preventDefault();

    setLoading(true);
    setError("");

    try {

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          booking_id: Number(bookingId),
          rating,
          comment
        })
      });

      if (response.status === 401) {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });

        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      onSuccess();

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);
    }
  }


  return (

    <form
      className="customer-review-form"
      onSubmit={handleSubmit}
    >

      <h3>Share Your Experience</h3>

      <p>How was your stay at Azure Bay?</p>

      <div className="review-rating-buttons">

        {[1, 2, 3, 4, 5].map((star) => (

          <button
            type="button"
            key={star}
            className={star <= rating ? "selected" : ""}
            onClick={() => setRating(star)}
            aria-label={`${star} stars`}
            aria-pressed={rating === star}
            disabled={loading}
          >
            {star <= rating ? "★" : "☆"}
          </button>

        ))}

      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Tell us about your stay..."
        rows={4}
        maxLength={1000}
        disabled={loading}
        required
      />

      {error && <p className="review-error">{error}</p>}

      <div className="review-form-actions">

        <button
          type="submit"
          className="review-submit-btn"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Review"}
        </button>

        <button
          type="button"
          className="review-cancel-btn"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>

      </div>

    </form>
  );
}

export default ReviewForm;