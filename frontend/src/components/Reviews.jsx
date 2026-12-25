import { useState, useEffect } from "react";
import { API_URL } from "./api";
import "./Reviews.css";

function Reviews() {

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    async function loadReviews() {

      try {

        const response = await fetch(`${API_URL}/reviews`);

        if (!response.ok) {
          throw new Error("Failed to load reviews");
        }

        const data = await response.json();

        setReviews(data.slice(0, 6));

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);
      }
    }

    loadReviews();

  }, []);


  return (

    <section className="guest-reviews-section">

      <div className="guest-reviews-heading">

        <p>GUEST EXPERIENCES</p>

        <h2>What Our Guests Say</h2>

        <span>
          Discover the experiences of guests who stayed with us.
        </span>

      </div>

      {loading && <p>Loading reviews...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && reviews.length === 0 && (
        <p>Guest reviews will appear here.</p>
      )}

      <div className="guest-reviews-grid">

        {reviews.map((review) => (

          <article
            className="guest-review-card"
            key={review.review_id}
          >

            <div className="review-stars">
              {"★".repeat(Number(review.rating))}
              {"☆".repeat(5 - Number(review.rating))}
            </div>

            <p>{review.comment}</p>

            <div className="guest-review-author">

              <div className="guest-review-avatar">
                {review.full_name.charAt(0).toUpperCase()}
              </div>

              <div>

                <strong>
                  {review.full_name.split(" ")[0]}
                </strong>

                <span>{review.room_name}</span>

                <small>{review.review_date}</small>

              </div>

            </div>

          </article>

        ))}

      </div>

    </section>
  );
}

export default Reviews;