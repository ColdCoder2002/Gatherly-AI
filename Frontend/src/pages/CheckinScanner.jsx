import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import CheckinResult from "../components/CheckinResult";
import LiveCheckinDashboard from "../components/LiveCheckinDashboard";
import QRScanner from "../components/QRScanner";
import { useEvent } from "../hooks/useEvents";
import api, { getErrorMessage } from "../api/axiosInstance";

function CheckinScanner() {
  const { id } = useParams();
  const { data: event } = useEvent(id);
  const queryClient = useQueryClient();
  const [result, setResult] = useState(null);
  const [code, setCode] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  const checkIn = async (qrData) => {
    setIsChecking(true);
    try {
      const { data } = await api.post("/checkin", { qrData, eventId: id });
      setResult({ status: "valid", message: data.message, ...data.data });
      queryClient.invalidateQueries({ queryKey: ["checkin-stats", id] });
    } catch (error) {
      const status = error.response?.status === 409 ? "used" : "invalid";
      setResult({ status, message: getErrorMessage(error), ...error.response?.data?.data });
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    await checkIn(code);
    setCode("");
  };

  return (
    <>
      <Link to="/my-events" className="mb-2 inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden="true" /> My events
      </Link>
      <h1 className="mb-6 text-3xl break-words">Check in{event && `: ${event.title}`}</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <CheckinResult result={result} />
          <QRScanner onScan={checkIn} />
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <label className="flex-1">
              <span className="label">Or type the ticket code</span>
              <input className="input font-mono uppercase" value={code} onChange={(change) => setCode(change.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" />
            </label>
            <button className="btn btn-primary" disabled={!code.trim() || isChecking}>Check in</button>
          </form>
        </div>
        <LiveCheckinDashboard eventId={id} />
      </div>
    </>
  );
}

export default CheckinScanner;
