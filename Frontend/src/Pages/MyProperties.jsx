import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { pageOf } from "../services/api";
import { useApp } from "../services/context";
import { enrichProperty, managedProperties } from "../services/demo";
import useResource from "../services/useResource";
import PropertyCard from "../components/PropertyCard";
import { Dialog, Heading, Pagination, ResourceState } from "../components/UI";

export default function MyProperties() {
  const { user, api, demo, updateDemo, notify } = useApp();
  const [path, setPath] = useState("properties/");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async (signal) => pageOf(await api(path, { signal })), [api, path]);
  const resource = useResource(user.demo ? null : load);
  const page = user.demo ? pageOf(managedProperties(demo.properties, user).map((property) => enrichProperty(property, demo.owners))) : resource.data;

  async function remove() {
    setBusy(true);
    try {
      if (user.demo) {
        updateDemo((state) => ({
          ...state,
          properties: state.properties.filter((item) => item.id !== target.id),
          requests: state.requests.filter((item) => item.property !== target.id),
          favorites: Object.fromEntries(Object.entries(state.favorites).map(([key, values]) =>
            [key, values.filter((favorite) => favorite.property !== target.id)])),
        }));
      } else {
        await api(`properties/${target.id}/`, { method: "DELETE" });
        if (page.results.length === 1 && page.previous) setPath(page.previous);
        else resource.reload();
      }
      notify("Property deleted.");
      setTarget(null);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Heading title="Manage Properties" description="View, update and organize the properties in your workspace."
      actions={<Link className="button" to="/list-property">Add Property</Link>} />
    <ResourceState resource={resource}>
      {page && <><p>{page.count} properties</p>
        <div className="property-grid">{page.results.map((property) => <PropertyCard key={property.id} property={property}
          actions={<><Link className="button secondary" to={`/properties/${property.id}/edit`}>Edit</Link>
            <button className="danger" onClick={() => setTarget(property)}>Delete</button></>} />)}</div>
        {!page.results.length && <p className="panel">No properties in this workspace yet.</p>}
        <Pagination page={page} onChange={setPath} /></>}
    </ResourceState>
    {target && <Dialog title="Delete property?" onClose={() => !busy && setTarget(null)}>
      <p>Delete {target.name} and its related listing records?</p>
      <div className="actions"><button className="danger" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete property"}</button>
        <button className="secondary" disabled={busy} onClick={() => setTarget(null)}>Cancel</button></div>
    </Dialog>}
  </>;
}
