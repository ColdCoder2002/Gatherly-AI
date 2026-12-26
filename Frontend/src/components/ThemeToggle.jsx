import { useState } from "react";
import { Moon, Sun } from "lucide-react";

// index.html applies the saved theme before React starts, so there is no flash.
function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  const toggle = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  };

  return (
    <button className="btn btn-quiet px-3" onClick={toggle} aria-label={isDark ? "Use light theme" : "Use dark theme"}>
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}

export default ThemeToggle;
