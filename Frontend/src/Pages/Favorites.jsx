import { useState } from "react";
import { Link } from "react-router-dom";
import { money } from "../services/api";
import useFavorites from "../services/useFavorites";
import { Heading, ResourceState, Table } from "../components/UI";

export default function Favorites() {
  const resource = useFavorites();
  const [busy, setBusy] = useState(null);
  async function remove(favorite) {
    setBusy(favorite.id);
    try { await resource.toggle({ id: favorite.property }, true); } finally { setBusy(null); }
  }

  return <>
    <Heading title="Saved Properties" actions={<Link className="button secondary" to="/properties">Browse rentals</Link>} />
    <ResourceState resource={resource}>
      {!resource.favorites.length ? <p className="panel">Your saved listings will appear here.</p> :
        <section className="panel"><Table headings={["Property", "Location", "Monthly rent", "Status", "Action"]}>
          {resource.favorites.map((favorite) => <tr key={favorite.id}>
            <td><Link to={`/properties/${favorite.property}`}>{favorite.property_name}</Link></td>
            <td>{favorite.property_location}</td><td>{money(favorite.property_price)}</td>
            <td>{favorite.property_status?.replace("_", " ")}</td>
            <td><button className="secondary" disabled={busy !== null} onClick={() => remove(favorite)}>{busy === favorite.id ? "Removing…" : "Remove"}</button></td>
          </tr>)}
        </Table></section>}
    </ResourceState>
  </>;
}
