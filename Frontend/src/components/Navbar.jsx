import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useApp } from "../services/context";
import { roles } from "../services/demo";

export default function Navbar() {
  const { user } = useApp();
  const location = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === location.key;

  return <header className="topbar">
    <div className="container nav-inner">
      <Link className="wordmark" to="/" onClick={() => setOpenAt(null)}>
        <span className="brand-mark" aria-hidden="true">⌂</span>property<span>Connect</span>
      </Link>
      <button className="menu-button secondary" type="button" aria-expanded={open} aria-controls="top-nav"
        onClick={() => setOpenAt(open ? null : location.key)}>Menu</button>
      <nav id="top-nav" aria-label="Main navigation" className={open ? "top-nav open" : "top-nav"}>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/properties">Browse Properties</NavLink>
        <NavLink to="/agents">Agents</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink className="button" to={user ? "/dashboard" : "/login"}>
          {user ? `${roles[user.role].label} Dashboard` : "Login"}
        </NavLink>
      </nav>
    </div>
  </header>;
}
