import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../services/context";
import DemoAccounts from "../components/DemoAccounts";

export default function Login() {
  const { login, user } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const destination = location.state?.from || "/dashboard";

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login(fields.get("username").trim(), fields.get("password"));
      navigate(destination, { replace: true });
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="container auth-layout">
    <section className="panel"><h1>Sign in</h1>
      {user && <p>Signed in as {user.username}. <Link to="/dashboard">Open dashboard</Link></p>}
      <form className="form-grid" onSubmit={submit}>
        <label>Username<input name="username" autoComplete="username" required /></label>
        <label>Password<input name="password" type={visible ? "text" : "password"} autoComplete="current-password" required /></label>
        <label className="check"><input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} /> Show password</label>
        {error && <p className="banner error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p>Only the Super Admin creates accounts. <Link to="/register">How to request access</Link></p>
    </section>
    <DemoAccounts disabled={busy} />
  </main>;
}
