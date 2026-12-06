import { Link } from "react-router-dom";

export default function Register() {
  return <main className="container narrow"><section className="panel">
    <h1>Request account access</h1>
    <p>Only the Super Admin creates Super User, Agent, Landlord and Tenant accounts. Contact your administrator to request an account and a temporary password.</p>
    <div className="actions"><Link className="button" to="/login">Go to sign-in</Link>
      <a className="button secondary" href="mailto:nkamate184@gmail.com?subject=propertyConnect%20account%20request">Contact Kamate Group</a></div>
  </section></main>;
}
