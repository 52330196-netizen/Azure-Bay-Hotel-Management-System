import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Auth.css";

function Login() {

  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Save user information

      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Admin redirect

      if (data.user.role === "admin") {

        navigate("/admin", { replace: true });

      } else {

        // Return to booking if needed

        const redirectTo = location.state?.redirectTo;

        if (
          typeof redirectTo === "string" &&
          /^\/(booking|activity-booking)\/\d+$/.test(redirectTo)
        ) {

          navigate(redirectTo, {
            state: location.state?.bookingData,
            replace: true
          });

        } else {

          navigate("/", { replace: true });

        }
      }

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

            <h1>Welcome Back to Paradise</h1>

            <span>
              Your next unforgettable escape awaits.
            </span>

          </div>

        </div>

        <div className="auth-form-section">

          <div className="auth-form-card">

            <p className="auth-subtitle">
              WELCOME BACK
            </p>

            <h1>Sign In</h1>

            <p className="auth-description">
              Sign in to manage your reservations
              and discover your next getaway.
            </p>

            {location.state?.registered && (
              <div className="auth-success">
                Account created successfully.
                You can now sign in.
              </div>
            )}

            <form onSubmit={handleLogin}>

              <div className="auth-field">

                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

              </div>

              <div className="auth-field">

                <label>Password</label>

                <div className="password-field">

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>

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
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>

            <p className="auth-switch">

              Don't have an account?{" "}

              <Link
                to="/register"
                state={location.state}
              >
                Create Account
              </Link>

            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;