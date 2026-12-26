import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import EventForm from "../components/EventForm";
import TicketTypeManager from "../components/TicketTypeManager";
import { useCancelEvent, useEvent, useUpdateEvent } from "../hooks/useEvents";
import { getErrorMessage } from "../api/axiosInstance";

function EditEvent() {
  const { id } = useParams();
  const { data: event, isPending, error } = useEvent(id);
  const updateEvent = useUpdateEvent(id);
  const cancelEvent = useCancelEvent(id);
  const [isSaved, setIsSaved] = useState(false);

  if (isPending) return <p className="text-muted">Loading event...</p>;
  if (error) return <p role="alert" className="card p-8 text-center">{getErrorMessage(error)}</p>;

  const handleSubmit = async (formData) => {
    setIsSaved(false);
    await updateEvent.mutateAsync(formData);
    setIsSaved(true);
  };

  const handleCancel = () => {
    const message = "Cancel this event? Attendees will see it as cancelled. This cannot be undone, and refunds are not automatic.";
    if (window.confirm(message)) cancelEvent.mutate();
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Edit event</h1>
        <Link to={`/events/${id}`} className="btn btn-quiet">View event page</Link>
      </div>
      {isSaved && <p role="status" className="mb-6 rounded-lg bg-brand-soft p-3 font-medium">Changes saved.</p>}
      <EventForm event={event} onSubmit={handleSubmit} submitLabel="Save changes" />

      <TicketTypeManager eventId={id} />

      <section className="mt-12 border-t border-line pt-6">
        {event.status === "cancelled" ? (
          <p className="font-semibold text-danger">This event is cancelled.</p>
        ) : (
          <button className="btn btn-danger" onClick={handleCancel} disabled={cancelEvent.isPending}>Cancel this event</button>
        )}
        {cancelEvent.error && <p role="alert" className="field-error">{getErrorMessage(cancelEvent.error)}</p>}
      </section>
    </>
  );
}

export default EditEvent;
