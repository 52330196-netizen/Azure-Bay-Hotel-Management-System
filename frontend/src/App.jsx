import { Routes, Route, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Rooms from "./components/Rooms";
import RoomDetails from "./components/RoomDetails";
import Booking from "./components/Booking";
import Login from "./components/Login";
import Register from "./components/Register";
import MyBookings from "./components/MyBookings";
import ProtectedRoute from "./components/protectedRoute";
import Activities from "./components/Activities";
import ActivityBooking from "./components/ActivityBooking";
import Dining from "./components/Dining";
import Contact from "./components/Contact";
import AdminDashboard from "./components/AdminDashboard";

function App() {
 const location = useLocation();

const hideFooter =
  location.pathname.startsWith("/admin") ||
  location.pathname === "/login" ||
  location.pathname === "/register";

  return (
    <>
    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/rooms" element={<Rooms />} />

      <Route path="/rooms/:id" element={<RoomDetails />} />

      <Route path="/booking/:id" element={<Booking />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/activities" element={<Activities />} />

      <Route
        path="/activity-booking/:id"
        element={<ActivityBooking />}
      />

      <Route path="/dining" element={<Dining />} />

      <Route path="/contact" element={<Contact />} />

      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute role="customer">
            <MyBookings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

    </Routes>
    {!hideFooter && <Footer />}
    </>
  );
}

export default App;