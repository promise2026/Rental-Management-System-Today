import { useState } from "react";
import { useApp } from "../services/context";
import { id, ugandaToday } from "../services/demo";
import useWorkspaceData from "../services/useWorkspaceData";
import { Dialog, Heading, ResourceState } from "../components/UI";
import { PaymentsTable } from "../components/WorkspaceWidgets";

export function PaymentDialog({ properties, onClose }) {
  const { user, updateDemo, updateWorkspace, notify } = useApp();
  const [error, setError] = useState("");
  const defaultDate = ugandaToday().slice(0, 10);

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const property = properties.find((item) => String(item.id) === fields.property);
    if (!property || !fields.tenant.trim() || Number(fields.amount) <= 0) {
      setError("Choose a property and enter a tenant and positive amount.");
      return;
    }
    try {
      const payment = { ...fields, id: id(), property: property.id, propertyName: property.name, tenant: fields.tenant.trim(), amount: Number(fields.amount) };
      const update = (state) => ({ ...state, payments: [payment, ...state.payments] });
      if (user.demo) updateDemo(update);
      else updateWorkspace(update);
      notify("Payment recorded on this browser.");
      onClose();
    } catch (problem) {
      setError(problem.message);
    }
  }

  return <Dialog title="Record Payment" onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <p>This saves a browser record. It does not transfer funds or create a server transaction.</p>
      <label>Property / room<select name="property" required defaultValue=""><option value="">Select property</option>
        {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
      </select></label>
      {!properties.length && <p>Add a property before recording a payment.</p>}
      <label>Tenant name<input name="tenant" required maxLength={100} /></label>
      <div className="field-pair"><label>Date<input name="date" type="date" required defaultValue={defaultDate} max={defaultDate} /></label>
        <label>Amount (UGX)<input name="amount" type="number" min="1" step="1" required /></label></div>
      <label>Transaction reference<input name="reference" maxLength={50} /></label>
      {error && <p className="banner error" role="alert">{error}</p>}
      <button disabled={!properties.length}>Save payment</button>
    </form>
  </Dialog>;
}

function csvCell(value) {
  const text = String(value ?? "");
  const safe = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export default function Payments() {
  const { user, notify } = useApp();
  const { payments, properties, catalog } = useWorkspaceData();
  const [month, setMonth] = useState("");
  const [open, setOpen] = useState(false);
  const filtered = payments.filter((item) => !month || item.date.startsWith(month));
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  function exportPayments() {
    const rows = [["Property", "Tenant", "Date", "Amount (UGX)", "Reference"], ...sorted.map((payment) =>
      [payment.propertyName || properties.find((item) => item.id === payment.property)?.name, payment.tenant, payment.date, payment.amount, payment.reference])];
    const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "propertyConnect-payments.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Payment export downloaded.");
  }

  return <>
    <Heading title={user.role === "agent" ? "Commissions & Payments" : "Payments"} description="Review and export payment records for your properties."
      actions={<><button className="secondary" onClick={exportPayments} disabled={!sorted.length}>Export CSV</button>
        <button onClick={() => setOpen(true)}>Record Payment</button></>} />
    <p className="banner">Records are stored on this browser. {user.role === "agent" ? "Commission calculation and settlement are pending." : "Server payment integration is pending."}</p>
    <label className="inline-filter">Filter by month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
    <section className="panel"><ResourceState resource={catalog}><PaymentsTable payments={sorted} properties={properties} /></ResourceState></section>
    {open && <PaymentDialog properties={properties} onClose={() => setOpen(false)} />}
  </>;
}
