import React from "react";
import { useEffect, useMemo, useState } from "react";
import { Bot, Download, Plus, QrCode } from "lucide-react";
import { api } from "../services/api";

const blankEvent = {
  title: "",
  category: "Technology",
  city: "",
  venue: "",
  isOnline: false,
  dateTime: "",
  description: "",
  banner: "",
  speakers: "",
  agenda: "",
  ticketTypes: "General,199,100\nVIP,499,25"
};

export default function OrganizerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [form, setForm] = useState(blankEvent);
  const [aiBullets, setAiBullets] = useState("AI workshop\nStudent demo showcase\nNetworking");
  const [sessions, setSessions] = useState("Opening keynote\nHands-on workshop\nProject demos\nNetworking");
  const [schedule, setSchedule] = useState([]);
  const [ticketCode, setTicketCode] = useState("");
  const [message, setMessage] = useState("");

  const load = () => api("/dashboard/organizer").then(setDashboard);

  useEffect(() => {
    load();
  }, []);

  const stats = dashboard?.stats || { events: 0, registrations: 0, revenue: 0, checkedIn: 0 };

  const ticketTypes = useMemo(
    () =>
      form.ticketTypes
        .split("\n")
        .map((line) => line.split(",").map((part) => part.trim()))
        .filter((parts) => parts.length >= 3)
        .map(([name, price, capacity]) => ({ name, price: Number(price), capacity: Number(capacity) })),
    [form.ticketTypes]
  );

  const createEvent = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      await api("/events", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          speakers: form.speakers.split(",").map((item) => item.trim()).filter(Boolean),
          agenda: form.agenda.split(",").map((item) => item.trim()).filter(Boolean),
          ticketTypes
        })
      });
      setForm(blankEvent);
      setMessage("Event created successfully.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const generateDescription = async () => {
    const data = await api("/ai/generate-description", {
      method: "POST",
      body: JSON.stringify({ bullets: aiBullets })
    });
    setForm({ ...form, description: data.description });
    setMessage(`Description generated using ${data.provider}.`);
  };

  const buildSchedule = async () => {
    const data = await api("/ai/schedule-builder", {
      method: "POST",
      body: JSON.stringify({ sessions })
    });
    setSchedule(data.schedule);
  };

  const checkIn = async () => {
    setMessage("");
    try {
      const data = await api("/orders/checkin", {
        method: "POST",
        body: JSON.stringify({ ticketCode })
      });
      setMessage(data.message);
      setTicketCode("");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const downloadCsv = () => {
    const rows = [
      ["Name", "Email", "Event", "Ticket Code", "Amount", "Check-in"],
      ...(dashboard?.attendees || []).map((item) => [item.name, item.email, item.event, item.ticketCode, item.amount, item.checkInStatus])
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "eventsphere-attendees.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="page">
      <div className="page-heading">
        <p className="eyebrow">Organizer workspace</p>
        <h1>Dashboard</h1>
      </div>

      {message && <div className="alert success">{message}</div>}

      <section className="stats-grid">
        <div><span>Events</span><strong>{stats.events}</strong></div>
        <div><span>Registrations</span><strong>{stats.registrations}</strong></div>
        <div><span>Revenue</span><strong>₹{stats.revenue}</strong></div>
        <div><span>Checked in</span><strong>{stats.checkedIn}</strong></div>
      </section>

      <section className="dashboard-grid">
        <form className="panel" onSubmit={createEvent}>
          <h2><Plus size={20} /> Create event</h2>
          <input placeholder="Event title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <div className="two-col">
            <input placeholder="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            <input placeholder="City" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} required />
          </div>
          <input placeholder="Venue or online link" value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} required />
          <input type="datetime-local" value={form.dateTime} onChange={(event) => setForm({ ...form, dateTime: event.target.value })} required />
          <input placeholder="Banner image URL" value={form.banner} onChange={(event) => setForm({ ...form, banner: event.target.value })} />
          <textarea placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
          <input placeholder="Speakers, comma separated" value={form.speakers} onChange={(event) => setForm({ ...form, speakers: event.target.value })} />
          <input placeholder="Agenda items, comma separated" value={form.agenda} onChange={(event) => setForm({ ...form, agenda: event.target.value })} />
          <label>
            Ticket types: name,price,capacity per line
            <textarea value={form.ticketTypes} onChange={(event) => setForm({ ...form, ticketTypes: event.target.value })} />
          </label>
          <button className="primary-button full">Publish event</button>
        </form>

        <div className="panel stack">
          <h2><Bot size={20} /> AI tools</h2>
          <textarea value={aiBullets} onChange={(event) => setAiBullets(event.target.value)} />
          <button className="ghost-button" onClick={generateDescription}>Generate description</button>
          <textarea value={sessions} onChange={(event) => setSessions(event.target.value)} />
          <button className="ghost-button" onClick={buildSchedule}>Build schedule</button>
          {schedule.map((item) => (
            <div className="schedule-item" key={item.order}>
              <strong>{item.order}. {item.session}</strong>
              <p>{item.reason}</p>
            </div>
          ))}
        </div>

        <div className="panel stack">
          <h2><QrCode size={20} /> Check-in</h2>
          <input placeholder="Enter ticket code" value={ticketCode} onChange={(event) => setTicketCode(event.target.value)} />
          <button className="primary-button full" onClick={checkIn}>Mark checked in</button>
          <button className="ghost-button" onClick={downloadCsv}><Download size={18} /> Download attendee CSV</button>
        </div>
      </section>

      <section className="panel">
        <h2>Attendees</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Event</th><th>Ticket</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {(dashboard?.attendees || []).map((item) => (
                <tr key={item.ticketCode}>
                  <td>{item.name}</td>
                  <td>{item.event}</td>
                  <td>{item.ticketCode}</td>
                  <td>₹{item.amount}</td>
                  <td>{item.checkInStatus.replaceAll("_", " ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
