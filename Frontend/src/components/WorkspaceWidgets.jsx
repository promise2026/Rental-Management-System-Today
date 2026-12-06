import { money } from "../services/api";
import { dateLabel, ugandaToday } from "../services/demo";
import { Table } from "./UI";

const sampleTypes = [
  ["Hostels", 68, 92], ["Single Rooms", 89, 78], ["Self-Contained", 42, 65],
  ["Double Rooms", 31, 81], ["Hotels / Guest Houses", 18, 88],
];
const sampleRevenue = [28.4e6, 31.2e6, 33.8e6, 38.9e6, 41.3e6, 48.7e6];


export function PropertyBreakdown({ properties, sample = false }) {
  const groups = new Map();
  for (const property of properties) {
    const name = property.property_type_details?.name || "Other";
    const group = groups.get(name) || { total: 0, occupied: 0 };
    group.total += 1;
    group.occupied += Number(property.status === "occupied");
    groups.set(name, group);
  }
  const types = sample ? sampleTypes : [...groups.entries()].map(([name, group]) =>
    [name, group.total, Math.round(group.occupied / group.total * 100)]);
  return <section className="panel"><div className="panel-heading"><h2>Properties by type</h2>{sample && <span className="pill">Sample data</span>}</div>
    {types.length ? <div className="breakdown">{types.map(([name, count, occupied]) => <div key={name}>
      <div className="metric-line"><strong>{name}</strong><span>{count} listings · {occupied}% occupied</span></div>
      <progress max="100" value={occupied} aria-label={`${name} occupancy`} />
    </div>)}</div> : <p>No listings to summarize.</p>}
  </section>;
}

export function RevenueTrend({ payments, sample = false }) {
  const now = new Date(ugandaToday());
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 5 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const value = sample ? sampleRevenue[index] : payments.reduce((total, payment) =>
      payment.date.startsWith(key) ? total + Number(payment.amount) : total, 0);
    return { key, label: date.toLocaleString("en-UG", { month: "short" }), value };
  });
  const maximum = Math.max(1, ...months.map((item) => item.value));
  return <section className="panel"><div className="panel-heading"><h2>Revenue trend</h2>
    <span className="pill">{sample ? "Sample data" : "Browser records"}</span></div>
    <p>Last 6 months · UGX</p>
    <div className="chart">{months.map(({ key, label, value }) => <div className="chart-column" key={key}>
      <div tabIndex={0} className="chart-bar-frame" aria-label={`${label}: ${money(value)}`}>
        <div className="chart-bar" style={{ height: `${Math.max(value / maximum * 100, 2)}%` }} />
        <span className="chart-tooltip" aria-hidden="true">{money(value)}</span>
      </div><small>{label}</small>
    </div>)}</div>
  </section>;
}

export function PaymentsTable({ payments, properties }) {
  if (!payments.length) return <p>No payment records to display.</p>;
  return <Table headings={["Property / room", "Tenant", "Date", "Amount"]}>
    {payments.map((payment) => <tr key={payment.id}>
      <td>{payment.propertyName || properties.find((item) => item.id === payment.property)?.name || "Archived listing"}</td>
      <td>{payment.tenant}</td><td>{dateLabel(payment.date)}</td><td>{money(payment.amount)}</td>
    </tr>)}
  </Table>;
}
