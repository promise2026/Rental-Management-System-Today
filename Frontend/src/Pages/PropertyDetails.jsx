import { useCallback, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { imageUrl, money } from "../services/api";
import { useApp } from "../services/context";
import { canManage, demoEnabled, enrichProperty, id, managedProperties } from "../services/demo";
import useFavorites from "../services/useFavorites";
import useResource from "../services/useResource";
import { Heading, ResourceState } from "../components/UI";

function InquiryForm({ property }) {
  const { user, api, updateDemo, notify } = useApp();
  const [type, setType] = useState("Inquiry");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const text = fields.get("message").trim();
    if (!text) { setError("Enter a message."); return; }
    const preferred = fields.get("preferred");
    const message = preferred ? `Viewing request for ${preferred.replace("T", " ")} (Uganda time). ${text}` : text;
    setBusy(true);
    setError("");
    setSent(false);
    try {
      if (user.demo) updateDemo((state) => ({ ...state, requests: [{
        id: id(), property: property.id, username: user.username, date: new Date().toISOString(),
        type, message, status: "Pending",
      }, ...state.requests] }));
      else await api("inquiries/", { method: "POST", body: { property: property.id, message } });
      form.reset();
      setSent(true);
      notify(type === "Booking" ? "Viewing request sent." : "Inquiry sent.");
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return <form className="form-grid" onSubmit={submit}>
    <label>Request type<select value={type} onChange={(event) => setType(event.target.value)}>
      <option value="Inquiry">Property inquiry</option><option value="Booking">Book a viewing</option>
    </select></label>
    {type === "Booking" && <label>Preferred viewing time (Uganda)<input name="preferred" type="datetime-local" required /></label>}
    <label>Message<textarea name="message" required maxLength={900} rows={4} /></label>
    {error && <p className="banner error" role="alert">{error}</p>}
    {sent && <p role="status">Request sent. <Link to="/dashboard/requests">View activity</Link></p>}
    <button disabled={busy}>{busy ? "Sending…" : type === "Booking" ? "Request viewing" : "Send inquiry"}</button>
  </form>;
}

function Details({ property, sample }) {
  const { user } = useApp();
  const location = useLocation();
  const [selected, setSelected] = useState(0);
  const [saving, setSaving] = useState(false);
  const canInteract = Boolean(user) && Boolean(user.demo) === sample;
  const favorites = useFavorites(canInteract);
  const saved = favorites.favorites.some((item) => String(item.property) === String(property.id));
  const images = property.images || [];
  const owner = property.owner_details;
  const phone = property.contact || owner?.phone_number;
  const loginLink = <Link className="button secondary" to="/login" state={{ from: location.pathname + location.search }}>{sample ? "Choose a demo account" : "Sign in"}</Link>;

  async function toggle() {
    setSaving(true);
    try { await favorites.toggle(property, saved); } finally { setSaving(false); }
  }

  return <>
    <Link to={sample ? "/properties?demo=1" : "/properties?live=1"}>← Browse properties</Link>
    {sample && <p className="banner">Sample listing. Photos and rental details are illustrative.</p>}
    <Heading title={property.name} description={`${property.location} · ${property.property_type_details?.name || "Rental"}`}
      actions={canInteract ? <button className="secondary" disabled={favorites.loading || favorites.error || saving} onClick={toggle}>{saved ? "Remove favorite" : "Save property"}</button> : loginLink} />
    {favorites.error && <ResourceState resource={favorites} />}
    <div className="detail-grid">
      <section className="panel">
        {images.length ? <>
          <img className="gallery-main" src={imageUrl(images[selected] || images[0])} alt={images[selected]?.caption || property.name} />
          <div className="gallery-thumbnails">{images.map((image, index) => <button className="secondary" key={image.id}
            aria-label={`View photo ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
            <img src={imageUrl(image)} alt="" /></button>)}</div>
        </> : <p className="banner">Photos have not been added for this property.</p>}
        <h2>About this property</h2>
        <span className="pill">{property.status.replace("_", " ")}</span>
        <p><strong>{money(property.price)}</strong> per month</p>
        <h3>Amenities</h3>
        {property.amenities?.length ? <ul>{[].concat(property.amenities).map((item) => <li key={item}>{item}</li>)}</ul> : <p>Amenities have not been provided.</p>}
      </section>
      <div className="stack"><section className="panel"><h2>Owner contact</h2>
        {owner?.owner_name && <p>{owner.owner_name}</p>}
        {phone && <p>{sample ? phone : <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>}</p>}
        {owner?.email && <p>{sample ? owner.email : <a href={`mailto:${owner.email}`}>{owner.email}</a>}</p>}
        {!phone && !owner?.email && <p>Contact details are unavailable.</p>}
      </section>
      <section className="panel"><h2>Inquiries and viewings</h2>
        {property.status !== "available" ? <p>This listing is currently unavailable for new requests.</p> : canInteract ? <InquiryForm property={property} /> : <><p>Sign in to send an inquiry or request a viewing.</p>{loginLink}</>}
      </section></div>
    </div>
  </>;
}

export default function PropertyDetails() {
  const { id: propertyId } = useParams();
  const [params] = useSearchParams();
  const { user, api, demo } = useApp();
  const sample = demoEnabled && params.get("live") !== "1" && (params.get("demo") === "1" || Boolean(user?.demo));
  const load = useCallback(async (signal) => {
    const path = `properties/${propertyId}/`;
    try {
      return await api(path, { signal });
    } catch (error) {
      if (error.status === 404 && user && canManage(user.role)) return api(path, { signal, publicAccess: true });
      throw error;
    }
  }, [api, propertyId, user]);
  const resource = useResource(sample ? null : load);
  const property = sample ? demo.properties.find((item) => String(item.id) === propertyId
    && (item.status === "available" || (user?.demo && managedProperties(demo.properties, user).includes(item)))) : resource.data;

  return <main className="container public-section"><ResourceState resource={resource}>
    {property ? <Details key={`${sample}:${propertyId}`} property={sample ? enrichProperty(property, demo.owners) : property} sample={sample} /> : <p className="panel">Property unavailable.</p>}
  </ResourceState></main>;
}
