import { Link } from "react-router-dom";

export default function About({ how = false }) {
  return <main className="container reading">
    <h1>{how ? "How propertyConnect works" : "About propertyConnect"}</h1>
    {how ? <ol className="panel steps">
      <li><h2>Find a rental</h2><p>Browse available listings by location, property type and monthly budget.</p></li>
      <li><h2>Save your shortlist</h2><p>Sign in to save favorites and keep them with your account.</p></li>
      <li><h2>Arrange a viewing</h2><p>Open a listing, contact the owner or send a viewing request. Track inquiries in your dashboard.</p></li>
    </ol> : <><p>propertyConnect is a rental marketplace by Kamate Group Ltd in Entebbe, Uganda. It helps renters discover available homes and gives landlords and brokers a workspace for managing listings and inquiries.</p>
    <p>Contact us at <a href="mailto:nkamate184@gmail.com">nkamate184@gmail.com</a> or <a href="tel:+256787360381">+256 787 360 381</a>.</p></>}
    <div className="actions"><Link className="button" to="/properties">Browse properties</Link>
      {!how && <Link className="button secondary" to="/how-it-works">How it works</Link>}</div>
  </main>;
}
