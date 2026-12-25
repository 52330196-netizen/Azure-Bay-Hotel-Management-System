import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Auth.css";

function Register() {

  const navigate = useNavigate();
  const location = useLocation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {

    e.preventDefault();

    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            full_name: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      navigate("/login", {
        state: {
          ...location.state,
          registered: true
        },
        replace: true
      });

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);

    }
  }

  return (

    <div className="auth-page">

      <Navbar />

      <div className="auth-container">

        <div className="auth-image">

          <div className="auth-image-content">

            <p>AZURE BAY RESORT & SPA</p>

            <h1>Your Journey Begins Here</h1>

            <span>
              Discover a world of comfort and luxury.
            </span>

          </div>

        </div>

        <div className="auth-form-section">

          <div className="auth-form-card">

            <p className="auth-subtitle">
              JOIN AZURE BAY
            </p>

            <h1>Create Account</h1>

            <p className="auth-description">
              Create your account to book your perfect stay.
            </p>

            <form onSubmit={handleRegister}>

              <div className="auth-field">

                <label>Full Name</label>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={100}
                  required
                />

              </div>

              <div className="auth-field">

                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={150}
                  required
                />

              </div>

              <div className="auth-field">

                <label>Phone Number</label>

                <input
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={20}
                />

              </div>

              <div className="auth-field">

                <label>Password</label>

                <input
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />

              </div>

              <div className="auth-field">

                <label>Confirm Password</label>

                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

              </div>

              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="auth-btn"
                disabled={loading}
              >
                {loading
                  ? "Creating account..."
                  : "Create Account"}
              </button>

            </form>

            <p className="auth-switch">

              Already have an account?{" "}

              <Link
                to="/login"
                state={location.state}
              >
                Sign In
              </Link>

            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;