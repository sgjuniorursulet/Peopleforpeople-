import useReveal from "../../hooks/useReveal";
import "./Events.css";

type EventItem = {
    title: string;
    date: string;
    location: string;
    description: string;
};

export default function Events() {
    useReveal();

    const events: EventItem[] = [
        {
            title: "Charity Marathon 2025",
            date: "March 18, 2025",
            location: "Central City Park",
            description: "Run or walk to support healthcare and social programs.",
        },
        {
            title: "Blood Donation Awareness Day",
            date: "April 5, 2025",
            location: "Community Hall",
            description:
                "Talks, Q&A and workshops on safe blood donation practices.",
        },
        {
            title: "Food Drive Festival",
            date: "May 22, 2025",
            location: "Riverfront Center",
            description:
                "Help collect and distribute food packages to vulnerable families.",
        },
    ];

    function joinEvent(title: string) {
        alert(`You joined: ${title}`);
    }

    return (
        <main className="events-page page-fade">
            <div className="events-shell reveal">
                <section className="page-header">
                    <h1>Upcoming Charity Events</h1>
                    <p>Participate in local and regional actions with real impact.</p>
                </section>

                <div className="events-list">
                    {events.map((event) => (
                        <article key={event.title} className="event-card card-glow reveal">
                            <header className="event-header">
                                <h2>{event.title}</h2>
                                <span className="event-date">{event.date}</span>
                            </header>

                            <p className="event-location">{event.location}</p>
                            <p className="event-description">{event.description}</p>

                            <button
                                className="btn-secondary event-btn"
                                onClick={() => joinEvent(event.title)}
                            >
                                Join event
                            </button>
                        </article>
                    ))}
                </div>
            </div>
        </main>
    );
}
