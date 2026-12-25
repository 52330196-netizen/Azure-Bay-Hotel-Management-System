import { useState, useEffect } from "react";
import { adminRequest } from "./adminApi";
import "./AdminManagement.css";

function AdminMessages() {

  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadMessages() {
    try {
      const data = await adminRequest("/messages");
      setMessages(data);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);


  async function markRead(id) {

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await adminRequest(`/messages/${id}/read`, {
        method: "PUT"
      });

      setMessages((previous) =>
        previous.map((message) =>
          message.message_id === id
            ? { ...message, status: "read" }
            : message
        )
      );

    } catch (error) {
      setError(error.message);

    } finally {
      setBusy(false);
    }
  }


  async function deleteMessage(id) {

    if (!window.confirm("Delete this message?")) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await adminRequest(`/messages/${id}`, {
        method: "DELETE"
      });

      setMessages((previous) =>
        previous.filter((message) =>
          message.message_id !== id
        )
      );

      setSuccess("Message deleted successfully.");

    } catch (error) {
      setError(error.message);

    } finally {
      setBusy(false);
    }
  }


  const filteredMessages = messages.filter((message) => {

    const matchesSearch = [
      message.full_name,
      message.email,
      message.subject,
      message.message
    ].join(" ").toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      message.status === filter;

    return matchesSearch && matchesFilter;
  });


  return (

    <div className="admin-management">

      <div className="admin-page-heading">
        <h1>Contact Messages</h1>
        <p>Manage inquiries from resort guests.</p>
      </div>

      <div className="admin-toolbar">

        <input
          type="search"
          placeholder="Search messages..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>

      </div>

      {error && <div className="admin-error">{error}</div>}

      {success && (
        <div className="admin-success">{success}</div>
      )}

      {loading && <p>Loading messages...</p>}

      {!loading && !filteredMessages.length && (
        <p>No messages found.</p>
      )}

      <div className="admin-message-list">

        {filteredMessages.map((message) => (

          <div
            className="admin-message-card"
            key={message.message_id}
          >

            <div className="admin-message-top">

              <div>
                <h3>{message.full_name}</h3>
                <p>{message.email}</p>
                <small>{message.sent_at}</small>
              </div>

              <span className={`admin-status ${message.status}`}>
                {message.status}
              </span>

            </div>

            <h4>{message.subject}</h4>

            <p className="admin-message-body">
              {message.message}
            </p>

            <div className="admin-row-actions">

              {message.status === "unread" && (

                <button
                  className="admin-edit-btn"
                  disabled={busy}
                  onClick={() => markRead(message.message_id)}
                >
                  Mark as Read
                </button>

              )}

              <button
                className="admin-delete-btn"
                disabled={busy}
                onClick={() => deleteMessage(message.message_id)}
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default AdminMessages;