import { Link, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Pencil, UserRound } from "lucide-react";
import LiveSeatCounter from "../components/LiveSeatCounter";
import TicketTypeCard from "../components/TicketTypeCard";
import { useEvent } from "../hooks/useEvents";
import { useTicketTypes } from "../hooks/useTickets";
import { isRealtimeEnabled, useLiveSeats } from "../hooks/useSocket";
import { getErrorMessage } from "../api/axiosInstance";
import { categoryLabel, formatDate, formatDateTime, formatTime } from "../utils/format";
import useAuthStore from "../store/authStore";

function EventDetail() {
  const { id } = useParams();
  const { data: event, isPending, error } = useEvent(id);
  const { data: ticketTypes } = useTicketTypes(id, { refetchInterval: isRealtimeEnabled ? false : 15000 });
  useLiveSeats(id);
  const user = useAuthStore((state) => state.user);

  if (isPending) return <p className="text-muted">Loading event...</p>;
  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="mb-4">{getErrorMessage(error)}</p>
        <Link to="/" className="btn btn-primary">Browse events</Link>
      </div>
    );
  }

  const isOwner = user && (user._id === event.organizer?._id || user.role === "admin");
  const isOpen = event.isPublished && event.status !== "cancelled" && new Date(event.endDate) > new Date();
  const isSameDay = formatDate(event.date) === formatDate(event.endDate);

  return (
    <article>
      <img src={event.banner} alt="" className="mb-6 aspect-[16/9] w-full rounded-xl bg-brand-soft object-cover sm:aspect-[21/9]" />

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <p className="font-semibold text-brand">{categoryLabel(event.category)}</p>
          <h1 className="mt-1 text-3xl break-words sm:text-4xl">{event.title}</h1>
          {!event.isPublished && <p className="mt-3 inline-block rounded-lg bg-ticket px-3 py-1 font-semibold text-on-ticket">Draft: only you can see this</p>}
          {event.status === "cancelled" && <p className="mt-3 inline-block rounded-lg bg-danger-soft px-3 py-1 font-semibold text-danger">This event was cancelled</p>}

          <ul className="mt-6 space-y-3">
            <li className="flex gap-3">
              <CalendarDays className="shrink-0 text-brand" aria-hidden="true" />
              <span>{formatDateTime(event.date)} to {isSameDay ? formatTime(event.endDate) : formatDateTime(event.endDate)}</span>
            </li>
            <li className="flex gap-3">
              <MapPin className="shrink-0 text-brand" aria-hidden="true" />
              <a
                className="underline-offset-4 hover:underline"
                target="_blank"
                rel="noreferrer"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue.name}, ${event.venue.address}, ${event.venue.city}`)}`}
              >
                {event.venue.name}, {event.venue.address}, {event.venue.city}
              </a>
            </li>
            <li className="flex gap-3">
              <UserRound className="shrink-0 text-brand" aria-hidden="true" />
              <span>Hosted by {event.organizer?.name ?? "Gatherly organizer"}</span>
            </li>
          </ul>

          <h2 className="mt-8 mb-2 text-xl">About this event</h2>
          <p className="max-w-prose leading-relaxed break-words whitespace-pre-line">{event.description}</p>
        </div>

        <aside className="space-y-4">
          {isOwner && (
            <Link to={`/events/${id}/edit`} className="btn btn-quiet w-full">
              <Pencil size={18} aria-hidden="true" /> Edit event
            </Link>
          )}
          <h2 className="text-xl">Tickets</h2>
          {ticketTypes?.length === 0 && <p className="card p-4 text-muted">Tickets are not on sale yet.</p>}
          {ticketTypes?.map((ticketType) => (
            <TicketTypeCard key={ticketType._id} ticketType={ticketType} isEventOpen={isOpen}>
              <LiveSeatCounter available={ticketType.available} />
            </TicketTypeCard>
          ))}
        </aside>
      </div>
    </article>
  );
}

export default EventDetail;
