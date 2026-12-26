import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import PaymentButton from "../components/PaymentButton";
import { useEvent } from "../hooks/useEvents";
import { useTicketTypes } from "../hooks/useTickets";
import { formatDateTime, formatPrice } from "../utils/format";

const MAX_PER_ORDER = 10;

function Checkout() {
  const { id, ticketTypeId } = useParams();
  const navigate = useNavigate();
  const { data: event, isPending: isEventPending } = useEvent(id);
  const { data: ticketTypes, isPending: areTypesPending } = useTicketTypes(id);
  const [quantity, setQuantity] = useState(1);
  const [isBusy, setIsBusy] = useState(false);

  if (isEventPending || areTypesPending) return <p className="text-muted">Loading checkout...</p>;

  const ticketType = ticketTypes?.find((type) => type._id === ticketTypeId);
  if (!event || !ticketType) {
    return (
      <div className="card p-8 text-center">
        <p className="mb-4">This ticket is no longer available.</p>
        <Link to="/" className="btn btn-primary">Browse events</Link>
      </div>
    );
  }

  const max = Math.max(1, Math.min(MAX_PER_ORDER, ticketType.available));
  const total = ticketType.price * quantity;

  return (
    <div className="mx-auto max-w-lg">
      <Link to={`/events/${id}`} className="mb-4 inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden="true" /> Back to event
      </Link>
      <h1 className="mb-6 text-3xl">Checkout</h1>

      <div className="card overflow-hidden">
        <div className="p-5">
          <h2 className="text-xl break-words">{event.title}</h2>
          <p className="mt-1 text-muted">{formatDateTime(event.date)}</p>
          <p className="text-muted">{event.venue.name}, {event.venue.city}</p>
        </div>
        <div className="perforation" />
        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-semibold break-words">{ticketType.name}</p>
              <p className="text-sm text-muted">{formatPrice(ticketType.price)} each</p>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="Quantity">
              <button className="btn btn-quiet px-3" aria-label="One less" disabled={isBusy || quantity <= 1} onClick={() => setQuantity(quantity - 1)}><Minus size={18} /></button>
              <output className="w-10 text-center text-lg font-bold tabular-nums">{quantity}</output>
              <button className="btn btn-quiet px-3" aria-label="One more" disabled={isBusy || quantity >= max} onClick={() => setQuantity(quantity + 1)}><Plus size={18} /></button>
            </div>
          </div>
          <p className="flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl font-extrabold tabular-nums">{formatPrice(total)}</span>
          </p>
          <PaymentButton
            ticketType={ticketType}
            quantity={quantity}
            eventTitle={event.title}
            label={total === 0 ? "Book for free" : `Pay ${formatPrice(total)}`}
            onBusyChange={setIsBusy}
            onSuccess={(result) => navigate("/payment-success", { replace: true, state: { ticketCount: result.ticketCount, eventTitle: event.title } })}
          />
          {total > 0 && <p className="text-center text-sm text-muted">Your seats are held for 15 minutes while you pay.</p>}
        </div>
      </div>
    </div>
  );
}

export default Checkout;
