import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Dining.css";

const images = import.meta.glob("../assets/*.webp", {
  eager: true,
  import: "default"
});

function Dining() {

  const [dining, setDining] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    async function fetchDining() {

      try {

        const response = await fetch(
          `${API_URL}/activities`
        );

        if (!response.ok) {
          throw new Error("Failed to load dining information");
        }

        const data = await response.json();

        const restaurant = data.find(
          (activity) => activity.name === "Fine Dining"
        );

        setDining(restaurant || null);

      } catch (error) {

        setError(error.message);

      } finally {

        setLoading(false);
      }
    }

    fetchDining();

  }, []);

  return (

    <div className="dining-page">

      <Navbar />

      <section
        className="dining-hero"
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(0,0,0,0.35),
              rgba(0,0,0,0.55)
            ),
            url("${images["../assets/dining.webp"] ||
              images["../assets/hero.webp"]}")
          `
        }}
      >

        <p>A TASTE OF PARADISE</p>

        <h1>Exceptional Dining</h1>

        <span>
          Discover unforgettable flavors by the ocean.
        </span>

      </section>

      <section className="dining-intro">

        <p>THE AZURE BAY EXPERIENCE</p>

        <h2>A Culinary Journey</h2>

        <span>
          Indulge in carefully crafted dishes, fresh ingredients,
          and exceptional service in a breathtaking seaside setting.
        </span>

      </section>

      <section className="dining-content">

        <img
          src={
            images[`../assets/${dining?.image}`] ||
            images["../assets/dining.webp"] ||
            images["../assets/hero.webp"]
          }
          alt="Azure Bay Restaurant"
        />

        <div className="dining-info">

          <p>OUR SIGNATURE RESTAURANT</p>

          <h2>Ocean Terrace</h2>

          <span>
            Experience a beautiful combination of Mediterranean
            flavors and international cuisine, complemented
            by spectacular ocean views.
          </span>

          <div className="dining-features">

            <div>
              <strong>Cuisine</strong>
              <span>Mediterranean & International</span>
            </div>

            <div>
              <strong>Atmosphere</strong>
              <span>Elegant Oceanfront Dining</span>
            </div>

            <div>
              <strong>Experience</strong>
              <span>Fine Dining</span>
            </div>

            {dining && (
              <div>
                <strong>Price</strong>
                <span>${Number(dining.price)} per person</span>
              </div>
            )}

          </div>

          {loading && <p>Loading reservations...</p>}

          {error && <p>{error}</p>}

          {dining ? (

            <Link
              to={`/activity-booking/${dining.activity_id}`}
              className="dining-btn"
            >
              Reserve Your Table
            </Link>

          ) : (

            !loading && !error && (
              <p>Reservations are currently unavailable.</p>
            )

          )}

        </div>

      </section>

    </div>
  );
}

export default Dining;