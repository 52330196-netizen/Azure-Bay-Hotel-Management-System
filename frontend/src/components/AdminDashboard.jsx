import { useState } from "react";

import AdminSidebar from "./AdminSidebar";
import AdminOverview from "./AdminOverview";
import AdminBookings from "./AdminBookings";
import AdminCustomers from "./AdminCustomers";
import AdminRooms from "./AdminRooms";
import AdminActivities from "./AdminActivities";
import AdminPayments from "./AdminPayments";
import AdminMessages from "./AdminMessages";
import AdminReviews from "./AdminReviews";

import "./AdminDashboard.css";

function AdminDashboard() {

  const [activePage, setActivePage] = useState("overview");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }


  function renderPage() {

    switch (activePage) {

      case "overview":
        return (
          <AdminOverview
            setActivePage={setActivePage}
          />
        );

      case "bookings":
        return <AdminBookings />;

      case "rooms":
        return <AdminRooms />;

      case "activities":
        return <AdminActivities />;

      case "customers":
        return <AdminCustomers />;

      case "payments":
        return <AdminPayments />;

      case "messages":
        return <AdminMessages />;

      case "reviews":
        return <AdminReviews />;

      default:
        return (
          <AdminOverview
            setActivePage={setActivePage}
          />
        );
    }
  }


  return (

    <div className="admin-dashboard">

      <AdminSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="admin-main">

        <header className="admin-topbar">

          <div>
            <h3>Resort Management</h3>
            <span>Azure Bay Resort & Spa</span>
          </div>

          <div className="admin-profile">

            <div className="admin-avatar">

              {user?.name?.charAt(0).toUpperCase() || "A"}

            </div>

            <div>
              <strong>{user?.name || "Admin"}</strong>
              <span>Administrator</span>
            </div>

          </div>

        </header>

        <div className="admin-content">

          {renderPage()}

        </div>

      </main>

    </div>
  );
}

export default AdminDashboard;