import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useReveal from "../../hooks/useReveal";
import "./Events.css";

type CharityEvent = {
    _id: string;
    title: string;
    date: string;
    time: string;
    location: string;
    category: string;
    capacity: number;
    registered: number;
    description: string;
    organizer: string;
    points: number;
};

type EventRegistration = {
    _id: string;
    event: CharityEvent;
    points: number;
    createdAt: string;
};

type Notice = {
    type: "success" | "error" | "info";
    text: string;
};

const API_BASE = "http://localhost:5000/api";

export default function Events() {
    useReveal();
    const navigate = useNavigate();
    const [events, setEvents] = useState<CharityEvent[]>([]);
    const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [notice, setNotice] = useState<Notice | null>(null);
    const timerRef = useRef<number | null>(null);

    const token = localStorage.getItem("token");

    const getErrorMessage = async (res: Response, fallback: string) => {
        try {
            const data = await res.json();
            return data?.message ? `${fallback} ${data.message}` : fallback;
        } catch {
            return fallback;
        }
    };

    const showNotice = (type: Notice["type"], text: string) => {
        setNotice({ type, text });
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
            setNotice(null);
        }, 3200);
    };

    const loadEvents = async () => {
        setLoading(true);
        console.log("Loading events from:", `${API_BASE}/events`);
        try {
            const res = await fetch(`${API_BASE}/events`);
            console.log("Events response status:", res.status);
            if (res.ok) {
                const data = await res.json();
                console.log("Loaded events:", data.length, "events");
                setEvents(data);
            } else {
                const message = await getErrorMessage(res, "Could not load events.");
                console.error("Failed to load events:", message);
                showNotice("error", message);
            }
        } catch (error) {
            console.error("Network error loading events:", error);
            showNotice("error", "Network error while loading events.");
        } finally {
            setLoading(false);
        }
    };

    const loadRegistrations = async () => {
        if (!token) {
            setRegistrations([]);
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/events/my-registrations`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setRegistrations(data);
            } else {
                const message = await getErrorMessage(
                    res,
                    "Could not load registrations."
                );
                showNotice("error", message);
            }
        } catch (error) {
            showNotice("error", "Network error while loading registrations.");
        }
    };

    useEffect(() => {
        loadEvents();
        loadRegistrations();
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const joinedIds = useMemo(
        () => new Set(registrations.map((registration) => registration.event?._id)),
        [registrations]
    );

    const categories = useMemo(() => {
        const unique = Array.from(new Set(events.map((event) => event.category)));
        return ["All", ...unique];
    }, [events]);

    const filteredEvents = useMemo(() => {
        const filtered = events.filter((event) => {
            const matchesCategory =
                category === "All" || event.category === category;
            const matchesQuery =
                query.trim().length === 0 ||
                event.title.toLowerCase().includes(query.toLowerCase()) ||
                event.location.toLowerCase().includes(query.toLowerCase());
            return matchesCategory && matchesQuery;
        });
        console.log("Filtered events:", filtered.length, "out of", events.length);
        return filtered;
    }, [events, category, query]);

    const myEvents = registrations.map((registration) => registration.event);

    const formatDate = (date: string, time: string) => {
        const dateTime = new Date(`${date}T${time}`);
        if (Number.isNaN(dateTime.getTime())) return `${date} ${time}`;
        return `${dateTime.toLocaleDateString()} at ${dateTime.toLocaleTimeString(
            [],
            { hour: "2-digit", minute: "2-digit" }
        )}`;
    };

    const handleJoin = async (event: CharityEvent) => {
        if (!token) {
            showNotice("info", "Please sign in to join this event.");
            navigate("/login");
            return;
        }
        if (joinedIds.has(event._id)) {
            showNotice("info", "You are already registered.");
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/events/${event._id}/register`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const registration = await res.json();
                setRegistrations((prev) => [
                    ...prev,
                    { ...registration, event }
                ]);
                setEvents((prev) =>
                    prev.map((item) =>
                        item._id === event._id
                            ? { ...item, registered: item.registered + 1 }
                            : item
                    )
                );
                showNotice("success", "Registration confirmed. See you there!");
            } else {
                const message = await getErrorMessage(
                    res,
                    "Could not register."
                );
                showNotice("error", message);
            }
        } catch (error) {
            showNotice("error", "Network error while registering.");
        }
    };

    const handleLeave = async (event: CharityEvent) => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/events/${event._id}/register`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setRegistrations((prev) =>
                    prev.filter((registration) => registration.event._id !== event._id)
                );
                setEvents((prev) =>
                    prev.map((item) =>
                        item._id === event._id
                            ? { ...item, registered: Math.max(item.registered - 1, 0) }
                            : item
                    )
                );
                showNotice("info", "You have left the event.");
            } else {
                const message = await getErrorMessage(res, "Could not leave event.");
                showNotice("error", message);
            }
        } catch (error) {
            showNotice("error", "Network error while leaving event.");
        }
    };

    return (
        <main className="events-page page-fade">
            <div className="events-shell reveal">
                <section className="page-header">
                    <h1>Join a Charity Event</h1>
                    <p>Pick an event, reserve your spot, and earn reward points.</p>
                </section>

                {notice && <div className={`notice ${notice.type}`}>{notice.text}</div>}

                <div className="events-toolbar reveal">
                    <div className="event-search">
                        <label>
                            Search events
                            <input
                                type="text"
                                value={query}
                                placeholder="Search by event or location"
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </label>
                    </div>
                    <div className="event-filter">
                        <label>
                            Category
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </div>

                <section className="events-panel reveal">
                    <h2>Your registrations</h2>
                    {myEvents.length === 0 ? (
                        <p className="empty-state">
                            You are not registered for any events yet.
                        </p>
                    ) : (
                        <div className="events-list">
                            {myEvents.map((event) => (
                                <article key={event._id} className="event-card joined">
                                    <div>
                                        <h3>{event.title}</h3>
                                        <p className="event-meta">
                                            {formatDate(event.date, event.time)} -{" "}
                                            {event.location}
                                        </p>
                                        <p className="event-sub">
                                            Organizer: {event.organizer}
                                        </p>
                                    </div>
                                    <div className="event-actions">
                                        <span className="status-pill status-joined">
                                            Registered
                                        </span>
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => handleLeave(event)}
                                        >
                                            Leave event
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="events-grid">
                    {loading ? (
                        <p className="empty-state">Loading events...</p>
                    ) : filteredEvents.length === 0 ? (
                        <p className="empty-state">No events match your search.</p>
                    ) : (
                        filteredEvents.map((event) => {
                            const seatsLeft = Math.max(
                                event.capacity - event.registered,
                                0
                            );
                            const fill = Math.min(
                                (event.registered / event.capacity) * 100,
                                100
                            );
                            const isJoined = joinedIds.has(event._id);
                            return (
                                <article
                                    key={event._id}
                                    className={`event-card card-glow reveal ${
                                        isJoined ? "joined" : ""
                                    }`}
                                >
                                    <header className="event-header">
                                        <div>
                                            <h2>{event.title}</h2>
                                            <p className="event-meta">
                                                {formatDate(event.date, event.time)}
                                            </p>
                                        </div>
                                        <span className="event-badge">
                                            {event.category}
                                        </span>
                                    </header>

                                    <p className="event-location">{event.location}</p>
                                    <p className="event-description">
                                        {event.description}
                                    </p>
                                    <p className="event-sub">
                                        Organizer: {event.organizer}
                                    </p>

                                    <div className="seat-bar">
                                        <span style={{ width: `${fill}%` }} />
                                    </div>
                                    <div className="seat-meta">
                                        <span>{event.registered} registered</span>
                                        <span>{seatsLeft} seats left</span>
                                    </div>

                                    <div className="event-footer">
                                        <div className="event-reward">
                                            Earn {event.points} points
                                        </div>
                                        <div className="event-actions">
                                            {isJoined ? (
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={() => handleLeave(event)}
                                                >
                                                    Leave event
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="btn-primary"
                                                    disabled={seatsLeft === 0}
                                                    onClick={() => handleJoin(event)}
                                                >
                                                    {seatsLeft === 0
                                                        ? "Event full"
                                                        : "Join event"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })
                    )}
                </section>
            </div>
        </main>
    );
}
