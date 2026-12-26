import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosInstance";
import useSocket, { isRealtimeEnabled } from "../hooks/useSocket";
import { formatTime } from "../utils/format";

function LiveCheckinDashboard({ eventId }) {
  const queryClient = useQueryClient();
  const queryKey = ["checkin-stats", eventId];

  const { data: stats } = useQuery({
    queryKey,
    queryFn: () => api.get(`/events/${eventId}/checkin-stats`).then((response) => response.data.data),
    refetchInterval: isRealtimeEnabled ? false : 5000,
  });

  // Another gate checked someone in: refresh the numbers and the recent list.
  useSocket({ "checkin-updated": () => queryClient.invalidateQueries({ queryKey }) }, "checkin", eventId);

  if (!stats) return <div className="card p-5 text-muted">Loading attendance...</div>;

  const percent = stats.total ? Math.round((stats.checkedIn / stats.total) * 100) : 0;

  return (
    <section className="card p-5" aria-label="Attendance">
      <p className="font-display text-4xl font-extrabold tabular-nums">{stats.checkedIn}<span className="text-xl text-muted"> of {stats.total}</span></p>
      <p className="text-muted">checked in</p>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-brand-soft" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label="Checked in">
        <div className="h-full bg-brand transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
      {stats.recent.length > 0 && (
        <>
          <h2 className="mt-6 mb-2 text-lg">Latest arrivals</h2>
          <ul className="divide-y divide-line">
            {stats.recent.map((ticket) => (
              <li key={ticket._id} className="flex justify-between gap-3 py-2">
                <span className="truncate">{ticket.user?.name}, {ticket.ticketType?.name}</span>
                <span className="shrink-0 text-muted tabular-nums">{formatTime(ticket.usedAt)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default LiveCheckinDashboard;
