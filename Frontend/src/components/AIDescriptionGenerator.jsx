import { useState } from "react";
import { Sparkles } from "lucide-react";
import ErrorMessage from "./ErrorMessage";
import api from "../api/axiosInstance";

function AIDescriptionGenerator({ getDetails, onText }) {
  const [notes, setNotes] = useState("");
  const [isWriting, setIsWriting] = useState(false);
  const [error, setError] = useState(null);

  const handleClick = async () => {
    setIsWriting(true);
    setError(null);
    try {
      // The fetch adapter gives access to the response while it is still arriving.
      const response = await api.post("/ai/generate-description", { ...getDetails(), notes }, { adapter: "fetch", responseType: "stream" });
      const reader = response.data.pipeThrough(new TextDecoderStream()).getReader();

      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += value;
        onText(text);
      }
    } catch (failure) {
      // With a streamed response the error body is a stream too, so read it first.
      if (failure.response?.data instanceof ReadableStream) {
        failure.response.data = await new Response(failure.response.data).json().catch(() => null);
      }
      setError(failure);
    } finally {
      setIsWriting(false);
    }
  };

  return (
    <div className="card p-4">
      <label>
        <span className="label flex items-center gap-2"><Sparkles size={16} className="text-brand" aria-hidden="true" /> Write the description with AI</span>
        <input className="input" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} placeholder="Key points: who it is for, what happens, what to bring" />
      </label>
      <button type="button" className="btn btn-quiet mt-3" onClick={handleClick} disabled={isWriting}>
        {isWriting ? "Writing..." : "Write it for me"}
      </button>
      <p className="mt-2 text-sm text-muted">Uses your title, category and venue. Replaces the current description.</p>
      <div className="mt-3"><ErrorMessage error={error} /></div>
    </div>
  );
}

export default AIDescriptionGenerator;
