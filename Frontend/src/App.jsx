import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import AppProvider from "./services/AppProvider";
import { useApp } from "./services/context";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import About from "./Pages/About";
import Agents from "./Pages/Agents";
import Dashboard from "./Pages/Dashboard";
import Favorites from "./Pages/Favorites";
import Home from "./Pages/Home";
import ListProperty from "./Pages/ListProperty";
import Login from "./Pages/Login";
import MyProperties from "./Pages/MyProperties";
import Payments from "./Pages/Payments";
import Profile from "./Pages/Profile";
import Properties from "./Pages/Properties";
import PropertyDetails from "./Pages/PropertyDetails";
import Register from "./Pages/Register";
import Tenants from "./Pages/Tenants";
import Users from "./Pages/Users";

const managers = ["admin", "agent", "owner"];

function RequireUser({ roles }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles && !roles.includes(user.role)) return <section className="panel">
    <h1>Workspace access required</h1><p>This section is unavailable for your role.</p>
    <Link className="button" to="/dashboard">Back to dashboard</Link>
  </section>;
  return <Outlet />;
}

function ManagementLayout() {
  const { user } = useApp();
  return <Sidebar key={`${user.demo ? "demo" : "live"}:${user.username}:${user.role}`} />;
}

function Shell() {
  const { notice, dismiss } = useApp();
  return <>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Navbar />
    {notice && <div className={`toast ${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
      <span>{notice.message}</span><button className="secondary" onClick={dismiss} aria-label="Dismiss notification">×</button>
    </div>}
    <div id="main-content" tabIndex={-1}><Outlet /></div>
    <Footer />
  </>;
}

export default function App() {
  return <BrowserRouter><AppProvider><Routes>
    <Route element={<Shell />}>
      <Route index element={<Home />} />
      <Route path="properties" element={<Properties />} />
      <Route path="properties/:id" element={<PropertyDetails />} />
      <Route path="agents" element={<Agents />} />
      <Route path="about" element={<About />} />
      <Route path="how-it-works" element={<About how />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route element={<RequireUser />}>
        <Route element={<ManagementLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="dashboard/requests" element={<Tenants />} />
          <Route path="dashboard/settings" element={<Profile settings />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="profile" element={<Profile />} />
          <Route element={<RequireUser roles={managers} />}>
            <Route path="my-properties" element={<MyProperties />} />
            <Route path="list-property" element={<ListProperty />} />
            <Route path="properties/:id/edit" element={<ListProperty />} />
            <Route path="dashboard/payments" element={<Payments />} />
            <Route path="dashboard/reports" element={<Dashboard reports />} />
          </Route>
          <Route element={<RequireUser roles={["admin"]} />}>
            <Route path="dashboard/agents" element={<Agents management />} />
            <Route path="dashboard/users" element={<Users />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<main className="container public-section"><h1>Page not found</h1><Link className="button" to="/">Return home</Link></main>} />
    </Route>
  </Routes></AppProvider></BrowserRouter>;
}
