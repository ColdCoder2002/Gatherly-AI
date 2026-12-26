// Same outline as EventCard, so nothing jumps when the real data arrives.
function SkeletonCard() {
  return (
    <div className="card animate-pulse overflow-hidden" aria-hidden="true">
      <div className="aspect-[16/9] bg-line" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-16 rounded bg-line" />
        <div className="h-6 w-3/4 rounded bg-line" />
      </div>
      <div className="perforation" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-2/3 rounded bg-line" />
        <div className="h-4 w-1/2 rounded bg-line" />
      </div>
    </div>
  );
}

export default SkeletonCard;
