import { Link } from "react-router-dom";
import { listingFallback } from "../services/listingPhotos";
import { imageUrl, money } from "../services/api";

export default function PropertyCard({ property, actions, source }) {
  const url = imageUrl(property.images?.[0]) || listingFallback;
  const path = `/properties/${property.id}${source ? `?${source}=1` : ""}`;
  return <article className="property-card panel">
    <Link to={path} tabIndex={-1} aria-hidden="true"><img src={url} alt="" loading="lazy" onError={(event) => { if (event.currentTarget.getAttribute("src") !== listingFallback) event.currentTarget.src = listingFallback; }} /></Link>
    <div className="property-body">
      <div className="property-meta"><span>{property.property_type_details?.name || "Rental"}</span><span className="pill">{property.status?.replace("_", " ")}</span></div>
      <h2><Link to={path}>{property.name}</Link></h2>
      <p>{property.location}</p>
      <strong>{money(property.price)} <small>/ month</small></strong>
      {actions && <div className="actions">{actions}</div>}
    </div>
  </article>;
}
