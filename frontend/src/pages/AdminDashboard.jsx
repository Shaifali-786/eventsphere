import React from "react";
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");

  const load = () => api("/dashboard/admin").then(setData);

  useEffect(() => {
    load();
  }, []);

  const decideRefund = async (id, status) => {
    try {
      await api(`/refunds/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, decisionNote: `Marked ${status} by admin` })
      });
      setMessage(`Refund ${status}.`);
      load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const stats = data?.stats || { users: 0, events: 0, orders: 0, revenue: 0 };

  return (
    <main className="page">
      <div className="page-heading">
        <p className="eyebrow">Platform management</p>
        <h1>Admin dashboard</h1>
      </div>

      {message && <div className="alert success">{message}</div>}

      <section className="stats-grid">
        <div><span>Users</span><strong>{stats.users}</strong></div>
        <div><span>Events</span><strong>{stats.events}</strong></div>
        <div><span>Orders</span><strong>{stats.orders}</strong></div>
        <div><span>Sales</span><strong>₹{stats.revenue}</strong></div>
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <h2>Users</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {(data?.users || []).map((user) => (
                  <tr key={user._id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <h2>Refund requests</h2>
          <div className="refund-list">
            {(data?.refunds || []).map((refund) => (
              <article className="refund-card" key={refund._id}>
                <strong>{refund.attendeeId?.name}</strong>
                <p>{refund.reason}</p>
                <span>{refund.status}</span>
                {refund.status === "pending" && (
                  <div className="button-row">
                    <button className="ghost-button" onClick={() => decideRefund(refund._id, "approved")}>Approve</button>
                    <button className="ghost-button danger" onClick={() => decideRefund(refund._id, "rejected")}>Reject</button>
                  </div>
                )}
              </article>
            ))}
            {!data?.refunds?.length && <p className="muted">No refund requests yet.</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
