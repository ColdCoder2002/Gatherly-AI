import { useState } from "react";
import { Link } from "react-router-dom";
import { ChartColumn, Pencil, Plus, ScanLine, Trash2 } from "lucide-react";
import { useDeleteEvent, useMyEvents, usePublishEvent } from "../hooks/useEvents";
import { getErrorMessage } from "../api/axiosInstance";
import { formatDateTime } from "../utils/format";

function MyEvents() {
  const { data: events, isPending, error } = useMyEvents();
  const publishEvent = usePublishEvent();
  const deleteEvent = useDeleteEvent();
  const [actionError, setActionError] = useState("");

  const onError = (failure) => setActionError(getErrorMessage(failure));

  const handleDelete = (event) => {
    setActionError("");
    if (window.confirm(`Delete "${event.title}"? This cannot be undone.`)) {
      deleteEvent.mutate(event._id, { onError });
    }
  };

  const handlePublish = (event) => {
    setActionError("");
    publishEvent.mutate({ id: event._id, isPublished: !event.isPublished }, { onError });
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">My events</h1>
        <Link to="/events/new" className="btn btn-primary"><Plus size={18} aria-hidden="true" /> Create event</Link>
      </div>

      {isPending && <p className="text-muted">Loading your events...</p>}
      {(error || actionError) && (
        <p role="alert" className="mb-4 rounded-lg bg-danger-soft p-3 text-danger">{actionError || getErrorMessage(error)}</p>
      )}
      {events?.length === 0 && (
        <div className="card p-8 text-center">
          <h2 className="text-xl">You have not created an event yet</h2>
          <p className="mt-2 text-muted">Start with a title, a date and a banner. You can edit everything later.</p>
        </div>
      )}

      <ul className="space-y-4">
        {events?.map((event) => (
          <li key={event._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <img src={event.banner} alt="" className="aspect-[16/9] w-full rounded-lg bg-brand-soft object-cover sm:w-40" />
            <div className="min-w-0 flex-1">
              <Link to={`/events/${event._id}`} className="font-display text-lg font-bold break-words hover:underline">{event.title}</Link>
              <p className="text-sm text-muted">{formatDateTime(event.date)}, {event.venue.city}</p>
              <p className={`mt-1 text-sm font-semibold ${event.status === "cancelled" ? "text-danger" : event.isPublished ? "text-brand" : "text-muted"}`}>
                {event.status === "cancelled" ? "Cancelled" : event.isPublished ? "Published" : "Draft"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={`btn ${event.isPublished ? "btn-quiet" : "btn-primary"}`} onClick={() => handlePublish(event)}>
                {event.isPublished ? "Unpublish" : "Publish"}
              </button>
              {event.isPublished && event.status !== "cancelled" && (
                <Link to={`/events/${event._id}/checkin`} className="btn btn-quiet"><ScanLine size={18} aria-hidden="true" /> Check in</Link>
              )}
              <Link to={`/events/${event._id}/analytics`} className="btn btn-quiet px-3" aria-label={`Analytics for ${event.title}`}><ChartColumn size={18} /></Link>
              <Link to={`/events/${event._id}/edit`} className="btn btn-quiet px-3" aria-label={`Edit ${event.title}`}><Pencil size={18} /></Link>
              <button className="btn btn-danger px-3" onClick={() => handleDelete(event)} aria-label={`Delete ${event.title}`}><Trash2 size={18} /></button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default MyEvents;
