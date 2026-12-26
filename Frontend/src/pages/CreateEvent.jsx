import { useNavigate } from "react-router-dom";
import EventForm from "../components/EventForm";
import { useCreateEvent } from "../hooks/useEvents";

function CreateEvent() {
  const navigate = useNavigate();
  const createEvent = useCreateEvent();

  const handleSubmit = async (formData) => {
    const event = await createEvent.mutateAsync(formData);
    navigate(`/events/${event._id}/edit`);
  };

  return (
    <>
      <h1 className="mb-2 text-3xl">Create an event</h1>
      <p className="mb-8 text-muted">It is saved as a draft first. Publish it from My events when it is ready.</p>
      <EventForm onSubmit={handleSubmit} submitLabel="Save draft" />
    </>
  );
}

export default CreateEvent;
