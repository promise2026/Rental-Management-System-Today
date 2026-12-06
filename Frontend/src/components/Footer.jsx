import { Link } from "react-router-dom";

export default function Footer() {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div><Link to="/" className="wordmark">property<span>Connect</span></Link>
        <p>Making it easy for tenants and landlords to connect across Uganda</p></div>
      <div><h2>Quick Links</h2><Link to="/properties">Browse Properties</Link>
        <Link to="/how-it-works">How It Works</Link><Link to="/about">About Us</Link></div>
      <div><h2>For Tenants</h2><Link to="/properties?type=hostel">Find a Hostel</Link>
        <Link to="/properties?type=room">Find a Room</Link><Link to="/properties?type=apartment">Find an Apartment</Link></div>
      <div><h2>Contact Us</h2><address>Entebbe, Uganda<br />
        <a href="tel:+256787360381">+256 787 360 381</a>
        <a href="mailto:nkamate184@gmail.com">nkamate184@gmail.com</a>
      </address></div>
    </div>
    <div className="container copyright">© 2026 propertyConnect | All Rights Reserved | Developed by Kamate Group Ltd</div>
  </footer>;
}
