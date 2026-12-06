import { useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { allPages } from "../services/api";
import { useApp } from "../services/context";
import { demoEnabled, enrichProperty } from "../services/demo";
import useResource from "../services/useResource";
import PropertyCard from "../components/PropertyCard";
import { Heading, Pagination, ResourceState } from "../components/UI";

const PAGE_SIZE = 9;

export default function Properties() {
  const { user, api, demo } = useApp();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const location = params.get("location") || "";
  const type = params.get("type") || "";
  const maximum = params.get("max") || "";
  const current = Math.max(Number(params.get("page")) || 1, 1);
  const load = useCallback((signal) => allPages(api, "properties/?status=available", { publicAccess: true, signal }), [api]);
  const liveOnly = params.get("live") === "1";
  const requestedDemo = demoEnabled && !liveOnly && (params.get("demo") === "1" || user?.demo);
  const resource = useResource(requestedDemo ? null : load);
  const showDemo = requestedDemo || (demoEnabled && !liveOnly && !resource.loading && (resource.error || !resource.data?.length));
  const listings = showDemo ? demo.properties.filter((item) => item.status === "available").map((item) => enrichProperty(item, demo.owners)) : resource.data || [];
  const contains = (text, needle) => String(text || "").toLowerCase().includes(needle.trim().toLowerCase());
  const matches = listings.filter((item) =>
    contains(item.location, location) && contains(item.property_type_details?.name, type)
      && (!maximum || Number(item.price) <= Number(maximum))
      && (!query || contains(`${item.name} ${item.location} ${item.property_type_details?.name || ""}`, query)),
  );
  const pageNumber = Math.min(current, Math.max(1, Math.ceil(matches.length / PAGE_SIZE)));
  const start = (pageNumber - 1) * PAGE_SIZE;

  function apply(event) {
    event.preventDefault();
    const next = new URLSearchParams(new FormData(event.currentTarget));
    if (params.has("demo")) next.set("demo", "1");
    if (liveOnly) next.set("live", "1");
    setParams(next);
  }

  function turn(page) {
    const next = new URLSearchParams(params);
    next.set("page", String(page));
    setParams(next);
  }

  return <main className="container public-section">
    <Heading title="Browse Properties" description="Explore available rentals by location, type and monthly budget."
      actions={user && <Link className="button secondary" to="/favorites">Saved properties</Link>} />
    {showDemo && <p className="banner">Showing sample rental listings. <Link to="/properties?live=1">Browse live listings</Link></p>}
    <form className="panel search-form browse-filter" onSubmit={apply} key={JSON.stringify([query, location, type, maximum])}>
      <label>Search<input name="q" defaultValue={query} placeholder="Listing name or area" /></label>
      <label>Location<input name="location" defaultValue={location} /></label>
      <label>Property type<input name="type" defaultValue={type} placeholder="Hostel, room, apartment…" /></label>
      <label>Max rent (UGX)<input name="max" type="number" min="0" defaultValue={maximum} /></label>
      <button>Apply filters</button><Link to={liveOnly ? "/properties?live=1" : requestedDemo ? "/properties?demo=1" : "/properties"}>Clear filters</Link>
    </form>
    <ResourceState resource={showDemo ? {} : resource}>
      <p role="status">{matches.length} {matches.length === 1 ? "property" : "properties"} found</p>
      <div className="property-grid">{matches.slice(start, start + PAGE_SIZE).map((property) =>
        <PropertyCard key={property.id} property={property} source={showDemo ? "demo" : "live"} actions={<Link to={`/properties/${property.id}?${showDemo ? "demo" : "live"}=1`}>View property →</Link>} />)}</div>
      {!matches.length && <p className="panel">No rentals match those filters.</p>}
      <Pagination page={{ previous: pageNumber > 1 ? pageNumber - 1 : null, next: start + PAGE_SIZE < matches.length ? pageNumber + 1 : null, count: matches.length }} onChange={turn} />
    </ResourceState>
  </main>;
}
