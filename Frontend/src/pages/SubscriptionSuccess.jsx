import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";

function SubscriptionSuccess() {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <BadgeCheck size={56} className="mx-auto text-brand" aria-hidden="true" />
      <h1 className="mt-4 text-3xl">You're on Pro</h1>
      <p className="mt-3 mb-6 text-muted">Create as many events as you like and let AI help with the writing.</p>
      <Link to="/events/new" className="btn btn-primary">Create an event</Link>
    </div>
  );
}

export default SubscriptionSuccess;
