import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../services/context";
import { demoEnabled, roles } from "../services/demo";

const descriptions = {
  admin: "Create users and manage listings, brokers, payments and reports.",
  agent: "Source rentals, link owners and handle viewing requests.",
  owner: "Manage your properties, tenant requests and rent records.",
  seeker: "Browse rentals, save favorites and request viewings.",
};

export default function DemoAccounts({ home = false, disabled = false }) {
  const { demoLogin, logout, user } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function switchRole(role) {
    setBusy(true);
    setError("");
    try {
      if (user && !user.demo) await logout();
      demoLogin(role);
      navigate("/dashboard", { replace: true });
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  if (!demoEnabled) return null;
  return <section className={home ? "panel home-demo" : "panel"}>
    <h2>{home ? "Demo User Accounts" : "Testing / Demo Accounts"}</h2>
    <p>Choose a role to open a browser-only testing workspace.</p>
    {error && <p className="banner error" role="alert">{error}</p>}
    <div className="demo-grid">{Object.entries(roles).map(([role, info]) =>
      <button key={role} disabled={busy || disabled} className="demo-card secondary" onClick={() => switchRole(role)}>
        <strong>{info.label}{role === "admin" ? " · admin3" : ""}</strong><span>{descriptions[role]}</span>
      </button>,
    )}</div>
  </section>;
}
