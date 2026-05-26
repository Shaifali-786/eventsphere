import React from "react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import EventCard from "../components/EventCard";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", category: "", city: "", price: "" });

  const query = useMemo(() => new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString(), [filters]);

  useEffect(() => {
    setLoading(true);
    api(`/events${query ? `?${query}` : ""}`)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <main className="page">
      <div className="page-heading">
        <p className="eyebrow">Discover</p>
        <h1>Browse events</h1>
      </div>

      <section className="filters">
        <input placeholder="Search events" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
        <input placeholder="Category" value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })} />
        <input placeholder="City" value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value })} />
        <select value={filters.price} onChange={(event) => setFilters({ ...filters, price: event.target.value })}>
          <option value="">Any price</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
      </section>

      {loading ? (
        <div className="empty-state">Loading events...</div>
      ) : events.length ? (
        <section className="event-grid">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </section>
      ) : (
        <div className="empty-state">No events match your filters.</div>
      )}
    </main>
  );
}
