import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import EventCard from "../components/EventCard";
import EventFilters from "../components/EventFilters";
import FilterPanel from "../components/FilterPanel";
import Pagination from "../components/Pagination";
import SearchBar from "../components/SearchBar";
import SkeletonCard from "../components/SkeletonCard";
import { useEvents, useNearbyEvents } from "../hooks/useEvents";
import { getErrorMessage } from "../api/axiosInstance";

function Home() {
  // Filters live in the URL, so results can be bookmarked, shared and survive "back".
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const category = params.get("category") ?? "";
  const search = params.get("search") ?? "";
  const city = params.get("city") ?? "";

  // The visitor's position is private, so it stays out of the URL.
  const [nearby, setNearby] = useState(null);

  const list = useEvents({ page, category, search, city }, !nearby);
  const nearbyList = useNearbyEvents(nearby);
  const { isPending, error, refetch } = nearby ? nearbyList : list;
  const events = nearby ? nearbyList.data : list.data?.events;

  const updateParams = (changes) => {
    setNearby(null);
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

      <div className="mb-3 grid gap-3 sm:grid-cols-[2fr_1fr_auto]">
        <SearchBar value={search} label="Search events" placeholder="Search events" onSearch={(value) => updateParams({ search: value })} />
        <SearchBar value={city} label="City" placeholder="City" onSearch={(value) => updateParams({ city: value })} />
        <FilterPanel nearby={nearby} onChange={setNearby} />
      </div>
      <EventFilters category={nearby ? null : category} onCategoryChange={(value) => updateParams({ category: value })} />

      <section className="mt-6" aria-live="polite" aria-busy={isPending}>
        {error && (
          <div className="card p-8 text-center">
            <p className="mb-4">{getErrorMessage(error)}</p>
            <button className="btn btn-primary" onClick={() => refetch()}>Try again</button>
          </div>
        )}
        {events?.length === 0 && (
          <div className="card p-8 text-center">
            <h2 className="text-xl">{nearby ? "Nothing nearby right now" : "No events match these filters"}</h2>
            <p className="mt-2 text-muted">{nearby ? "Try a larger distance." : "Try another word, city or category."}</p>
          </div>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isPending && Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} />)}
          {events?.map((event) => <EventCard key={event._id} event={event} />)}
        </div>
        {!nearby && list.data && (
          <Pagination page={page} totalPages={list.data.totalPages} onPageChange={(value) => updateParams({ page: value })} />
        )}
      </section>
    </>
  );
}

export default Home;
