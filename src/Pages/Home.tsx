import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useReveal from "../hooks/useReveal";
import "./Home.css";

type Stat = {
    label: string;
    value: number;
    suffix?: string;
};

function CountUpStat({ label, value, suffix = "+" }: Stat) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start: number | null = null;
        const duration = 1200; // ms

        const step = (timestamp: number) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            const current = Math.floor(progress * value);
            setCount(current);
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    }, [value]);

    return (
        <div className="stat-card reveal">
            <div className="stat-value">
                {count}
                {suffix}
            </div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

export default function Home() {
    useReveal();

    // hero spotlight parallax
    useEffect(() => {
        const hero = document.querySelector(".hero-section") as HTMLElement | null;
        const spotlight = document.querySelector(
            ".hero-spotlight"
        ) as HTMLElement | null;

        if (!hero || !spotlight) return;

        const handleMove = (e: MouseEvent) => {
            const rect = hero.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            spotlight.style.setProperty("--spot-x", `${x}px`);
            spotlight.style.setProperty("--spot-y", `${y}px`);
        };

        hero.addEventListener("mousemove", handleMove);
        return () => hero.removeEventListener("mousemove", handleMove);
    }, []);

    const stats: Stat[] = [
        { label: "Registered donors", value: 2500 },
        { label: "Charity events hosted", value: 134 },
        { label: "Active causes", value: 19 },
    ];

    return (
        <main className="home-page page-fade">
            <div className="home-shell reveal">
                <div className="hero-bg-shape" />
                <div className="hero-spotlight" />
                <div className="particles">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                </div>

                <section className="hero-section">
                    <p className="hero-kicker">Community • Health • Kindness</p>

                    <h1 className="hero-title">
                        Connecting donors, volunteers and{" "}
                        <span className="hero-accent">people in need</span>.
                    </h1>

                    <p className="hero-subtitle">
                        A clear, modern platform for blood donation appointments, events,
                        causes and rewards — designed for real people and real impact.
                    </p>

                    <div className="hero-actions">
                        <Link to="/appointments" className="btn-primary">
                            Schedule Donation
                        </Link>

                        <Link to="/events" className="btn-secondary">
                            Explore Events
                        </Link>
                    </div>
                </section>

                <div className="section-divider reveal"></div>

                <section className="home-grid">
                    <article className="home-card card-glow reveal">
                        <svg className="icon" viewBox="0 0 24 24">
                            <path d="M12 2C8 7 6 10 6 13a6 6 0 0012 0c0-3-2-6-6-11z" />
                        </svg>
                        <h3>Blood Donations</h3>
                        <p>Choose date, time and donation center in a few clicks.</p>
                        <Link to="/appointments">Go to appointments →</Link>
                    </article>

                    <article className="home-card card-glow reveal">
                        <svg className="icon" viewBox="0 0 24 24">
                            <path d="M3 7h18M3 12h18M3 17h18" />
                        </svg>
                        <h3>Charity Events</h3>
                        <p>Join marathons, food drives and awareness campaigns.</p>
                        <Link to="/events">See events →</Link>
                    </article>

                    { /*<article className="home-card card-glow reveal">
                        <svg className="icon" viewBox="0 0 24 24">
                            <path d="M12 17l-5-5h10l-5 5z" />
                        </svg>
                        <h3>Causes & Rewards</h3>
                        <p>Support causes and earn symbolic appreciation rewards.</p>
                        <Link to="/rewards">Open rewards →</Link>
                    </article>*/}
                </section>

                <section className="stats-section">
                    {stats.map((stat) => (
                        <CountUpStat
                            key={stat.label}
                            label={stat.label}
                            value={stat.value}
                            suffix="+"
                        />
                    ))}
                </section>
            </div>
        </main>
    );
}
