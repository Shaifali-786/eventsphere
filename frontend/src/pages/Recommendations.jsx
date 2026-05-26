import React from "react";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import EventCard from "../components/EventCard";

export default function Recommendations() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api("/ai/recommendations").then(setItems);
  }, []);

  return (
    <main className="page">
      <div className="page-heading">
        <p className="eyebrow">AI discovery</p>
        <h1>Recommended for you</h1>
      </div>

      <section className="event-grid">
        {items.map(({ event, score, reason }) => (
          <div key={event._id}>
            <EventCard event={event} />
            <div className="recommendation-note">
              <strong>{score}% match</strong>
              <p>{reason}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
