import { useState } from "react";
import { LocateFixed, X } from "lucide-react";

const RADIUS_OPTIONS = [10, 25, 50, 100];

function FilterPanel({ nearby, onChange }) {
  const [error, setError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const locate = () => {
    if (!navigator.geolocation) {
      setError("Your browser cannot share your location. Search by city instead.");
      return;
    }
    setError("");
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false);
        onChange({ lng: coords.longitude, lat: coords.latitude, radius: 25 });
      },
      () => {
        setIsLocating(false);
        setError("Location access was blocked. Search by city instead.");
      },
    );
  };

  return (
    <div>
      {nearby ? (
        <div className="flex gap-2">
          <label className="flex-1">
            <span className="sr-only">Distance</span>
            <select className="input" value={nearby.radius} onChange={(event) => onChange({ ...nearby, radius: Number(event.target.value) })}>
              {RADIUS_OPTIONS.map((radius) => <option key={radius} value={radius}>Within {radius} km</option>)}
            </select>
          </label>
          <button className="btn btn-quiet px-3" onClick={() => onChange(null)} aria-label="Stop showing nearby events"><X size={18} /></button>
        </div>
      ) : (
        <button className="btn btn-quiet w-full" onClick={locate} disabled={isLocating}>
          <LocateFixed size={18} aria-hidden="true" /> {isLocating ? "Locating..." : "Near me"}
        </button>
      )}
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}

export default FilterPanel;
