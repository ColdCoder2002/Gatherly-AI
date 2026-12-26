import { useEffect, useEffectEvent, useState } from "react";
import { Search } from "lucide-react";
import useDebounce from "../hooks/useDebounce";

function SearchBar({ value, label, placeholder, onSearch }) {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text.trim());

  const search = useEffectEvent((next) => {
    if (next !== value) onSearch(next);
  });

  useEffect(() => {
    search(debounced);
  }, [debounced]);

  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <Search size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input type="search" className="input pl-10" value={text} onChange={(event) => setText(event.target.value)} placeholder={placeholder} maxLength={100} />
    </label>
  );
}

export default SearchBar;
