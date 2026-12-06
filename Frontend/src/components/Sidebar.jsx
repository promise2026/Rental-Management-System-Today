import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useApp } from "../services/context";
import { canManage, roles } from "../services/demo";

export default function Sidebar() {
  const { user, logout } = useApp();
  const [signingOut, setSigningOut] = useState(false);
  const manager = canManage(user.role);
  const links = [
    ["/dashboard", "Dashboard"],
    manager ? ["/my-properties", "Properties"] : ["/properties", "Browse Rentals"],
    user.role === "admin" && ["/dashboard/agents", "Agents"],
    user.role === "admin" && ["/dashboard/users", "User Accounts"],
    manager && ["/dashboard/payments", user.role === "agent" ? "Commissions & Payments" : "Payments"],
    manager && ["/dashboard/reports", "Reports & Insights"],
    ["/dashboard/requests", user.role === "seeker" ? "My Inquiries & Bookings" : "Requests & Bookings"],
    ["/favorites", "Saved Properties"],
    ["/dashboard/settings", user.role === "admin" ? "System Settings" : "Settings"],
  ].filter(Boolean);

  async function signOut() {
    setSigningOut(true);
    await logout();
  }

  return <div className="workspace">
    <aside className="sidebar">
      <div className="sidebar-identity"><strong>Management Panel</strong><small>{roles[user.role].portal}</small></div>
      <nav aria-label="Management Panel">
        {links.map(([to, label]) => <NavLink end={to === "/dashboard"} key={to} to={to}>{label}</NavLink>)}
      </nav>
      <button type="button" onClick={signOut} disabled={signingOut} className="secondary">{signingOut ? "Signing out…" : "Sign out"}</button>
    </aside>
    <main className="workspace-main">
      {user.demo && <div className="banner">Temporary testing workspace. Changes here are saved in this browser. <Link to="/login">Switch testing role</Link></div>}
      <Outlet />
    </main>
  </div>;
}
