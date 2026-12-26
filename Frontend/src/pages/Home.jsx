import { useSearchParams } from "react-router-dom";
import EventCard from "../components/EventCard";
import EventFilters from "../components/EventFilters";
import Pagination from "../components/Pagination";
import { useEvents } from "../hooks/useEvents";
import { getErrorMessage } from "../api/axiosInstance";

function Home() {
  // Filters live in the URL, so results can be bookmarked, shared and survive "back".
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const category = params.get("category") ?? "";

  const { data, isPending, error, refetch } = useEvents({ page, category });

  const updateParams = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: "", ...changes }).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
    setParams(next);
  };

  return (
    <>
      <section className="mb-8 max-w-2xl">
        <h1 className="text-4xl leading-tight sm:text-5xl">Find something worth leaving the house for.</h1>
        <p className="mt-3 text-lg text-muted">Meetups, gigs, matches and fests. Book a ticket and walk in with a QR code.</p>
      </section>

      <EventFilters category={category} onCategoryChange={(value) => updateParams({ category: value })} />

      <section className="mt-6" aria-live="polite">
        {isPending && <p className="text-muted">Loading events...</p>}
        {error && (
          <div className="card p-8 text-center">
            <p className="mb-4">{getErrorMessage(error)}</p>
            <button className="btn btn-primary" onClick={() => refetch()}>Try again</button>
          </div>
        )}
        {data?.events.length === 0 && (
          <div className="card p-8 text-center">
            <h2 className="text-xl">No events match these filters</h2>
            <p className="mt-2 text-muted">Try another category, or check back soon.</p>
          </div>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data?.events.map((event) => <EventCard key={event._id} event={event} />)}
        </div>
        {data && <Pagination page={page} totalPages={data.totalPages} onPageChange={(value) => updateParams({ page: value })} />}
      </section>
    </>
  );
}

export default Home;
