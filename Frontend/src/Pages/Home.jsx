import { useCallback } from "react";
import DemoAccounts from "../components/DemoAccounts";
import PropertyCard from "../components/PropertyCard";
import { pageOf } from "../services/api";
import { useApp } from "../services/context";
import { demoEnabled, enrichProperty } from "../services/demo";
import useResource from "../services/useResource";
import { useNavigate, Link } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const { api, demo } = useApp();
  const load = useCallback(async (signal) => pageOf(await api("properties/?status=available", { signal, publicAccess: true })), [api]);
  const live = useResource(load);
  const samples = demo.properties.filter((property) => property.status === "available").map((property) => enrichProperty(property, demo.owners));
  const liveProperties = live.data?.results || [];
  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams(new FormData(event.currentTarget));
    navigate(`/properties?${params}`);
  }
  return <main>
    <section className="hero"><div className="container hero-content">
      <div className="hero-copy"><p className="location-label">Entebbe, Uganda</p>
        <h1>Find your next place to live.</h1>
        <p>Browse rooms, apartments and hostels across Uganda, then connect with the people who manage them.</p>
        <Link className="button secondary" to="/how-it-works">How it works ↗</Link>
      </div>
      <DemoAccounts home />
    </div></section>
    <section className="container search-wrap">
      <form className="search-form panel" onSubmit={search}>
        <label>Location<input name="location" placeholder="Entebbe, Kisaasi…" /></label>
        <label>Property type<select name="type"><option value="">All types</option><option value="hostel">Hostel</option><option value="room">Room</option><option value="apartment">Apartment</option><option value="self-contained">Self-contained</option><option value="guest">Guest house</option></select></label>
        <label>Maximum monthly rent<input name="max" type="number" min="0" placeholder="UGX" /></label>
        <button>Search rentals</button>
      </form>
    </section>
    {liveProperties.length > 0 && <section className="container home-listings">
      <div className="panel-heading"><h2>Live rental listings</h2><Link to="/properties?live=1">Browse live listings →</Link></div>
      <div className="property-grid">{liveProperties.slice(0, 3).map((property) => <PropertyCard key={property.id} property={property} source="live" />)}</div>
    </section>}
    {demoEnabled && <section className="container home-listings">
      <div className="panel-heading"><h2>Demo rentals across Uganda</h2><Link to="/properties?demo=1">Browse demo rentals →</Link></div>
      <p>Sample listings with illustrative photos and monthly prices in UGX.</p>
      <div className="property-grid">{samples.slice(0, 8).map((property) => <PropertyCard key={property.id} property={property} source="demo" />)}</div>
    </section>}
    {!demoEnabled && !liveProperties.length && <section className="container home-listings">
      <p role="status">{live.loading ? "Loading rentals…" : live.error ? "Live rentals are currently unavailable." : "No live rentals are available yet."}</p>
    </section>}
    <section className="container public-section"><h2>Browse by property type</h2>
      <div className="category-grid">
        {["Hostel", "Room", "Apartment", "Guest house"].map((type) => <Link className="panel category" key={type} to={`/properties?type=${encodeURIComponent(type.toLowerCase())}`}>{type}<span aria-hidden="true">↗</span></Link>)}
      </div>
    </section>
  </main>;
}
