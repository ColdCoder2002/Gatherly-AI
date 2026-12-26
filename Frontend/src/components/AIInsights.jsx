import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import api, { getErrorMessage } from "../api/axiosInstance";

function AIInsights({ event }) {
  const [summary, setSummary] = useState(event.aiSummary);
  const generate = useMutation({
    mutationFn: () => api.post(`/ai/event-summary/${event._id}`),
    onSuccess: (response) => setSummary(response.data.data.summary),
  });

  return (
    <section className="card p-5">
      <h2 className="mb-2 flex items-center gap-2 text-lg"><Sparkles size={20} className="text-brand" aria-hidden="true" /> AI summary</h2>
      {summary ? (
        <p className="max-w-prose leading-relaxed whitespace-pre-line">{summary}</p>
      ) : !event.hasEnded ? (
        <p className="text-muted">Available after the event ends, when the numbers are final.</p>
      ) : (
        <>
          <p className="mb-4 text-muted">See how it went and what to try next time.</p>
          <button className="btn btn-primary" onClick={() => generate.mutate()} disabled={generate.isPending}>
            {generate.isPending ? "Reading your numbers..." : "Write summary"}
          </button>
          {generate.error && <p role="alert" className="field-error">{getErrorMessage(generate.error)}</p>}
        </>
      )}
    </section>
  );
}

export default AIInsights;
