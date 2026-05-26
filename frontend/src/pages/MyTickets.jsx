import React from "react";
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function MyTickets() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const load = () => api("/orders/mine").then(setOrders);

  useEffect(() => {
    load();
  }, []);

  const requestRefund = async (orderId) => {
    const reason = window.prompt("Reason for refund request?");
    if (!reason) return;
    try {
      await api("/refunds", {
        method: "POST",
        body: JSON.stringify({ orderId, reason })
      });
      setMessage("Refund request submitted.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page">
      <div className="page-heading">
        <p className="eyebrow">Attendee dashboard</p>
        <h1>My tickets</h1>
      </div>
      {message && <div className="alert success">{message}</div>}
      <section className="ticket-grid">
        {orders.map((order) => (
          <article className="ticket-card" key={order._id}>
            <div>
              <p className="eyebrow">{order.paymentStatus}</p>
              <h2>{order.eventId?.title}</h2>
              <p>{order.eventId?.city} · ₹{order.amount}</p>
              <strong>{order.ticketCode}</strong>
              <p className="muted">Check-in: {order.checkInStatus.replaceAll("_", " ")}</p>
            </div>
            <img src={order.qrCode} alt={`QR code for ${order.ticketCode}`} />
            <button className="ghost-button" onClick={() => requestRefund(order._id)}>Request refund</button>
          </article>
        ))}
      </section>
      {!orders.length && <div className="empty-state">No tickets booked yet.</div>}
    </main>
  );
}
