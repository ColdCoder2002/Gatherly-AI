import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-display text-7xl font-extrabold text-brand">404</p>
      <h1 className="mt-2 text-3xl">This page does not exist</h1>
      <p className="mt-3 mb-6 text-muted">The link may be old, or the address may have a typo.</p>
      <Link to="/" className="btn btn-primary">Browse events</Link>
    </div>
  );
}

export default NotFound;
