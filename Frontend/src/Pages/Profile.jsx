import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { allPages } from "../services/api";
import { useApp } from "../services/context";
import { roles } from "../services/demo";
import useResource from "../services/useResource";
import { Heading, ResourceState } from "../components/UI";

function ProfileForm({ profile, reload }) {
  const { user, api, updateDemo, notify } = useApp();
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      if (user.demo) updateDemo((state) => ({
        ...state, profiles: { ...state.profiles, [user.username]: { ...profile, ...body } },
      }));
      else {
        await api("accounts/profile/", { method: "PATCH", body });
        reload();
      }
      notify("Profile updated.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }
  return <form className="panel form-grid" onSubmit={submit}><h2>Contact information</h2>
    <p>{profile.first_name || profile.last_name ? `${profile.first_name || ""} ${profile.last_name || ""} · ` : ""}{user.username}{profile.email ? ` · ${profile.email}` : ""}</p>
    <label>Phone<input name="phone_number" type="tel" maxLength={20} defaultValue={profile.phone_number || ""} /></label>
    <label>Location<input name="location" maxLength={100} defaultValue={profile.location || ""} /></label>
    <button disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
  </form>;
}

function OwnerProfile() {
  const { api, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const load = useCallback((signal) => allPages(api, "property-owners/", { signal }), [api]);
  const resource = useResource(load);

  async function create(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await api("property-owners/", { method: "POST", body });
      resource.reload();
      notify("Ownership record created.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel"><h2>Ownership record</h2><ResourceState resource={resource}>
    {resource.data?.length ? <p>{resource.data[0].owner_name} · {resource.data[0].phone_number}</p> :
      <form className="form-grid" onSubmit={create}><p>Create your ownership record to publish listings from this account.</p>
        <label>Owner name<input name="owner_name" maxLength={100} required /></label>
        <label>Phone<input name="phone_number" type="tel" maxLength={20} required /></label>
        <label>Email<input name="email" type="email" /></label>
        <button disabled={busy}>Create ownership record</button></form>}
  </ResourceState></section>;
}

const permissions = {
  admin: "All management sections, platform inventory, broker onboarding, payments, request review and reports.",
  agent: "Assigned listings, owner selection, client requests and commission activity.",
  owner: "Owned listings, inquiries, requests and rental payment summaries.",
  seeker: "Available rentals, favorites, viewing requests and account settings.",
};

export default function Profile({ settings = false }) {
  const { user, api, demo, updateDemo, workspace, updateWorkspace, notify } = useApp();
  const load = useCallback((signal) => api("accounts/profile/", { signal }), [api]);
  const resource = useResource(user.demo ? null : load);
  const profile = user.demo ? demo.profiles[user.username] || user : resource.data;
  const preferences = user.demo ? demo.preferences[user.username] : workspace.preferences;

  function savePreferences(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const values = { requests: fields.has("requests"), updates: fields.has("updates") };
    try {
      if (user.demo) updateDemo((state) => ({ ...state, preferences: { ...state.preferences, [user.username]: values } }));
      else updateWorkspace((state) => ({ ...state, preferences: values }));
      notify("Notification preferences saved on this browser.");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return <>
    <Heading title={settings ? (user.role === "admin" ? "System Settings" : "Workspace Settings") : "My Profile"}
      description={`${roles[user.role].label} · ${roles[user.role].portal}`}
      actions={<Link className="button secondary" to={settings ? "/profile" : "/dashboard/settings"}>{settings ? "My profile" : "Settings"}</Link>} />
    <div className="stack"><ResourceState resource={resource}>
      {profile && <ProfileForm key={user.username} profile={profile} reload={resource.reload} />}
    </ResourceState>
    {settings && <>
      {user.role === "owner" && !user.demo && <OwnerProfile />}
      {user.role === "admin" && <Link className="button secondary" to="/dashboard/users">Create User Account</Link>}
      <section className="panel"><h2>Role permissions</h2><p>{permissions[user.role]}</p></section>
      <form className="panel form-grid" onSubmit={savePreferences}><h2>Notification preferences</h2>
        <p>Preferences are stored on this browser. Email delivery is pending.</p>
        <label className="check"><input name="requests" type="checkbox" defaultChecked={preferences?.requests ?? true} /> Viewing and inquiry updates</label>
        <label className="check"><input name="updates" type="checkbox" defaultChecked={preferences?.updates ?? false} /> Property and workspace updates</label>
        <button>Save preferences</button>
      </form>
    </>}</div>
  </>;
}
