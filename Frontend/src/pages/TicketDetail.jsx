import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import api, { getErrorMessage } from "../api/axiosInstance";
import { useTicket } from "../hooks/useTickets";
import { formatDateTime, formatPrice } from "../utils/format";

function TicketDetail() {
  const { id } = useParams();
  const { data: ticket, isPending, error } = useTicket(id);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  if (isPending) return <p className="text-muted">Loading ticket...</p>;
  if (error) return <p role="alert" className="card p-8 text-center">{getErrorMessage(error)}</p>;

  const { event, ticketType, user } = ticket;

  // The PDF arrives as binary data. A temporary link turns it into a file download.
  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadError("");
    try {
      const response = await api.get(`/tickets/${id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `gatherly-ticket-${id.slice(-6)}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setDownloadError("The PDF could not be downloaded. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <Link to="/my-tickets" className="mb-4 inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden="true" /> My tickets
      </Link>

      <article className="card overflow-hidden">
        <div className="bg-ticket p-5 text-on-ticket">
          <p className="font-semibold">{ticketType.name}, {formatPrice(ticketType.price)}</p>
          <h1 className="mt-1 text-2xl break-words">{event.title}</h1>
        </div>
        <dl className="grid gap-3 p-5">
          <div><dt className="text-sm text-muted">When</dt><dd className="font-semibold">{formatDateTime(event.date)}</dd></div>
          <div><dt className="text-sm text-muted">Where</dt><dd className="font-semibold">{event.venue.name}, {event.venue.address}, {event.venue.city}</dd></div>
          <div><dt className="text-sm text-muted">Attendee</dt><dd className="font-semibold">{user.name}</dd></div>
        </dl>
        <div className="perforation" />
        <div className="p-5 text-center">
          {event.status === "cancelled" && <p className="mb-3 font-semibold text-danger">This event was cancelled</p>}
          {ticket.isUsed && <p className="mb-3 font-semibold text-danger">Used on {formatDateTime(ticket.usedAt)}</p>}
          {/* Scanners need dark modules on white, so this stays white in dark mode too. */}
          <img src={ticket.qrCode} alt="Ticket QR code" className={`mx-auto w-56 rounded-lg bg-white p-2 ${ticket.isUsed ? "opacity-30" : ""}`} />
          <p className="mt-3 font-mono font-bold">{ticket.qrData}</p>
        </div>
      </article>

      <button className="btn btn-quiet mt-4 w-full" onClick={handleDownload} disabled={isDownloading}>
        <Download size={18} aria-hidden="true" /> {isDownloading ? "Preparing PDF..." : "Download PDF"}
      </button>
      {downloadError && <p role="alert" className="field-error">{downloadError}</p>}
    </div>
  );
}

export default TicketDetail;
