import React from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Ticket } from "lucide-react";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));

export default function EventCard({ event }) {
  const minPrice = Math.min(...event.ticketTypes.map((ticket) => ticket.price));

  return (
    <article className="event-card">
      <img src={event.banner || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80"} alt="" />
      <div className="event-card-body">
        <div className="card-meta">
          <span>{event.category}</span>
          <span>{minPrice === 0 ? "Free" : `From ₹${minPrice}`}</span>
        </div>
        <h3>{event.title}</h3>
        <p>{event.description}</p>
        <div className="event-facts">
          <span>
            <Calendar size={16} />
            {formatDate(event.dateTime)}
          </span>
          <span>
            <MapPin size={16} />
            {event.city}
          </span>
          <span>
            <Ticket size={16} />
            {event.ticketTypes.reduce((sum, ticket) => sum + ticket.capacity - ticket.sold, 0)} seats
          </span>
        </div>
        <Link className="primary-button full" to={`/events/${event._id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
