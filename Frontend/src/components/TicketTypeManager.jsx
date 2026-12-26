import { useState } from "react";
import { useForm } from "react-hook-form";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useDeleteTicketType, useSaveTicketType, useTicketTypes } from "../hooks/useTickets";
import { getErrorMessage } from "../api/axiosInstance";
import { formatPrice, toInputDate } from "../utils/format";

function TicketTypeForm({ ticketType, onSave, onClose }) {
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name: ticketType?.name ?? "",
      price: ticketType?.price ?? 0,
      capacity: ticketType?.capacity ?? 50,
      description: ticketType?.description ?? "",
      perks: ticketType?.perks.join("\n") ?? "",
      saleEnds: ticketType?.saleEnds ? toInputDate(ticketType.saleEnds) : "",
    },
  });

  const submit = async (values) => {
    try {
      setServerError("");
      await onSave({
        id: ticketType?._id,
        ...values,
        perks: values.perks.split("\n").map((perk) => perk.trim()).filter(Boolean),
        saleEnds: values.saleEnds ? new Date(values.saleEnds).toISOString() : null,
      });
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-4 rounded-xl border border-brand bg-surface p-4 sm:grid-cols-3">
      <label>
        <span className="label">Name</span>
        <input className="input" placeholder="General, VIP..." {...register("name", { required: true })} />
        {errors.name && <span className="field-error">Name is required</span>}
      </label>
      <label>
        <span className="label">Price in ₹ (0 = free)</span>
        <input type="number" min="0" step="1" className="input" {...register("price", { valueAsNumber: true })} />
      </label>
      <label>
        <span className="label">Seats</span>
        <input type="number" min="1" step="1" className="input" {...register("capacity", { valueAsNumber: true })} />
      </label>
      <label className="sm:col-span-2">
        <span className="label">Short description (optional)</span>
        <input className="input" {...register("description")} />
      </label>
      <label>
        <span className="label">Sale ends (optional)</span>
        <input type="datetime-local" className="input" {...register("saleEnds")} />
      </label>
      <label className="sm:col-span-3">
        <span className="label">Perks, one per line (optional)</span>
        <textarea rows={3} className="input" {...register("perks")} />
      </label>
      {serverError && <p role="alert" className="field-error sm:col-span-3">{serverError}</p>}
      <div className="flex gap-2 sm:col-span-3">
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">{isSubmitting ? "Saving..." : "Save ticket type"}</button>
        <button type="button" onClick={onClose} className="btn btn-quiet">Close</button>
      </div>
    </form>
  );
}

function TicketTypeManager({ eventId }) {
  const { data: ticketTypes } = useTicketTypes(eventId);
  const saveTicketType = useSaveTicketType(eventId);
  const deleteTicketType = useDeleteTicketType(eventId);
  // null = closed, "new" = empty form, otherwise the id being edited
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const handleDelete = (ticketType) => {
    setError("");
    if (window.confirm(`Delete the "${ticketType.name}" ticket type?`)) {
      deleteTicketType.mutate(ticketType._id, { onError: (failure) => setError(getErrorMessage(failure)) });
    }
  };

  const renderForm = (ticketType) => (
    <TicketTypeForm ticketType={ticketType} onSave={saveTicketType.mutateAsync} onClose={() => setEditing(null)} />
  );

  return (
    <section className="mt-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Tickets</h2>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          <Plus size={18} aria-hidden="true" /> Add ticket type
        </button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg bg-danger-soft p-3 text-danger">{error}</p>}
      {ticketTypes?.length === 0 && editing !== "new" && (
        <p className="card p-6 text-center text-muted">Nobody can book yet. Add at least one ticket type.</p>
      )}

      <ul className="space-y-3">
        {editing === "new" && <li>{renderForm()}</li>}
        {ticketTypes?.map((ticketType) => (
          <li key={ticketType._id}>
            {editing === ticketType._id ? renderForm(ticketType) : (
              <div className="card flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{ticketType.name}, {formatPrice(ticketType.price)}</p>
                  <p className="text-sm text-muted">{ticketType.sold} of {ticketType.capacity} seats taken</p>
                </div>
                <button className="btn btn-quiet px-3" onClick={() => setEditing(ticketType._id)} aria-label={`Edit ${ticketType.name}`}><Pencil size={18} /></button>
                <button className="btn btn-danger px-3" onClick={() => handleDelete(ticketType)} aria-label={`Delete ${ticketType.name}`}><Trash2 size={18} /></button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default TicketTypeManager;
