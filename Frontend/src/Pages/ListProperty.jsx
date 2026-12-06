import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { allPages, imageUrl } from "../services/api";
import { useApp } from "../services/context";
import { demoOwners, demoTypes, id, managedProperties } from "../services/demo";
import useResource from "../services/useResource";
import { Heading, ResourceState } from "../components/UI";

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

function PropertyForm({ property, types, owners }) {
  const { user, api, updateDemo, notify } = useApp();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(null);
  const [files, setFiles] = useState([]);
  const [existing, setExisting] = useState(property?.images || []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function addFiles(event) {
    const selected = Array.from(event.target.files);
    const allowed = selected.filter((file) => file.type.startsWith("image/") && file.size <= 5 * 1024 * 1024
      && (!user.demo || file.size <= 512 * 1024));
    setFiles((current) => [...current, ...allowed.map((file) => ({ key: id(), file }))]);
    setError(allowed.length === selected.length ? "" : `Choose images under ${user.demo ? "512 KB in demo mode" : "5 MB"}.`);
    event.target.value = "";
  }

  async function storeProperty(body) {
    if (user.demo) {
      const item = {
        ...property, ...body, id: property?.id || id(), images: existing,
        owner: user.role === "owner" ? (user.ownerId ?? 1) : (body.owner ?? property?.owner),
        agent: user.role === "agent" ? user.username : body.agent || property?.agent || "",
      };
      updateDemo((state) => ({
        ...state, properties: property
          ? state.properties.map((entry) => entry.id === property.id ? item : entry)
          : [...state.properties, item],
      }));
      return item.id;
    }
    const path = property ? `properties/${property.id}/` : "properties/";
    const item = await api(path, { method: property ? "PATCH" : "POST", body });
    return item.id;
  }

  async function upload(propertyId, entry) {
    if (user.demo) {
      const image = { id: entry.key, image_url: await readImage(entry.file), caption: entry.file.name };
      updateDemo((state) => ({ ...state,
        properties: state.properties.map((item) => item.id === propertyId ? { ...item, images: [...item.images, image] } : item),
      }));
      return image;
    }
    const body = new FormData();
    body.append("property", propertyId);
    body.append("image", entry.file);
    body.append("caption", entry.file.name.slice(0, 100));
    return api("property-images/", { method: "POST", body });
  }

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    let propertyId = saved;
    try {
      if (!propertyId) {
        const body = { ...fields, name: fields.name.trim(), location: fields.location.trim(),
          price: Number(fields.price), property_type: Number(fields.property_type), contact: fields.contact.trim() };
        if (fields.owner) body.owner = user.demo ? fields.owner : Number(fields.owner);
        else delete body.owner;
        propertyId = await storeProperty(body);
        setSaved(propertyId);
      }
      const failed = [];
      for (const entry of files) {
        try {
          const image = await upload(propertyId, entry);
          setExisting((current) => [...current, image]);
        } catch (problem) {
          failed.push({ ...entry, error: problem.message });
        }
      }
      setFiles(failed);
      if (failed.length) {
        setError(`Property saved. ${failed.length} photo(s) need attention. Retry the remaining files or remove them and finish.`);
        notify("Listing saved with photo uploads pending.", "error");
        return;
      }
      notify(property ? "Property updated." : "Property added.");
      navigate("/my-properties");
    } catch (problem) {
      setError(problem.message);
      notify(problem.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function removeImage(image) {
    setBusy(true);
    try {
      if (user.demo) {
        updateDemo((state) => ({ ...state, properties: state.properties.map((item) => item.id === (saved || property?.id)
          ? { ...item, images: item.images.filter((photo) => photo.id !== image.id) } : item) }));
      } else await api(`property-images/${image.id}/`, { method: "DELETE" });
      setExisting((current) => current.filter((item) => item.id !== image.id));
      notify("Photo removed.");
    } catch (problem) {
      notify(problem.message, "error");
    } finally {
      setBusy(false);
    }
  }

  const showOwner = user.role === "admin" || (user.role === "agent" && !property);
  return <form className="panel form-grid property-form" onSubmit={submit}>
    <fieldset disabled={busy || Boolean(saved)}>
      <legend>Listing details</legend>
      <label>Property name<input name="name" defaultValue={property?.name} maxLength={100} required /></label>
      <div className="field-pair">
        <label>Property type<select name="property_type" defaultValue={property?.property_type || ""} required>
          <option value="">Choose a type</option>{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
        <label>Location<input name="location" defaultValue={property?.location} maxLength={100} required /></label>
      </div>
      {showOwner && (owners.length ? <label>Property owner<select name="owner" defaultValue={property?.owner || ""} required>
        <option value="">Choose an owner</option>{owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.owner_name}</option>)}
      </select></label> : <label>Property owner reference<input name="owner" type="number" min="1" defaultValue={property?.owner} required />
        <small>Enter a confirmed owner ID. The API currently supplies no selectable owners for this account.</small></label>)}
      {user.role === "owner" && !property && !owners.length && <p className="banner">Set up your <Link to="/dashboard/settings">ownership record</Link> before listing.</p>}
      {user.role === "admin" && <label>Agent username<input name="agent" defaultValue={property?.agent || ""} maxLength={100} /></label>}
      <div className="field-pair"><label>Monthly price (UGX)<input name="price" type="number" min="0" step="1" defaultValue={property?.price} required /></label>
        <label>Contact number<input name="contact" type="tel" maxLength={20} defaultValue={property?.contact} required /></label></div>
      <label>Status<select name="status" defaultValue={property?.status || "under_review"}>
        <option value="under_review">Under review</option><option value="available">Available</option><option value="occupied">Occupied</option></select></label>
    </fieldset>
    <label>Listing photos<input type="file" accept="image/*" multiple onChange={addFiles} disabled={busy} /></label>
    {existing.length > 0 && <div className="upload-grid">{existing.map((image) => <figure key={image.id}>
      <img src={imageUrl(image)} alt={image.caption || "Listing photo"} />
      <button className="secondary" type="button" disabled={busy} onClick={() => removeImage(image)}>Remove photo</button>
    </figure>)}</div>}
    {files.length > 0 && <ul>{files.map((entry) => <li key={entry.key}>{entry.file.name}{entry.error && ` — ${entry.error}`}
      <button type="button" className="secondary" disabled={busy} onClick={() => setFiles((current) => current.filter((item) => item.key !== entry.key))}>Remove</button></li>)}</ul>}
    {error && <p className="banner error" role="alert">{error}</p>}
    <div className="actions"><button disabled={busy || (!saved && !types.length)}>
      {busy ? "Saving…" : saved ? (files.length ? "Retry remaining uploads" : "Finish") : "Save property"}</button>
      <Link to="/my-properties">{saved ? "Return to properties" : "Cancel"}</Link></div>
  </form>;
}

export default function ListProperty() {
  const { id: propertyId } = useParams();
  const { user, api, demo } = useApp();
  const load = useCallback(async (signal) => {
    const [types, owners, property] = await Promise.all([
      allPages(api, "property-types/", { signal }),
      allPages(api, "property-owners/", { signal }),
      propertyId ? api(`properties/${propertyId}/`, { signal }) : null,
    ]);
    return { types, owners, property };
  }, [api, propertyId]);
  const resource = useResource(user.demo ? null : load);
  const data = user.demo ? {
    types: demoTypes, owners: [...demoOwners, ...demo.owners], property: managedProperties(demo.properties, user).find((item) => String(item.id) === propertyId),
  } : resource.data;
  return <>
    <Heading title={propertyId ? "Edit Property" : "Add Property"} description="Manage listing details, contact information and photos." />
    <ResourceState resource={resource}>
      {data && (propertyId && !data.property ? <p className="banner error">Property unavailable in this workspace.</p> :
        <PropertyForm key={propertyId || "new"} {...data} />)}
    </ResourceState>
  </>;
}
