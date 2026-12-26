import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import RoleRoute from "./RoleRoute.jsx";
import Home from "../pages/Home.jsx";
import Events from "../pages/Events.jsx";
import NotFound from "../pages/NotFound.jsx";

const EventDetail = lazy(() => import("../pages/EventDetail.jsx"));
const Login = lazy(() => import("../pages/Login.jsx"));
const Register = lazy(() => import("../pages/Register.jsx"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("../pages/ResetPassword.jsx"));
const Forbidden = lazy(() => import("../pages/Forbidden.jsx"));
const Profile = lazy(() => import("../pages/Profile.jsx"));
const Dashboard = lazy(() => import("../pages/Dashboard.jsx"));
const Checkout = lazy(() => import("../pages/Checkout.jsx"));
const BookingConfirmation = lazy(() => import("../pages/BookingConfirmation.jsx"));
const MyBookings = lazy(() => import("../pages/MyBookings.jsx"));
const PayBooking = lazy(() => import("../pages/PayBooking.jsx"));

const OrganizerLayout = lazy(() => import("../layouts/OrganizerLayout.jsx"));
const Overview = lazy(() => import("../pages/organizer/Overview.jsx"));
const MyEvents = lazy(() => import("../pages/organizer/MyEvents.jsx"));
const EventForm = lazy(() => import("../pages/organizer/EventForm.jsx"));
const Attendees = lazy(() => import("../pages/organizer/Attendees.jsx"));

const AdminLayout = lazy(() => import("../layouts/AdminLayout.jsx"));
const AdminOverview = lazy(() => import("../pages/admin/Overview.jsx"));
const AdminUsers = lazy(() => import("../pages/admin/Users.jsx"));
const AdminOrganizers = lazy(() => import("../pages/admin/Organizers.jsx"));
const AdminEvents = lazy(() => import("../pages/admin/Events.jsx"));
const AdminBookings = lazy(() => import("../pages/admin/Bookings.jsx"));
const AdminPayments = lazy(() => import("../pages/admin/Payments.jsx"));
const AdminRevenue = lazy(() => import("../pages/admin/Revenue.jsx"));
const AdminCategories = lazy(() => import("../pages/admin/Categories.jsx"));
const AdminLogs = lazy(() => import("../pages/admin/Logs.jsx"));
const AdminReports = lazy(() => import("../pages/admin/Reports.jsx"));
const Saved = lazy(() => import("../pages/Saved.jsx"));
const Inbox = lazy(() => import("../pages/Inbox.jsx"));
const Chat = lazy(() => import("../pages/Chat.jsx"));

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/forbidden" element={<Forbidden />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/booking/:id/confirmation" element={<BookingConfirmation />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/saved" element={<Saved />} />
                    <Route path="/messages" element={<Inbox />} />
          <Route path="/messages/:id" element={<Chat />} />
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