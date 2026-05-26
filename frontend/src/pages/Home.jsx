import React from "react";
import { Link } from "react-router-dom";
import { Bot, CheckCircle2, QrCode, Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <main>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="eyebrow">DevFusion 2.0 Hackathon Build</p>
          <h1>EventSphere</h1>
          <p>
            Create events, sell tickets, generate QR passes, check attendees in, and use AI to make event discovery sharper.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to="/events">
              Browse events
            </Link>
            <Link className="ghost-button light" to={user?.role === "organiser" ? "/organizer" : "/register"}>
              Start organizing
            </Link>
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <div>
          <Ticket size={26} />
          <h3>Multi-ticket checkout</h3>
          <p>General, VIP, early-bird, and free tickets in one booking flow.</p>
        </div>
        <div>
          <QrCode size={26} />
          <h3>QR check-in</h3>
          <p>Each order receives a unique QR ticket code for organiser validation.</p>
        </div>
        <div>
          <Bot size={26} />
          <h3>AI event tools</h3>
          <p>Generate descriptions, recommend events, and build smarter schedules.</p>
        </div>
        <div>
          <CheckCircle2 size={26} />
          <h3>Hackathon ready</h3>
          <p>Seed data, demo users, README, and deployment-focused structure.</p>
        </div>
      </section>
    </main>
  );
}
