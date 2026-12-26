import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";
import { categoryLabel, formatDateTime } from "../utils/format";

function EventCard({ event }) {
  return (
    <Link to={`/events/${event._id}`} className="card group flex flex-col overflow-hidden hover:border-brand">
      <img src={event.banner} alt="" loading="lazy" className="aspect-[16/9] w-full bg-brand-soft object-cover" />
      <div className="flex-1 p-4">
        <p className="text-sm font-semibold text-brand">{categoryLabel(event.category)}</p>
        <h3 className="mt-1 text-lg leading-snug break-words group-hover:underline">{event.title}</h3>
      </div>
      <div className="perforation" />
      <div className="space-y-1 p-4 text-sm text-muted">
        <p className="flex items-center gap-2">
          <CalendarDays size={16} aria-hidden="true" className="shrink-0" /> {formatDateTime(event.date)}
        </p>
        <p className="flex items-center gap-2">
          <MapPin size={16} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{event.venue.name}, {event.venue.city}</span>
        </p>
      </div>
    </Link>
  );
}

export default EventCard;
