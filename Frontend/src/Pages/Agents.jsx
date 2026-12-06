import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../services/context";
import { id, initialDemo } from "../services/demo";
import TemporaryCredentials from "../components/TemporaryCredentials";
import { Dialog, Heading, Table } from "../components/UI";

function AgentForm({ onClose }) {
  const { user, demo, provisionDemoAccount, workspace, updateWorkspace, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const [credentials, setCredentials] = useState(null);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, value.trim()]));
    body.username = body.username.toLowerCase();
    if (!body.name || !body.location || !body.phone) {
      setError("Enter a broker name, phone and assigned zone.");
      return;
    }
    const agents = user.demo ? demo.agents : workspace.agents;
    if (["admin3", "landlord", "tenant"].includes(body.username) || agents.some((agent) => agent.username === body.username)) {
      setError("This username is already assigned.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const record = { ...body, id: id(), status: user.demo ? "Approved" : "Pending provisioning" };
      if (user.demo) {
        setCredentials(await provisionDemoAccount({ ...body, role: "agent" }));
        notify("Demo broker profile and linked test login provisioned on this browser.");
      } else {
        updateWorkspace((state) => ({ ...state, agents: [...state.agents, record] }));
        notify("Broker draft saved on this browser. Server account provisioning is pending.");
        onClose();
      }
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return <Dialog title={credentials ? "Demo login ready" : "Add New Agent"} onClose={() => !busy && onClose()}>
    {credentials ? <TemporaryCredentials credentials={credentials} /> : <form className="form-grid" onSubmit={submit}>
      <p>{user.demo ? "This provisions an approved broker and linked login for testing on this browser." : "The broker onboarding API is pending. This saves a browser-only draft."}</p>
      <label>Full name<input name="name" maxLength={100} required /></label>
      <label>Username<input name="username" pattern="[A-Za-z0-9_.@+]+" maxLength={150} required /></label>
      <label>Phone<input name="phone" type="tel" maxLength={20} required /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Location / assigned zone<input name="location" maxLength={100} required /></label>
      {error && <p role="alert" className="banner error">{error}</p>}
      <button disabled={busy}>{busy ? "Saving…" : user.demo ? "Provision demo agent" : "Save agent draft"}</button>
    </form>}
  </Dialog>;
}

export default function Agents({ management = false }) {
  const { user, demo, updateDemo, workspace, updateWorkspace, notify } = useApp();
  const [params, setParams] = useSearchParams();
  const open = management && params.get("add") === "1";
  const setOpen = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set("add", "1");
    else next.delete("add");
    setParams(next, { replace: true });
  };
  const [search, setSearch] = useState("");
  const agents = management ? (user.demo ? demo.agents : workspace.agents) :
    (user?.demo ? demo.agents : initialDemo().agents).filter((agent) => agent.status === "Approved");
  const results = agents.filter((agent) => `${agent.name} ${agent.location} ${agent.username}`.toLowerCase().includes(search.trim().toLowerCase()));

  function changeStatus(agent) {
    const next = agent.status === "Approved" || agent.status === "Approved locally" ? "Suspended" : user.demo ? "Approved" : "Approved locally";
    const update = (state) => ({ ...state, agents: state.agents.map((item) => item.id === agent.id ? { ...item, status: next } : item) });
    try {
      if (user.demo) updateDemo(update);
      else updateWorkspace(update);
      notify(`Agent marked ${next.toLowerCase()} on this browser.`);
    } catch (error) {
      notify(error.message, "error");
    }
  }

  const content = <>
    <Heading title={management ? "Manage Agents" : "Find a Property Agent"}
      description={management ? "Broker onboarding, assignments and approval status." : "Explore broker profiles and the areas they serve."}
      actions={management && <><Link className="button secondary" to="/dashboard/users">Create User Account</Link><button onClick={() => setOpen(true)}>Add New Agent</button></>} />
    <p className="banner">{management ? "Agent changes are stored on this browser. Live broker management is pending."
      : "Sample directory. For current agent referrals, contact Kamate Group Ltd at +256 787 360 381."}</p>
    <label className="inline-filter">Search by name or zone<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    {!results.length ? <p className="panel">No matching agents.</p> : management ?
      <section className="panel"><Table headings={["Name", "Username", "Zone", "Contact", "Status", "Action"]}>
        {results.map((agent) => <tr key={agent.id}><td>{agent.name}</td><td>{agent.username}</td><td>{agent.location}</td>
          <td>{agent.phone}<br />{agent.email}</td><td>{agent.status}</td>
          <td><button className="secondary" disabled={user.demo && agent.id === "broker"}
            onClick={() => changeStatus(agent)}>{agent.status.startsWith("Approved") ? "Suspend" : "Approve"}</button></td></tr>)}
      </Table></section> : <div className="property-grid">{results.map((agent) => <article className="panel" key={agent.id}>
        <h2>{agent.name}</h2><p>Property broker · {agent.location}</p>
        <a href={`tel:${user?.demo ? agent.phone.replace(/[^+\d]/g, "") : "+256787360381"}`}>Call {user?.demo ? "broker" : "Kamate Group"}</a>
      </article>)}</div>}
    {open && <AgentForm onClose={() => setOpen(false)} />}
  </>;
  return management ? content : <main className="container public-section">{content}</main>;
}
