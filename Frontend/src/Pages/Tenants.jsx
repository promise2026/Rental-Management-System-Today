import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../services/context";
import { canManage, dateLabel, requestStatus } from "../services/demo";
import useWorkspaceData from "../services/useWorkspaceData";
import { Dialog, Heading, ResourceState, Table } from "../components/UI";


export function RequestFeed({ requests, properties, refresh, limit }) {
  const { user, api, updateDemo, notify } = useApp();
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(null);
  const manager = canManage(user.role);

  async function changeStatus(request, action) {
    setBusy(request.id);
    try {
      if (user.demo) {
        const status = action === "approve" ? "Approved" : "Resolved";
        updateDemo((state) => ({ ...state, requests: state.requests.map((item) => item.id === request.id ? { ...item, status } : item) }));
        notify(`Request marked ${status.toLowerCase()}.`);
      } else {
        const status = action === "respond" ? "responded" : "closed";
        await api(`inquiries/${request.id}/`, { method: "PATCH", body: { status } });
        refresh();
        notify(action === "respond" ? "Inquiry marked in progress." : "Inquiry resolved.");
      }
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(null);
    }
  }

  function propertyName(request) {
    return request.property_name || properties.find((property) => property.id === request.property)?.name || "Property";
  }

  if (!requests.length) return <p>No inquiries or requests to display.</p>;
  return <>
    <Table headings={["Date", "Type", "Property / tenant", "Details", "Status", "Action"]}>
      {requests.slice(0, limit).map((request) => {
        const type = request.type || (request.message.startsWith("Viewing request for ") ? "Booking" : "Inquiry");
        const status = requestStatus(request);
        return <tr key={request.id}><td>{dateLabel(request.date || request.created_at)}</td><td>{type}</td>
          <td>{propertyName(request)}<br /><small>{request.username}</small></td>
          <td className="truncated">{request.message}</td><td><span className="pill">{status}</span></td>
          <td><div className="actions"><button className="secondary" onClick={() => setTarget(request)}>View Details</button>
            {manager && status === "Pending" && <button disabled={busy !== null} onClick={() => changeStatus(request, user.demo ? "approve" : "respond")}>
              {user.demo ? "Approve" : "Mark In Progress"}</button>}
            {manager && status !== "Resolved" && <button className="secondary" disabled={busy !== null} onClick={() => changeStatus(request, "resolve")}>Mark Resolved</button>}
          </div></td></tr>;
      })}
    </Table>
    {target && <Dialog title="Request details" onClose={() => setTarget(null)}>
      <p><strong>{propertyName(target)}</strong> · {target.username}</p>
      <p>{target.message}</p><p>Status: {requestStatus(requests.find((item) => item.id === target.id) || target)}</p>
      <Link to={`/properties/${target.property}`}>Open property</Link>
    </Dialog>}
  </>;
}

export default function Tenants() {
  const { user } = useApp();
  const { requests, properties, inquiries } = useWorkspaceData();
  const [status, setStatus] = useState("");
  return <>
    <Heading title={user.role === "seeker" ? "My Inquiries & Bookings" : "Requests & Bookings"}
      description="Review messages and follow viewing requests."
      actions={<Link className="button secondary" to="/properties">Browse rentals</Link>} />
    {!user.demo && <p className="banner">Viewing requests are saved as inquiries. Booking confirmations and maintenance tracking are pending.</p>}
    <label className="inline-filter">Filter by status<select value={status} onChange={(event) => setStatus(event.target.value)}>
      <option value="">All statuses</option>{["Pending", "In Progress", "Approved", "Resolved"].map((value) => <option key={value}>{value}</option>)}
    </select></label>
    <section className="panel"><ResourceState resource={inquiries}>
      <RequestFeed requests={requests.filter((item) => !status || requestStatus(item) === status)} properties={properties} refresh={inquiries.reload} />
    </ResourceState></section>
  </>;
}
