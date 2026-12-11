import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import RoleRoute from "./RoleRoute.jsx";
import Home from "../pages/Home.jsx";
import Events from "../pages/Events.jsx";
import EventDetail from "../pages/EventDetail.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import ForgotPassword from "../pages/ForgotPassword.jsx";
import ResetPassword from "../pages/ResetPassword.jsx";
import Profile from "../pages/Profile.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Checkout from "../pages/Checkout.jsx";
import BookingConfirmation from "../pages/BookingConfirmation.jsx";
import MyBookings from "../pages/MyBookings.jsx";
import PayBooking from "../pages/PayBooking.jsx";
import OrganizerLayout from "../layouts/OrganizerLayout.jsx";
import Overview from "../pages/organizer/Overview.jsx";
import MyEvents from "../pages/organizer/MyEvents.jsx";
import EventForm from "../pages/organizer/EventForm.jsx";
import Attendees from "../pages/organizer/Attendees.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import AdminOverview from "../pages/admin/Overview.jsx";
import AdminUsers from "../pages/admin/Users.jsx";
import AdminOrganizers from "../pages/admin/Organizers.jsx";
import Forbidden from "../pages/Forbidden.jsx";
import NotFound from "../pages/NotFound.jsx";
import AdminEvents from "../pages/admin/Events.jsx";
import AdminBookings from "../pages/admin/Bookings.jsx";
import AdminPayments from "../pages/admin/Payments.jsx";
import AdminRevenue from "../pages/admin/Revenue.jsx";
import AdminCategories from "../pages/admin/Categories.jsx";
import AdminLogs from "../pages/admin/Logs.jsx";
import AdminReports from "../pages/admin/Reports.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Sab ke liye */}
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/forbidden" element={<Forbidden />} />

        {/* Sirf logged-in users */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/booking/:id/confirmation" element={<BookingConfirmation />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/booking/:id/pay" element={<PayBooking />} />

          <Route element={<RoleRoute roles={["organizer", "admin"]} />}>
            <Route path="/organizer" element={<OrganizerLayout />}>
              <Route index element={<Overview />} />
              <Route path="events" element={<MyEvents />} />
              <Route path="events/new" element={<EventForm />} />
              <Route path="events/:id/edit" element={<EventForm />} />
              <Route path="events/:id/attendees" element={<Attendees />} />
            </Route>
          </Route>

          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="organizers" element={<AdminOrganizers />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="revenue" element={<AdminRevenue />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="logs" element={<AdminLogs />} />
              <Route path="reports" element={<AdminReports />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}