import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { formatDateTime, formatPrice } from "../utils/format";

const getStatus = (ticketType, isEventOpen) => {
  if (!isEventOpen) return "Booking closed";
  if (ticketType.saleEnds && new Date(ticketType.saleEnds) < new Date()) return "Sale ended";
  if (ticketType.available === 0) return "Sold out";
  return null;
};

function TicketTypeCard({ ticketType, isEventOpen, children }) {
  const status = getStatus(ticketType, isEventOpen);

  return (
    <div className="card overflow-hidden">
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg break-words">{ticketType.name}</h3>
          <p className="shrink-0 font-display text-xl font-extrabold">{formatPrice(ticketType.price)}</p>
        </div>
        {ticketType.description && <p className="mt-1 text-sm text-muted">{ticketType.description}</p>}
        {ticketType.perks.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {ticketType.perks.map((perk) => (
              <li key={perk} className="flex gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" /> {perk}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="perforation" />
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="text-sm text-muted">
          {children}
          {ticketType.saleEnds && !status && <p>Until {formatDateTime(ticketType.saleEnds)}</p>}
        </div>
        {status ? (
          <span className="font-semibold text-muted">{status}</span>
        ) : (
          <Link to={`/events/${ticketType.event}/checkout/${ticketType._id}`} className="btn btn-ticket shrink-0">
            Get ticket
          </Link>
        )}
      </div>
    </div>
  );
}

export default TicketTypeCard;
