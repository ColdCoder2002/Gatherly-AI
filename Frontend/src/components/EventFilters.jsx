import { CATEGORIES } from "../utils/format";

function EventFilters({ category, onCategoryChange }) {
  const options = [{ value: "", label: "All" }, ...CATEGORIES];

  return (
    <div role="group" aria-label="Filter by category" className="flex gap-2 overflow-x-auto p-1">
      {options.map((option) => {
        const isActive = option.value === category;
        return (
          <button
            key={option.value}
            aria-pressed={isActive}
            onClick={() => onCategoryChange(option.value)}
            className={`btn shrink-0 rounded-full border ${isActive ? "border-ink bg-ink text-page" : "border-line bg-surface hover:bg-brand-soft"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default EventFilters;
