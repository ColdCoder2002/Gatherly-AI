import { CircleAlert, CircleCheck, CircleX } from "lucide-react";
import { formatTime } from "../utils/format";

const STYLES = {
  valid: { Icon: CircleCheck, className: "bg-brand text-on-brand" },
  used: { Icon: CircleAlert, className: "bg-ticket text-on-ticket" },
  invalid: { Icon: CircleX, className: "bg-danger text-surface" },
};

// Big and colourful on purpose: door staff should read it at arm's length.
function CheckinResult({ result }) {
  if (!result) {
    return <div className="card flex min-h-32 items-center justify-center p-6 text-center text-muted">Point the camera at a ticket's QR code.</div>;
  }

  const { Icon, className } = STYLES[result.status];

  return (
    <div role="status" className={`flex min-h-32 items-center gap-4 rounded-xl p-6 ${className}`}>
      <Icon size={48} className="shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-display text-2xl font-extrabold">{result.message}</p>
        {result.name && <p className="text-lg break-words">{result.name}, {result.ticketType}</p>}
        {result.status === "used" && <p>First scanned at {formatTime(result.usedAt)}</p>}
      </div>
    </div>
  );
}

export default CheckinResult;
