import { useState } from "react";
import { useApp } from "../services/context";
import { demoEnabled, roles } from "../services/demo";
import { Dialog, Heading, Table } from "../components/UI";
import TemporaryCredentials from "../components/TemporaryCredentials";

function AccountForm({ onClose }) {
  const { provisionDemoAccount, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [credentials, setCredentials] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      setCredentials(await provisionDemoAccount(fields));
      notify("Demo account created. The temporary password is ready.");
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return <Dialog title={credentials ? "Demo login ready" : "Create User Account"} onClose={() => !busy && onClose()}>
    {credentials ? <TemporaryCredentials credentials={credentials} /> : <form className="form-grid" onSubmit={submit}>
      <p>A temporary password will be generated for this browser-only demo account.</p>
      <label>Full name<input name="name" maxLength={100} required /></label>
      <label>Username<input name="username" pattern="[A-Za-z0-9_.@+]+" maxLength={150} required /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Role<select name="role" defaultValue="seeker">
        {Object.entries(roles).map(([key, role]) => <option key={key} value={key}>{role.label}</option>)}
      </select></label>
      <label>Phone<input name="phone" type="tel" maxLength={20} /></label>
      <label>Location / assigned zone<input name="location" maxLength={100} /></label>
      {error && <p className="banner error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Creating…" : "Generate temporary password"}</button>
    </form>}
  </Dialog>;
}

export default function Users() {
  const { demo } = useApp();
  const [open, setOpen] = useState(false);
  return <>
    <Heading title="User Accounts" description="Create sign-ins and assign workspace roles."
      actions={demoEnabled && <button onClick={() => setOpen(true)}>Create User Account</button>} />
    <p className="banner">{demoEnabled ? "Accounts are stored on this browser for testing. Django account provisioning is pending." :
      "Django account provisioning must be enabled on the server."}</p>
    {demoEnabled && <section className="panel">
      {demo.accounts.length ? <Table headings={["Name", "Username", "Role", "Email"]}>
        {demo.accounts.map((account) => <tr key={account.id}><td>{account.name}</td><td>{account.username}</td>
          <td>{roles[account.role].label}</td><td>{account.email}</td></tr>)}
      </Table> : <p>No accounts have been created on this browser yet.</p>}
    </section>}
    {open && <AccountForm onClose={() => setOpen(false)} />}
  </>;
}
