import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl">Only organizers can open this page</h1>
      <p className="mt-3 mb-6 text-muted">You are signed in as an attendee. Create an organizer account to host events.</p>
      <Link to="/" className="btn btn-primary">Browse events</Link>
    </div>
  );
}

export default Unauthorized;
