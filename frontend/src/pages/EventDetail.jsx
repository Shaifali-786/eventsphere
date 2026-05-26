import React from "react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, MapPin, Star, UserRound } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeStyle: "short"
  }).format(new Date(date));

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selected, setSelected] = useState({});
  const [message, setMessage] = useState("");
  const [review, setReview] = useState({ rating: 5, comment: "" });

  useEffect(() => {
    api(`/events/${id}`).then((data) => {
      setEvent(data.event);
      setReviews(data.reviews);
    });
  }, [id]);

  const total = useMemo(() => {
    if (!event) return 0;
    return event.ticketTypes.reduce((sum, ticket) => sum + Number(selected[ticket._id] || 0) * ticket.price, 0);
  }, [event, selected]);

  const book = async () => {
    setMessage("");
    try {
      const tickets = Object.entries(selected)
        .filter(([, quantity]) => Number(quantity) > 0)
        .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity: Number(quantity) }));

      await api("/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ amount: total })
      });

      const order = await api("/orders", {
        method: "POST",
        body: JSON.stringify({ eventId: event._id, tickets, paymentStatus: "paid" })
      });

      setMessage(`Ticket booked successfully. Code: ${order.ticketCode}`);
      setSelected({});
    } catch (error) {
      setMessage(error.message);
    }
  };

  const submitReview = async (submitEvent) => {
    submitEvent.preventDefault();
    setMessage("");
    try {
      await api(`/events/${event._id}/reviews`, {
        method: "POST",
        body: JSON.stringify(review)
      });
      const fresh = await api(`/events/${event._id}`);
      setReviews(fresh.reviews);
      setReview({ rating: 5, comment: "" });
      setMessage("Review submitted.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!event) return <main className="page"><div className="empty-state">Loading event...</div></main>;

  return (
    <main className="page detail-page">
      <img className="detail-banner" src={event.banner || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80"} alt="" />

      <section className="detail-layout">
        <div>
          <div className="page-heading">
            <p className="eyebrow">{event.category}</p>
            <h1>{event.title}</h1>
          </div>
          <div className="detail-facts">
            <span><Calendar size={18} /> {formatDate(event.dateTime)}</span>
            <span><MapPin size={18} /> {event.isOnline ? "Online" : `${event.venue}, ${event.city}`}</span>
            <span><UserRound size={18} /> {event.organiserId?.name}</span>
          </div>
          <p className="lead">{event.description}</p>

          <section className="plain-section">
            <h2>Agenda</h2>
            <div className="timeline">
              {(event.agenda?.length ? event.agenda : ["Welcome", "Main session", "Networking"]).map((item, index) => (
                <div key={item}><strong>{index + 1}</strong><span>{item}</span></div>
              ))}
            </div>
          </section>

          <section className="plain-section">
            <h2>Speakers</h2>
            <div className="pill-row">
              {(event.speakers?.length ? event.speakers : ["Event host"]).map((speaker) => <span key={speaker}>{speaker}</span>)}
            </div>
          </section>

          <section className="plain-section">
            <h2>Reviews</h2>
            <div className="reviews">
              {reviews.map((item) => (
                <div className="review" key={item._id}>
                  <strong>{item.attendeeId?.name || "Attendee"}</strong>
                  <span><Star size={16} /> {item.rating}/5</span>
                  <p>{item.comment}</p>
                </div>
              ))}
              {!reviews.length && <p className="muted">No reviews yet.</p>}
            </div>
          </section>
        </div>

        <aside className="booking-panel">
          <h2>Book tickets</h2>
          {message && <div className="alert success">{message}</div>}
          {event.ticketTypes.map((ticket) => (
            <label className="ticket-row" key={ticket._id}>
              <span>
                <strong>{ticket.name}</strong>
                <small>₹{ticket.price} · {ticket.capacity - ticket.sold} left</small>
              </span>
              <input
                type="number"
                min="0"
                max={ticket.capacity - ticket.sold}
                value={selected[ticket._id] || ""}
                onChange={(inputEvent) => setSelected({ ...selected, [ticket._id]: inputEvent.target.value })}
              />
            </label>
          ))}
          <div className="total-row"><span>Total</span><strong>₹{total}</strong></div>
          {user ? (
            <button className="primary-button full" onClick={book}>Pay and book</button>
          ) : (
            <Link className="primary-button full" to="/login">Login to book</Link>
          )}

          {user && (
            <form className="review-form" onSubmit={submitReview}>
              <h3>Post-event feedback</h3>
              <select value={review.rating} onChange={(event) => setReview({ ...review, rating: Number(event.target.value) })}>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
              </select>
              <textarea placeholder="Share your experience" value={review.comment} onChange={(event) => setReview({ ...review, comment: event.target.value })} />
              <button className="ghost-button" type="submit">Submit review</button>
            </form>
          )}
        </aside>
      </section>
    </main>
  );
}
