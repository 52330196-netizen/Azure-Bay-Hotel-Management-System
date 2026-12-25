import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./BookingSearch.css";

function BookingSearch() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");

  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();

    if (checkOut <= checkIn) {
      alert("Check-out must be after check-in.");
      return;
    }

    navigate("/rooms", {
      state: {
        checkIn,
        checkOut,
        guests: Number(guests)
      }
    });
  }

  return (
    <form className="booking-search" onSubmit={handleSearch}>

      <div className="search-field">
        <label htmlFor="checkIn">CHECK-IN</label>

        <input
          id="checkIn"
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          required
        />
      </div>

      <div className="search-field">
        <label htmlFor="checkOut">CHECK-OUT</label>

        <input
          id="checkOut"
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          min={checkIn}
          required
        />
      </div>

      <div className="search-field">
        <label htmlFor="guests">GUESTS</label>

        <select
          id="guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        >
          <option value="1">1 Guest</option>
          <option value="2">2 Guests</option>
          <option value="3">3 Guests</option>
          <option value="4">4 Guests</option>
          <option value="5">5 Guests</option>
          <option value="6">6 Guests</option>
        </select>
      </div>

      <button type="submit" className="search-btn">
        Check Availability →
      </button>

    </form>
  );
}

export default BookingSearch;