import { Link, Navigate, useLocation } from "react-router-dom";
import { TicketCheck } from "lucide-react";

function PaymentSuccess() {
  const { state } = useLocation();
  // Opening this page directly, without a purchase, makes no sense.
  if (!state) return <Navigate to="/my-tickets" replace />;

  const isSingle = state.ticketCount === 1;

  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <TicketCheck size={56} className="mx-auto text-brand" aria-hidden="true" />
      <h1 className="mt-4 text-3xl">You're going!</h1>
      <p className="mt-3 text-muted">
        {isSingle ? "Your ticket" : `Your ${state.ticketCount} tickets`} for <strong className="text-ink">{state.eventTitle}</strong> {isSingle ? "is" : "are"} ready.
        Show the QR code at the entrance.
      </p>
      <Link to="/my-tickets" className="btn btn-primary mt-6">View my tickets</Link>
    </div>
  );
}

export default PaymentSuccess;
