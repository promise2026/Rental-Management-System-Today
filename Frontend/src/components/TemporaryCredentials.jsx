import { useState } from "react";
import { Link } from "react-router-dom";

export default function TemporaryCredentials({ credentials }) {
  const [revealed, setRevealed] = useState(false);
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(credentials.password);
      setMessage("Temporary password copied.");
    } catch {
      setRevealed(true);
      setMessage("Clipboard unavailable. Select and copy the password from the field.");
    }
  }

  return <div className="stack">
    <p>The account can sign in on this browser. Copy the temporary password before closing this window.</p>
    <label>Username<input readOnly value={credentials.username} /></label>
    <label>Temporary password<input readOnly type={revealed ? "text" : "password"} value={credentials.password} /></label>
    <div className="actions">
      <button className="secondary" onClick={() => setRevealed(!revealed)}>{revealed ? "Hide password" : "Reveal password"}</button>
      <button className="secondary" onClick={copy}>Copy password</button>
      <Link to="/login" className="button">Open sign-in</Link>
    </div>
    {message && <p role="status">{message}</p>}
  </div>;
}
