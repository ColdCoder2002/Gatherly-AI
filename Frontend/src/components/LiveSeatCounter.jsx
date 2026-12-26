const LOW_SEATS = 5;

function LiveSeatCounter({ available }) {
  if (available === 0) return null;
  const isLow = available <= LOW_SEATS;

  return (
    // The key restarts the highlight animation whenever the number changes.
    <p key={available} aria-live="polite" className={`seat-change flex items-center gap-2 rounded font-semibold ${isLow ? "text-danger" : "text-ink"}`}>
      <span className={`size-2 rounded-full ${isLow ? "bg-danger" : "bg-brand"}`} aria-hidden="true" />
      {isLow ? `Only ${available} left` : `${available} left`}
    </p>
  );
}

export default LiveSeatCounter;
