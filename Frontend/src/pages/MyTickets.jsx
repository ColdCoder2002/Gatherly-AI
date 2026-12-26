import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useMyTickets } from "../hooks/useTickets";
import { getErrorMessage } from "../api/axiosInstance";
import { formatDateTime } from "../utils/format";

function TicketRow({ ticket }) {
  const { event, ticketType } = ticket;
  const status = event.status === "cancelled" ? "Event cancelled" : ticket.isUsed ? "Used" : null;

  return (
    <li>
      <Link to={`/tickets/${ticket._id}`} className="card flex items-center gap-4 p-3 hover:border-brand">
        <img src={event.banner} alt="" className="size-20 shrink-0 rounded-lg bg-brand-soft object-cover" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg">{event.title}</h3>
          <p className="text-sm text-muted">{formatDateTime(event.date)}</p>
          <p className="text-sm font-semibold">
            {ticketType.name}{status && <span className="text-danger">, {status.toLowerCase()}</span>}
          </p>
        </div>
        <ChevronRight className="shrink-0 text-muted" aria-hidden="true" />
      </Link>
    </li>
  );
}

function MyTickets() {
  const { data: tickets, isPending, error } = useMyTickets();

  if (isPending) return <p className="text-muted">Loading your tickets...</p>;
  if (error) return <p role="alert" className="card p-8 text-center">{getErrorMessage(error)}</p>;

  const now = new Date();
  const groups = [
    { title: "Upcoming", items: tickets.filter((ticket) => new Date(ticket.event.endDate) >= now) },
    { title: "Past", items: tickets.filter((ticket) => new Date(ticket.event.endDate) < now) },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl">My tickets</h1>
      {tickets.length === 0 && (
        <div className="card p-8 text-center">
          <h2 className="text-xl">No tickets yet</h2>
          <p className="mt-2 mb-5 text-muted">Book an event and your ticket will be waiting here.</p>
          <Link to="/" className="btn btn-primary">Browse events</Link>
        </div>
      )}
      {groups.map(({ title, items }) => items.length > 0 && (
        <section key={title} className="mb-8">
          <h2 className="mb-3 text-xl">{title}</h2>
          <ul className="space-y-3">{items.map((ticket) => <TicketRow key={ticket._id} ticket={ticket} />)}</ul>
        </section>
      ))}
    </div>
  );
}

export default MyTickets;
