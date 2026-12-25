import { useState, useEffect } from "react";
import { adminRequest } from "./adminApi";
import "./AdminManagement.css";

function AdminCustomers() {

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function fetchCustomers() {

      try {

        const data = await adminRequest("/customers");

        if (active) {
          setCustomers(data);
        }

      } catch (error) {

        if (active) {
          setError(error.message);
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    fetchCustomers();

    return () => {
      active = false;
    };

  }, []);


  const filteredCustomers = customers.filter((customer) => {

    const text = search.trim().toLowerCase();

    return [
      customer.full_name,
      customer.email,
      customer.phone,
      customer.user_id
    ].join(" ").toLowerCase().includes(text);

  });


  return (

    <div className="admin-management">

      <div className="admin-page-heading">

        <h1>Manage Customers</h1>

        <p>
          View registered guests and their reservation history.
        </p>

      </div>

      <div className="admin-toolbar">

        <input
          type="search"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      <div className="admin-table-card">

        <div className="admin-table-heading">

          <h2>Registered Customers</h2>

          <span>
            {filteredCustomers.length} Customers
          </span>

        </div>

        {loading ? (

          <p>Loading customers...</p>

        ) : filteredCustomers.length === 0 ? (

          <p>No customers found.</p>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>

                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Room Bookings</th>
                  <th>Activity Bookings</th>
                  <th>Joined Date</th>

                </tr>

              </thead>

              <tbody>

                {filteredCustomers.map((customer) => (

                  <tr key={customer.user_id}>

                    <td>#{customer.user_id}</td>

                    <td>

                      <div className="admin-customer-name">

                        <div className="admin-customer-avatar">

                          {customer.full_name.charAt(0).toUpperCase()}

                        </div>

                        <strong>
                          {customer.full_name}
                        </strong>

                      </div>

                    </td>

                    <td>{customer.email}</td>

                    <td>{customer.phone || "—"}</td>

                    <td>{customer.room_bookings}</td>

                    <td>{customer.activity_bookings}</td>

                    <td>{customer.created_at}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );
}

export default AdminCustomers;