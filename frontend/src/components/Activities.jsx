import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Activities.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function Activities() {

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    async function fetchActivities() {

      try {

        const response = await fetch(
          `${API_URL}/activities`
        );

        if (!response.ok) {
          throw new Error("Failed to load activities");
        }

        const data = await response.json();

        setActivities(data);

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);
      }
    }

    fetchActivities();

  }, []);

  return (

    <div className="activities-page">

      <Navbar />

      <section className="activities-header">

        <p>DISCOVER MORE</p>

        <h1>Experiences & Activities</h1>

        <span>
          Make every moment unforgettable.
        </span>

      </section>

      <section className="activities-container">

        <div className="activities-intro">

          <p>EXPERIENCE AZURE BAY</p>

          <h2>Something for Everyone</h2>

          <span>
            From peaceful relaxation to exciting adventures,
            discover experiences designed for your perfect stay.
          </span>

        </div>

        {loading && <p>Loading activities...</p>}

        {error && (
          <p className="activity-error">{error}</p>
        )}

        {!loading && !error && activities.length === 0 && (
          <p>No activities available.</p>
        )}

        <div className="activities-grid">

          {activities.map((activity) => (

            <div
              className="activity-card"
              key={activity.activity_id}
            >

              <img
                src={
                  images[`../assets/${activity.image}`] ||
                  images["../assets/hero.webp"]
                }
                alt={activity.name}
              />

              <div className="activity-info">

                <h2>{activity.name}</h2>

                <p>{activity.description}</p>

                <div className="activity-details">

                  <span>{activity.duration}</span>

                  <strong>
                    {Number(activity.price) === 0
                      ? "Free"
                      : `$${Number(activity.price)}/person`}
                  </strong>

                </div>

                <Link
                  to={`/activity-booking/${activity.activity_id}`}
                  className="activity-btn"
                >
                  Book Activity
                </Link>

              </div>

            </div>

          ))}

        </div>

      </section>

    </div>
  );
}

export default Activities;