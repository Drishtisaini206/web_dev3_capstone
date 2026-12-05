import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const COSMIC_STYLES = `
  :root {
    --bg-black: #000000;
    --bg-surface: #0b0b10;
    --bg-card: rgba(14, 14, 22, 0.9);
    --border-subtle: rgba(127, 58, 237, 0.35);
    --border-lime: rgba(198, 255, 52, 0.7);
    --text-main: #f4f4f6;
    --text-muted: #9ca3af;
    --violet: #7F3AED;
    --lime: #C6FF34;
    --success: #C6FF34;
    --danger: #f87171;
  }

  @keyframes epOrbitA {
    0%, 100% {
      transform: translate(0px, 0px) scale(1);
    }
    50% {
      transform: translate(35px, 22px) scale(1.06);
    }
  }

  @keyframes epOrbitB {
    0%, 100% {
      transform: translate(0px, 0px) scale(1);
    }
    50% {
      transform: translate(-30px, -20px) scale(1.05);
    }
  }

  @keyframes epFloatCard {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-4px);
    }
  }

  @keyframes epPulseGlow {
    0%, 100% {
      box-shadow: 0 0 8px rgba(198, 255, 52, 0.45);
      transform: scale(1);
    }
    50% {
      box-shadow: 0 0 14px rgba(198, 255, 52, 0.85);
      transform: scale(1.12);
    }
  }

  @keyframes epRiseIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes epSweep {
    0% {
      left: -120%;
    }
    60%, 100% {
      left: 140%;
    }
  }

  @keyframes epMarquee {
    0% {
      transform: translate3d(0%, 0, 0);
    }
    100% {
      transform: translate3d(-50%, 0, 0);
    }
  }

  html {
    scroll-behavior: smooth;
    scroll-padding-top: 64px;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: var(--bg-black);
    color: var(--text-main);
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 13px;
    min-height: 100vh;
    overflow-x: hidden;
    position: relative;
  }

  body::before,
  body::after {
    content: "";
    position: fixed;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
    filter: blur(80px);
  }

  body::before {
    width: 360px;
    height: 360px;
    top: -80px;
    left: -70px;
    background: radial-gradient(circle, rgba(127, 58, 237, 0.28), transparent 70%);
    animation: epOrbitA 12s ease-in-out infinite;
  }

  body::after {
    width: 320px;
    height: 320px;
    bottom: -70px;
    right: -60px;
    background: radial-gradient(circle, rgba(198, 255, 52, 0.14), transparent 70%);
    animation: epOrbitB 14s ease-in-out infinite;
  }

  .ep-page {
    position: relative;
    z-index: 1;
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 18px 60px;
  }

  .ep-sticky-header {
    position: sticky;
    top: 0;
    z-index: 50;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    background: rgba(0, 0, 0, 0.92);
    backdrop-filter: blur(12px);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.75);
  }

  .ep-topbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    max-width: 1120px;
    margin: 0 auto;
    padding: 10px 18px;
  }

  .ep-marquee-wrap {
    width: 100%;
    overflow: hidden;
    background: linear-gradient(90deg, var(--violet), #4c1d95, var(--violet));
    border-top: 1px solid var(--border-subtle);
    border-bottom: 1px solid var(--border-lime);
    padding: 9px 0;
  }

  .ep-marquee-wrap:hover .ep-marquee-track {
    animation-play-state: paused;
  }

  .ep-marquee-track {
    display: flex;
    width: max-content;
    will-change: transform;
    animation: epMarquee 16s linear infinite;
  }

  .ep-marquee-group {
    display: flex;
    align-items: center;
    gap: 22px;
    padding-right: 22px;
  }

  .ep-marquee-link {
    color: #ffffff;
    text-decoration: none;
    font-size: 0.82rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    white-space: nowrap;
    transition: color 0.18s ease;
  }

  .ep-marquee-link:hover {
    color: var(--lime);
  }

  .ep-marquee-star {
    color: var(--lime);
    font-size: 0.85rem;
    font-weight: 700;
    user-select: none;
  }

  .ep-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .ep-brand-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--lime);
    animation: epPulseGlow 2.4s ease-in-out infinite;
  }

  .ep-hero {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
    margin-top: 18px;
    padding: 20px;
    border-radius: 18px;
    background: linear-gradient(135deg, rgba(127, 58, 237, 0.22), rgba(0, 0, 0, 0.96));
    border: 1px solid var(--border-subtle);
    margin-bottom: 18px;
    animation: epRiseIn 0.55s ease-out both;
  }

  @media (max-width: 820px) {
    .ep-hero {
      grid-template-columns: 1fr;
    }
  }

  .ep-hero h1 {
    margin: 0 0 8px;
    font-size: 1.45rem;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: #ffffff;
  }

  .ep-hero p {
    margin: 0;
    font-size: 0.84rem;
    color: var(--text-muted);
    line-height: 1.45;
  }

  .ep-stats-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    align-content: center;
  }

  .ep-stat-box {
    padding: 12px;
    border-radius: 12px;
    background: var(--bg-black);
    border: 1px solid var(--border-subtle);
    animation: epFloatCard 4s ease-in-out infinite;
  }

  .ep-stat-box:nth-child(2) {
    animation-delay: 0.6s;
  }

  .ep-stat-box:nth-child(3) {
    animation-delay: 1.2s;
  }

  .ep-stat-label {
    font-size: 0.72rem;
    color: var(--text-muted);
    margin-bottom: 4px;
  }

  .ep-stat-value {
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--lime);
  }

  .ep-panel {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 16px;
    padding: 16px 18px;
    margin-bottom: 18px;
    animation: epRiseIn 0.55s ease-out both;
  }

  .ep-panel h2 {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: #ffffff;
  }

  .ep-panel h3 {
    margin: 0 0 6px;
    font-size: 0.92rem;
    font-weight: 700;
    color: #ffffff;
  }

  .ep-section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 12px;
  }

  .ep-showcase-row {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
  }

  .ep-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 12px;
  }

  .ep-card {
    background: var(--bg-black);
    border: 1px solid var(--border-subtle);
    border-radius: 14px;
    padding: 14px;
    transition: transform 0.2s ease, border-color 0.2s ease;
  }

  .ep-card:hover {
    transform: translateY(-3px);
    border-color: var(--violet);
  }

  .ep-badge {
    display: inline-block;
    padding: 3px 8px;
    border-radius: 999px;
    font-size: 0.68rem;
    font-weight: 700;
    background: var(--violet);
    color: var(--lime);
    margin-bottom: 8px;
  }

  .ep-hero .ep-badge {
    animation: epPulseGlow 2.8s ease-in-out infinite;
  }

  .ep-price {
    font-size: 0.92rem;
    font-weight: 700;
    color: var(--lime);
    margin: 6px 0 10px;
  }

  .ep-muted {
    color: var(--text-muted);
    font-size: 0.8rem;
    margin: 4px 0;
  }

  .ep-form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
    gap: 10px;
    margin-bottom: 10px;
  }

  .ep-input,
  .ep-select {
    width: 100%;
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-black);
    color: var(--text-main);
    font-size: 0.82rem;
    outline: none;
    transition: border-color 0.2s ease;
  }

  .ep-input:focus,
  .ep-select:focus {
    border-color: var(--lime);
  }

  .ep-btn {
    position: relative;
    overflow: hidden;
    padding: 7px 13px;
    border-radius: 10px;
    border: none;
    background: var(--lime);
    color: #000000;
    font-weight: 700;
    font-size: 0.78rem;
    cursor: pointer;
    transition: transform 0.18s ease, filter 0.18s ease;
  }

  .ep-btn::after {
    content: "";
    position: absolute;
    top: 0;
    left: -120%;
    width: 60%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
    transform: skewX(-20deg);
    pointer-events: none;
  }

  .ep-btn:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }

  .ep-btn:hover::after {
    animation: epSweep 0.8s ease forwards;
  }

  .ep-btn-ghost {
    padding: 6px 12px;
    border-radius: 10px;
    border: 1px solid var(--violet);
    background: rgba(127, 58, 237, 0.18);
    color: #ffffff;
    font-weight: 600;
    font-size: 0.76rem;
    cursor: pointer;
    transition: border-color 0.2s ease, background 0.2s ease;
  }

  .ep-btn-ghost:hover {
    border-color: var(--lime);
    background: rgba(127, 58, 237, 0.32);
  }

  .ep-btn-danger {
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid rgba(248, 113, 113, 0.45);
    background: rgba(248, 113, 113, 0.14);
    color: #fecaca;
    font-weight: 600;
    font-size: 0.74rem;
    cursor: pointer;
  }

  .ep-banner {
    padding: 9px 14px;
    border-radius: 12px;
    background: rgba(127, 58, 237, 0.22);
    border: 1px solid var(--violet);
    color: var(--lime);
    font-size: 0.82rem;
    font-weight: 600;
    margin-bottom: 16px;
    animation: epRiseIn 0.3s ease-out both;
  }

  .ep-status-confirmed {
    color: var(--success);
    font-weight: 600;
  }

  .ep-status-cancelled {
    color: var(--danger);
    font-weight: 600;
  }

  @media (prefers-reduced-motion: reduce) {
    body::before,
    body::after,
    .ep-marquee-track,
    .ep-hero,
    .ep-panel,
    .ep-stat-box,
    .ep-brand-dot,
    .ep-hero .ep-badge,
    .ep-btn::after {
      animation: none !important;
    }
  }
`;

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [seats, setSeats] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [orgEvents, setOrgEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [attendees, setAttendees] = useState([]);

  async function loadEvents() {
    try {
      const res = await fetch(`${API_URL}/api/events`);
      const data = await res.json();
      if (res.ok) {
        setEvents(Array.isArray(data) ? data : data.events || []);
      }
    } catch (err) {
      setMessage("Could not load events from server.");
    }
  }

  async function loadBookings(authToken) {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/api/bookings/my`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        setBookings(Array.isArray(data) ? data : data.bookings || []);
      }
    } catch (err) {
      setMessage("Could not load bookings.");
    }
  }

  async function loadOrganizerEvents(authToken) {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/api/bookings/organizer/events`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        setOrgEvents(Array.isArray(data) ? data : data.events || []);
      }
    } catch (err) {
      setMessage("Could not load organizer events.");
    }
  }

  async function handleViewAttendees(eventId) {
    if (!token || !eventId) return;
    setSelectedEventId(eventId);
    try {
      const res = await fetch(
        `${API_URL}/api/bookings/organizer/events/${eventId}/attendees`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (res.ok) {
        setAttendees(Array.isArray(data) ? data : data.attendees || []);
      } else {
        setAttendees([]);
        setMessage(data.message || "Could not load attendees.");
      }
    } catch (err) {
      setAttendees([]);
      setMessage("Error loading attendees.");
    }
  }

  useEffect(() => {
    loadEvents();
    if (token) {
      loadBookings(token);
      loadOrganizerEvents(token);
    } else {
      setBookings([]);
      setOrgEvents([]);
      setSelectedEventId("");
      setAttendees([]);
    }
  }, [token]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setMessage("");
    const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      authMode === "login" ? { email, password } : { name, email, password, role };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || "Authentication failed.");
        return;
      }
      if (data.token) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
      }
      setMessage(data.message || "Success!");
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setMessage("Server error during authentication.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken("");
    setBookings([]);
    setOrgEvents([]);
    setSelectedEventId("");
    setAttendees([]);
    setMessage("Logged out.");
  }

  async function handleCreateEvent(e) {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          category,
          venue: location,
          date,
          price: Number(price),
          totalSeats: Number(seats),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || "Could not create event.");
        return;
      }
      setTitle("");
      setDate("");
      setLocation("");
      setPrice("");
      setSeats("");
      setDescription("");
      setCategory("");
      setMessage("Event created.");
      loadEvents();
      if (token) {
        loadOrganizerEvents(token);
      }
    } catch (err) {
      setMessage("Error creating event.");
    }
  }
  async function handleBookEvent(eventId) {
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId, ticketsBooked: 1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || "Booking failed.");
        return;
      }
      setMessage("Ticket booked!");
      loadBookings(token);
      loadEvents();
      if (token) {
        loadOrganizerEvents(token);
        if (selectedEventId === eventId) {
          handleViewAttendees(eventId);
        }
      }
    } catch (err) {
      setMessage("Error booking ticket.");
    }
  }

  const handleCancelBooking = async (bookingId) => {
    try {
      const res = await fetch(`${API_URL}/api/bookings/${bookingId}/cancel`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || "Failed to cancel booking");
        return;
      }
      setMessage("Booking cancelled.");
      loadBookings(token);
      loadEvents();
      if (token) {
        loadOrganizerEvents(token);
        if (selectedEventId) {
          handleViewAttendees(selectedEventId);
        }
      }
    } catch (err) {
      setMessage("Error cancelling booking.");
    }
  };

  const categories = [
    "All",
    ...Array.from(new Set(events.map((ev) => ev.category).filter(Boolean))),
  ];

  const filteredEvents = events.filter((ev) => {
    const matchesCategory =
      selectedCategory === "All" || ev.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (ev.title && ev.title.toLowerCase().includes(q)) ||
      (ev.venue && ev.venue.toLowerCase().includes(q)) ||
      (ev.category && ev.category.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  const totalTicketsSold = orgEvents.reduce(
    (sum, item) => sum + (item.ticketsSold ?? item.ticketsBooked ?? 0),
    0
  );
  const totalRevenue = orgEvents.reduce(
    (sum, item) => sum + (item.revenue ?? item.totalRevenue ?? 0),
    0
  );

  const marqueeItems = [
    { label: "Popular Events", href: "#popular-events" },
    { label: "Explore Events", href: "#explore-events" },
    ...(token
      ? [
          { label: "Create Event", href: "#create-event" },
          { label: "Organizer Dashboard", href: "#organizer-dashboard" },
          { label: "My Bookings", href: "#my-bookings" },
        ]
      : [{ label: "Account Access", href: "#auth-section" }]),
    { label: "Popular Events", href: "#popular-events" },
    { label: "Explore Events", href: "#explore-events" },
  ];

  return (
    <>
      <style>{COSMIC_STYLES}</style>
      <div className="ep-page">
        <div className="ep-sticky-header">
          <header className="ep-topbar">
            <div className="ep-brand">
              <span className="ep-brand-dot" />
              <span>EventPass</span>
            </div>
            <div>
              {token ? (
                <button type="button" className="ep-btn-ghost" onClick={handleLogout}>
                  Logout
                </button>
              ) : (
                <span className="ep-muted">Sign in to book passes or manage events</span>
              )}
            </div>
          </header>

          <div className="ep-marquee-wrap" aria-label="Quick section navigation">
            <div className="ep-marquee-track">
              {[0, 1].map((dupIdx) => (
                <div key={dupIdx} className="ep-marquee-group" aria-hidden={dupIdx === 1}>
                  {marqueeItems.map((item, i) => (
                    <span
                      key={`${dupIdx}-${i}`}
                      style={{ display: "inline-flex", alignItems: "center", gap: "22px" }}
                    >
                      <a className="ep-marquee-link" href={item.href}>
                        {item.label}
                      </a>
                      <span className="ep-marquee-star">✦</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="ep-hero">
          <div>
            <span className="ep-badge">LIVE EVENT PASSES &amp; ORGANIZER HUB</span>
            <h1>Discover, Book &amp; Manage Iconic Live Events</h1>
            <p>
              Instant seat reservations, verified ticket codes, and real-time organizer
              analytics in a dark cosmic workspace.
            </p>
          </div>
          <div className="ep-stats-row">
            <div className="ep-stat-box">
              <div className="ep-stat-label">Events</div>
              <div className="ep-stat-value">{events.length}</div>
            </div>
            <div className="ep-stat-box">
              <div className="ep-stat-label">Tickets Sold</div>
              <div className="ep-stat-value">{totalTicketsSold}</div>
            </div>
            <div className="ep-stat-box">
              <div className="ep-stat-label">Revenue</div>
              <div className="ep-stat-value">₹{totalRevenue}</div>
            </div>
          </div>
        </section>

        {message && <div className="ep-banner">{message}</div>}

        {!token && (
          <section id="auth-section" className="ep-panel">
            <div className="ep-section-head">
              <h2>{authMode === "login" ? "Login" : "Register"}</h2>
              <button
                type="button"
                className="ep-btn-ghost"
                onClick={() =>
                  setAuthMode(authMode === "login" ? "register" : "login")
                }
              >
                {authMode === "login"
                  ? "Need an account? Register"
                  : "Have an account? Login"}
              </button>
            </div>
            <form onSubmit={handleAuthSubmit}>
              <div className="ep-form-grid">
                {authMode === "register" && (
                  <input
                    className="ep-input"
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                )}
                <input
                  className="ep-input"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  className="ep-input"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {authMode === "register" && (
                  <select
                    className="ep-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="user">Attendee (User)</option>
                    <option value="organizer">Organizer</option>
                  </select>
                )}
              </div>
              <button type="submit" className="ep-btn">
                {authMode === "login" ? "Login" : "Create Account"}
              </button>
            </form>
          </section>
        )}

        {token && (
          <section id="create-event" className="ep-panel">
            <h2>Create Event</h2>
            <form onSubmit={handleCreateEvent}>
              <div className="ep-form-grid">
                <input
                  className="ep-input"
                  type="text"
                  placeholder="Event Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <input
                  className="ep-input"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
                <input
                  className="ep-input"
                  type="text"
                  placeholder="Location / Venue"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
                <input
                  className="ep-input"
                  type="number"
                  placeholder="Price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
                <input
                  className="ep-input"
                  type="number"
                  placeholder="Seats"
                  value={seats}
                  onChange={(e) => setSeats(e.target.value)}
                  required
                />
                <select
                  className="ep-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Select Category</option>
                  <option value="Tech">Tech</option>
                  <option value="Music">Music</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar</option>
                  <option value="Conference">Conference</option>
                </select>
              </div>
              <div className="ep-form-grid">
                <input
                  className="ep-input"
                  type="text"
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <button type="submit" className="ep-btn">
                Add Event
              </button>
            </form>
          </section>
        )}

        {events.length > 0 && (
          <section id="popular-events" className="ep-panel">
            <div className="ep-section-head">
              <h2>Popular This Week</h2>
              <span className="ep-muted">Featured passes</span>
            </div>
            <div className="ep-showcase-row">
              {events.slice(0, 4).map((ev) => (
                <div key={ev._id} className="ep-card">
                  <span className="ep-badge">{ev.category || "Event"}</span>
                  <h3>{ev.title}</h3>
                  <p className="ep-muted">
                    {ev.venue} —{" "}
                    {ev.date ? new Date(ev.date).toLocaleDateString() : ""}
                  </p>
                  <div className="ep-price">₹{ev.price}</div>
                  {token && (
                    <button
                      type="button"
                      className="ep-btn"
                      onClick={() => handleBookEvent(ev._id)}
                    >
                      Book Ticket
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="explore-events" className="ep-panel">
          <div className="ep-section-head">
            <h2>Explore Events</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <input
                className="ep-input"
                style={{ width: "210px" }}
                type="text"
                placeholder="Search events by title or venue"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="ep-select"
                style={{ width: "155px" }}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <p className="ep-muted">No events found.</p>
          ) : (
            <div className="ep-grid">
              {filteredEvents.map((ev) => (
                <div key={ev._id} className="ep-card">
                  <span className="ep-badge">{ev.category || "General"}</span>
                  <h3>{ev.title}</h3>
                  <p className="ep-muted">
                    {ev.venue} —{" "}
                    {ev.date ? new Date(ev.date).toLocaleDateString() : ""}
                  </p>
                  {ev.description && <p className="ep-muted">{ev.description}</p>}
                  <div className="ep-price">₹{ev.price}</div>
                  {typeof ev.availableSeats === "number" && (
                    <p className="ep-muted">Available Seats: {ev.availableSeats}</p>
                  )}
                  {token && (
                    <button
                      type="button"
                      className="ep-btn"
                      onClick={() => handleBookEvent(ev._id)}
                    >
                      Book Ticket
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {token && (
          <section id="organizer-dashboard" className="ep-panel">
            <h2>Organizer Dashboard</h2>
            {orgEvents.length === 0 ? (
              <p className="ep-muted">No organizer events loaded yet.</p>
            ) : (
              <div className="ep-grid" style={{ marginTop: "12px" }}>
                {orgEvents.map((item) => {
                  const ev = item.event || item;
                  const evId = ev._id || item.eventId;
                  return (
                    <div key={evId} className="ep-card">
                      <h3>{ev.title}</h3>
                      <p className="ep-muted">
                        Tickets Sold:{" "}
                        <strong style={{ color: "#ffffff" }}>
                          {item.ticketsSold ?? item.ticketsBooked ?? 0}
                        </strong>{" "}
                        | Revenue:{" "}
                        <strong style={{ color: "#C6FF34" }}>
                          ₹{item.revenue ?? item.totalRevenue ?? 0}
                        </strong>
                      </p>
                      <button
                        type="button"
                        className="ep-btn"
                        onClick={() => handleViewAttendees(evId)}
                      >
                        View Attendees
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedEventId && (
              <div className="ep-card" style={{ marginTop: "14px" }}>
                <h3>Attendees</h3>
                {attendees.length === 0 ? (
                  <p className="ep-muted">No attendees for this event yet.</p>
                ) : (
                  attendees.map((att) => (
                    <div
                      key={att._id}
                      style={{
                        padding: "8px 0",
                        borderBottom: "1px solid rgba(127, 58, 237, 0.25)",
                        fontSize: "0.8rem",
                      }}
                    >
                      <strong>{att.user?.name || "Attendee"}</strong>{" "}
                      <span className="ep-muted">({att.user?.email || ""})</span>{" "}
                      — Tickets: {att.ticketsBooked} | Code:{" "}
                      <strong>{att.ticketCode}</strong> | Status:{" "}
                      <span
                        className={
                          att.status === "cancelled"
                            ? "ep-status-cancelled"
                            : "ep-status-confirmed"
                        }
                      >
                        {att.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {token && (
          <section id="my-bookings" className="ep-panel">
            <h2>My Bookings</h2>
            {bookings.length === 0 ? (
              <p className="ep-muted">No bookings yet.</p>
            ) : (
              <div className="ep-grid" style={{ marginTop: "12px" }}>
                {bookings.map((b) => (
                  <div key={b._id} className="ep-card">
                    <div>
                      <strong>Event:</strong> {b.event?.title || b.event}
                    </div>
                    <div>
                      <strong>Ticket Code:</strong> {b.ticketCode}
                    </div>
                    <div>
                      <strong>Tickets:</strong> {b.ticketsBooked} |{" "}
                      <strong>Total:</strong> ₹{b.totalAmount}
                    </div>
                    <div style={{ marginTop: "4px" }}>
                      <strong>Status:</strong>{" "}
                      <span
                        className={
                          b.status === "cancelled"
                            ? "ep-status-cancelled"
                            : "ep-status-confirmed"
                        }
                      >
                        {b.status}
                      </span>
                    </div>
                    {b.status !== "cancelled" && (
                      <div style={{ marginTop: "10px" }}>
                        <button
                          type="button"
                          className="ep-btn-danger"
                          onClick={() => handleCancelBooking(b._id)}
                        >
                          Cancel Booking
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}

export default App;