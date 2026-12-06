import { useState } from "react";
import { Link } from "react-router-dom";
import { money } from "../services/api";
import { useApp } from "../services/context";
import { canManage, requestStatus, roles } from "../services/demo";
import useWorkspaceData from "../services/useWorkspaceData";
import { Heading, ResourceState } from "../components/UI";
import { PaymentsTable, PropertyBreakdown, RevenueTrend } from "../components/WorkspaceWidgets";
import { PaymentDialog } from "./Payments";
import { RequestFeed } from "./Tenants";

const activityCards = {
  admin: [["Active tenants", "187", "+3 this week · sample"], ["Monthly revenue", "UGX 48.7M", "+18% this month · sample"]],
  agent: [["Commission activity", money(280000), "Illustrative monthly commission"]],
  owner: [["Active tenants", "8", "Illustrative tenancy count"]],
  seeker: [],
};

function metric(resource, value) {
  if (resource.loading) return "Loading…";
  if (resource.error) return "Unavailable";
  return value;
}

export default function Dashboard({ reports = false }) {
  const { user, demo } = useApp();
  const data = useWorkspaceData();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [openedAt] = useState(() => Date.now());
  const manager = canManage(user.role);
  const admin = user.role === "admin";
  const occupancy = data.properties.length ? `${Math.round(data.properties.filter((item) => item.status === "occupied").length / data.properties.length * 100)}%` : "—";
  const pending = data.requests.filter((item) => requestStatus(item) === "Pending").length;
  const captured = [data.catalog.data, data.inquiries.data, data.saved.data].filter(Boolean).length;
  const source = user.demo ? "Browser demo" : captured ? "API workspace data" : "Workspace";
  const timestamps = [data.catalog.at, data.inquiries.at, data.saved.at].filter(Boolean);
  const timestamp = user.demo ? demo.updatedAt || openedAt : timestamps.length ? Math.max(...timestamps) : null;
  const updated = timestamp ? new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Kampala" }).format(timestamp)
    : "Awaiting API data";
  const recorded = data.payments.reduce((total, payment) => total + Number(payment.amount), 0);
  const cards = [
    [manager ? "Total properties" : "Available rentals", metric(data.catalog, data.properties.length), user.demo ? "Demo workspace listings" : "Listings visible to this account"],
    ...(!manager ? [["Saved properties", metric(data.saved, data.favorites.length), user.demo ? "Demo shortlist" : "Account shortlist"]] : []),
    ...activityCards[user.role],
    ...(admin ? [["Total agents", user.demo ? data.agents.length : "24", user.demo ? "Demo broker directory" : "+2 new agents · sample"]] : []),
    ...(manager ? [
      ["Occupancy rate", metric(data.catalog, occupancy), "Occupied share of visible listings"],
      ["Payments recorded", money(recorded), "Browser records · all dates"],
    ] : []),
    ["Pending requests", metric(data.inquiries, pending), "Inquiries and viewing requests"],
  ];

  return <>
    <Heading title={reports ? "Reports & Insights" : `Welcome, ${user.first_name || user.username}`}
      description={`${roles[user.role].label} • ${roles[user.role].portal}`}
      actions={<>
        {manager && <Link className="button" to="/list-property">Add Property</Link>}
        {admin && <Link className="button secondary" to="/dashboard/agents?add=1">Add Agent</Link>}
      {admin && <Link className="button secondary" to="/dashboard/users">Create User Account</Link>}
        {manager && <button className="secondary" onClick={() => setPaymentOpen(true)}>Record Payment</button>}
        {manager && !reports ? <Link className="button secondary" to="/dashboard/reports">View Reports</Link> :
          <Link className="button secondary" to="/properties">Browse Rentals</Link>}
      </>} />
    <div className="workspace-meta"><span className="pill">{source}</span><span>Last updated: {updated}</span>
      {!user.demo && <button className="secondary" onClick={() => { data.catalog.reload(); data.inquiries.reload(); if (!manager) data.saved.reload(); }}>Refresh data</button>}</div>
    {data.catalog.error && <ResourceState resource={data.catalog} />}
    {data.saved.error && <ResourceState resource={data.saved} />}
    <div className="kpi-grid">{cards.map(([label, value, detail]) => <article className="panel kpi" key={label}>
      <h2>{label}</h2><strong>{value}</strong><small>{detail}</small>
    </article>)}</div>
    {manager && <div className="dashboard-grid">
      <PropertyBreakdown properties={data.properties} />
      <RevenueTrend payments={data.payments} />
      {admin && reports && <><PropertyBreakdown sample properties={[]} /><RevenueTrend sample payments={[]} /></>}
    </div>}
    {manager && !reports && <section className="panel dashboard-section"><div className="panel-heading"><h2>Recent payments</h2>
      <Link to="/dashboard/payments">View payments →</Link></div>
      <PaymentsTable payments={[...data.payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)} properties={data.properties} />
    </section>}
    <section className="panel dashboard-section"><div className="panel-heading"><h2>Recent activity & requests</h2>
      <Link to="/dashboard/requests">View all requests →</Link></div>
      <ResourceState resource={data.inquiries}><RequestFeed requests={data.requests} properties={data.properties} refresh={data.inquiries.reload} limit={4} /></ResourceState>
    </section>
    {paymentOpen && <PaymentDialog properties={data.properties} onClose={() => setPaymentOpen(false)} />}
  </>;
}
