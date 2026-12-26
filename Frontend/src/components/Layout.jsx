import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut, Menu, Ticket, X } from "lucide-react";
import NotificationBell from "./NotificationBell";
import useAuthStore from "../store/authStore";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 font-medium hover:bg-brand-soft ${isActive ? "text-brand" : "text-ink"}`;

function Layout() {
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const links = [{ to: "/", label: "Explore" }];
  if (user) links.push({ to: "/my-tickets", label: "My tickets" });
  if (user && user.role !== "attendee") {
    links.push({ to: "/my-events", label: "My events" }, { to: "/events/new", label: "Create event" }, { to: "/analytics", label: "Analytics" });
  }

  const handleLogout = async () => {
    setIsOpen(false);
    // The local session is cleared even when the server call fails.
    await logout().catch(() => {});
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-surface focus:p-3">
        Skip to content
      </a>

      <header className="sticky top-0 z-20 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 py-2">
          <Link to="/" className="mr-auto flex min-h-11 items-center gap-2 font-display text-xl font-extrabold">
            <Ticket className="-rotate-12 text-brand" aria-hidden="true" />
            Gatherly
          </Link>

          {user && <div className="md:order-last"><NotificationBell /></div>}
          <button
            className="btn btn-quiet px-3 md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav
            className={`${isOpen ? "flex" : "hidden"} w-full flex-col gap-1 py-2 md:flex md:w-auto md:flex-row md:items-center md:py-0`}
            onClick={(event) => event.target.closest("a") && setIsOpen(false)}
          >
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end className={linkClass}>
                {link.label}
              </NavLink>
            ))}
            {user ? (
              <button className="btn btn-quiet" onClick={handleLogout}>
                <LogOut size={18} aria-hidden="true" /> Log out
              </button>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>Log in</NavLink>
                <Link to="/register" className="btn btn-primary">Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        Gatherly. Create events, sell tickets, check people in.
      </footer>
    </div>
  );
}

export default Layout;
