import { useNavigate } from "react-router-dom";

function AdminSidebar({ activePage, setActivePage }) {

  const navigate = useNavigate();

  const menuItems = [
    { id: "overview", name: "Overview" },
    { id: "bookings", name: "Bookings" },
    { id: "rooms", name: "Rooms" },
    { id: "activities", name: "Activities" },
    { id: "customers", name: "Customers" },
    { id: "payments", name: "Payments" },
    { id: "messages", name: "Messages" },
    { id: "reviews", name: "Reviews" }
  ];

  function handleLogout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  }

  return (

    <aside className="admin-sidebar">

      <div className="admin-logo">

        <h2>AZURE BAY</h2>

        <span>ADMIN PANEL</span>

      </div>

      <div className="admin-menu">

        {menuItems.map((item) => (

          <button
            key={item.id}
            className={
              activePage === item.id ? "active" : ""
            }
            onClick={() => setActivePage(item.id)}
          >

            {item.name}

          </button>

        ))}

      </div>

      <div className="admin-sidebar-bottom">

        <button
          className="admin-website-btn"
          onClick={() => navigate("/")}
        >
          View Website
        </button>

        <button
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>

    </aside>

  );
}

export default AdminSidebar;