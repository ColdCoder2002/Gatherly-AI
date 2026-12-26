import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import AIInsights from "../components/AIInsights";
import CheckinStats from "../components/CheckinStats";
import RegistrationChart from "../components/RegistrationChart";
import RevenueChart from "../components/RevenueChart";
import api, { getErrorMessage } from "../api/axiosInstance";
import { formatDate, formatMoney } from "../utils/format";

function Stat({ label, value }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-display text-2xl font-extrabold sm:text-3xl">{value}</p>
    </div>
  );
}

function EventTable({ events }) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-lg">By event</h2>
      {events.length === 0 && <p className="text-muted">Create an event to see its numbers here.</p>}
      <ul className="divide-y divide-line">
        {events.map((event) => (
          <li key={event._id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <Link to={`/events/${event._id}/analytics`} className="font-semibold break-words hover:underline">{event.title}</Link>
              <p className="text-sm text-muted">{formatDate(event.date)}</p>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <p className="font-semibold">{formatMoney(event.revenue)}</p>
              <p className="text-sm text-muted">{event.sold} of {event.capacity} sold</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// With an id this shows one event, without an id the organizer's overall numbers.
function Analytics() {
  const { id } = useParams();
  const { data, isPending, error } = useQuery({
    queryKey: ["analytics", id ?? "organizer"],
    queryFn: () => api.get(id ? `/analytics/events/${id}` : "/analytics/organizer").then((response) => response.data.data),
  });

  if (isPending) return <p className="text-muted">Loading analytics...</p>;
  if (error) return <p role="alert" className="card p-8 text-center">{getErrorMessage(error)}</p>;

  const { totals, daily, event } = data;
  const attendance = totals.ticketsSold ? `${Math.round((totals.checkedIn / totals.ticketsSold) * 100)}%` : "0%";

  return (
    <div className="space-y-6">
      <div>
        {event && <Link to="/analytics" className="text-muted hover:underline">All events</Link>}
        <h1 className="text-3xl break-words">{event ? event.title : "Analytics"}</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Revenue" value={formatMoney(totals.revenue)} />
        <Stat label="Tickets sold" value={totals.ticketsSold} />
        <Stat label="Checked in" value={`${totals.checkedIn} (${attendance})`} />
        {event ? <Stat label="Capacity" value={event.capacity} /> : <Stat label="Events" value={totals.events} />}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChart data={daily} />
        <RegistrationChart data={daily} />
      </div>

      {event ? (
        <>
          <CheckinStats ticketTypes={data.ticketTypes} />
          <AIInsights event={event} />
        </>
      ) : (
        <EventTable events={data.events} />
      )}
    </div>
  );
}

export default Analytics;
