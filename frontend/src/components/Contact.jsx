import { useState } from "react";
import Navbar from "./Navbar";
import { API_URL } from "./api";
import "./Contact.css";

function Contact() {

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e) {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {

    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/contact`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setSuccess(data.message);

      setForm({
        full_name: "",
        email: "",
        subject: "",
        message: ""
      });

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);
    }
  }

  return (

    <div className="contact-page">

      <Navbar />

      <section className="contact-header">

        <p>WE ARE HERE FOR YOU</p>

        <h1>Contact Us</h1>

        <span>
          Let us help you plan your perfect escape.
        </span>

      </section>

      <div className="contact-container">

        <div className="contact-info">

          <p>GET IN TOUCH</p>

          <h2>We'd Love to Hear From You</h2>

          <span>
            Whether you have a question about your reservation,
            our facilities, or your upcoming stay,
            our team is here to assist you.
          </span>

          <div className="contact-detail">

            <h3>Reservations</h3>

            <p>Room and activity booking inquiries.</p>

          </div>

          <div className="contact-detail">

            <h3>Guest Services</h3>

            <p>Special requests and assistance during your stay.</p>

          </div>

          <div className="contact-detail">

            <h3>General Inquiries</h3>

            <p>Learn more about Azure Bay Resort & Spa.</p>

          </div>

        </div>

        <div className="contact-form-card">

          <h2>Send Us a Message</h2>

          <form onSubmit={handleSubmit}>

            <fieldset disabled={loading}>

              <div className="contact-field">

                <label>Full Name</label>

                <input
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  maxLength={100}
                  required
                />

              </div>

              <div className="contact-field">

                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Your email address"
                  maxLength={150}
                  required
                />

              </div>

              <div className="contact-field">

                <label>Subject</label>

                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  maxLength={150}
                  required
                />

              </div>

              <div className="contact-field">

                <label>Message</label>

                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  rows={6}
                  maxLength={3000}
                  required
                />

              </div>

              {error && (
                <div className="contact-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="contact-success">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="contact-btn"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Message"}
              </button>

            </fieldset>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Contact;