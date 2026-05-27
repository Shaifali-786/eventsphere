import React from "react";
import { Github, Globe2, HeartHandshake, Mail, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <span>
            <Sparkles size={22} />
            EventSphere
          </span>
          <p>
            A DevFusion 2.0 event management platform built by Shaif Ali and Ramkrishna for organisers,
            attendees, QR ticketing, AI event discovery, and check-in workflows.
          </p>
        </div>

        <div className="footer-column">
          <h3>Shaif Ali</h3>
          <p>Backend, database, auth, APIs, QR tickets, payments, AI, deployment setup.</p>
          <a href="https://shaifportfolio.netlify.app/" target="_blank" rel="noreferrer">
            <Globe2 size={16} />
            Portfolio
          </a>
        </div>

        <div className="footer-column">
          <h3>Ramkrishna</h3>
          <p>Frontend, UI/UX, responsive pages, dashboard polish, and API integration.</p>
          <a href="mailto:team.eventsphere@example.com">
            <Mail size={16} />
            Team contact
          </a>
        </div>

        <div className="footer-column">
          <h3>Project</h3>
          <p>React, Vite, Node, Express, MongoDB, JWT, Razorpay test mode, QR, and Gemini fallback AI.</p>
          <a href="https://github.com/" target="_blank" rel="noreferrer">
            <Github size={16} />
            GitHub ready
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>Built for DevFusion 2.0</span>
        <span>
          <HeartHandshake size={16} />
          Team Shaif + Ramkrishna
        </span>
      </div>
    </footer>
  );
}
