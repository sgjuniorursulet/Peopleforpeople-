import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useReveal from "../../hooks/useReveal";
import "./Rewards.css";

type Reward = {
    id: string;
    title: string;
    cost: number;
    description: string;
};

type Redemption = {
    _id: string;
    rewardId: string;
    title: string;
    cost: number;
    createdAt: string;
};

type Appointment = {
    _id: string;
    status: "Scheduled" | "Completed" | "Cancelled";
};

type EventRegistration = {
    _id: string;
    points: number;
};

type Notice = {
    type: "success" | "error" | "info";
    text: string;
};

const API_BASE = "http://localhost:5000/api";

const rewardsCatalog: Reward[] = [
    {
        id: "reward-coffee",
        title: "Free Coffee Coupon",
        cost: 50,
        description: "Enjoy a free drink at partner cafes."
    },
    {
        id: "reward-health",
        title: "Health Check Voucher",
        cost: 100,
        description: "Redeem a basic health check at partner clinics."
    },
    {
        id: "reward-shirt",
        title: "Charity T-Shirt",
        cost: 150,
        description: "Receive a People for People branded T-shirt."
    },
    {
        id: "reward-festival",
        title: "Festival Ticket",
        cost: 220,
        description: "One entry ticket to the annual gratitude festival."
    }
];

const pointsPerAppointment = 35;

export default function Rewards() {
    useReveal();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
    const [redemptions, setRedemptions] = useState<Redemption[]>([]);
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState<Notice | null>(null);
    const timerRef = useRef<number | null>(null);

    const token = localStorage.getItem("token");

    const showNotice = (type: Notice["type"], text: string) => {
        setNotice({ type, text });
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
            setNotice(null);
        }, 3200);
    };

    const loadData = async () => {
        if (!token) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const [appointmentsRes, registrationsRes, redemptionsRes] =
                await Promise.all([
                    fetch(`${API_BASE}/appointments/my`, {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    fetch(`${API_BASE}/events/my-registrations`, {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    fetch(`${API_BASE}/rewards/redemptions`, {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                ]);

            if (appointmentsRes.ok) {
                setAppointments(await appointmentsRes.json());
            }
            if (registrationsRes.ok) {
                setRegistrations(await registrationsRes.json());
            }
            if (redemptionsRes.ok) {
                setRedemptions(await redemptionsRes.json());
            }
        } catch (error) {
            showNotice("error", "Network error while loading rewards.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const appointmentPoints = useMemo(
        () =>
            appointments.filter((appointment) => appointment.status === "Completed")
                .length * pointsPerAppointment,
        [appointments]
    );

    const eventPoints = useMemo(
        () => registrations.reduce((sum, registration) => sum + (registration.points || 0), 0),
        [registrations]
    );

    const earnedPoints = appointmentPoints + eventPoints;
    const spentPoints = redemptions.reduce((sum, redemption) => sum + redemption.cost, 0);
    const balance = Math.max(earnedPoints - spentPoints, 0);

    const redeem = async (reward: Reward) => {
        if (!token) {
            showNotice("info", "Please sign in to redeem rewards.");
            navigate("/login");
            return;
        }
        if (balance < reward.cost) {
            showNotice("error", "Not enough points for this reward.");
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/rewards/redemptions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    rewardId: reward.id,
                    title: reward.title,
                    cost: reward.cost
                })
            });
            if (res.ok) {
                const created = await res.json();
                setRedemptions((prev) => [created, ...prev]);
                showNotice("success", `Redeemed: ${reward.title}.`);
            } else {
                const data = await res.json();
                showNotice("error", data.message || "Could not redeem reward.");
            }
        } catch (error) {
            showNotice("error", "Network error while redeeming reward.");
        }
    };

    return (
        <main className="rewards-page page-fade">
            <div className="rewards-shell reveal">
                <section className="page-header">
                    <h1>Rewards Center</h1>
                    <p>Turn your contribution into tokens of appreciation.</p>
                </section>

                {notice && <div className={`notice ${notice.type}`}>{notice.text}</div>}

                <div className="points-grid reveal">
                    <div className="points-card">
                        <h3>Available points</h3>
                        <p>{balance}</p>
                    </div>
                    <div className="points-card">
                        <h3>Earned</h3>
                        <p>{earnedPoints}</p>
                        <span>Appointments and events</span>
                    </div>
                    <div className="points-card">
                        <h3>Spent</h3>
                        <p>{spentPoints}</p>
                        <span>Reward redemptions</span>
                    </div>
                </div>

                <div className="points-banner reveal">
                    Complete an appointment to earn {pointsPerAppointment} points.
                    Event points vary based on effort and duration.
                </div>

                <section className="rewards-list">
                    {rewardsCatalog.map((reward) => (
                        <article
                            key={reward.id}
                            className="reward-card card-glow reveal"
                        >
                            <div>
                                <h2>{reward.title}</h2>
                                <p className="reward-cost">{reward.cost} points</p>
                                <p className="reward-desc">{reward.description}</p>
                            </div>

                            <div className="reward-actions">
                                <button
                                    className="btn-primary"
                                    onClick={() => redeem(reward)}
                                    disabled={balance < reward.cost || loading}
                                >
                                    Redeem
                                </button>
                                {balance < reward.cost && (
                                    <span className="reward-hint">
                                        Need {reward.cost - balance} more points
                                    </span>
                                )}
                            </div>
                        </article>
                    ))}
                </section>

                <section className="rewards-history reveal">
                    <h2>Recent redemptions</h2>
                    {loading ? (
                        <p className="empty-state">Loading redemptions...</p>
                    ) : redemptions.length === 0 ? (
                        <p className="empty-state">
                            Redeemed rewards will appear here.
                        </p>
                    ) : (
                        <ul className="history-list">
                            {redemptions.map((redemption) => (
                                <li key={redemption._id}>
                                    <div>
                                        <strong>{redemption.title}</strong>
                                        <span>{redemption.cost} points</span>
                                    </div>
                                    <span>
                                        {new Date(redemption.createdAt).toLocaleDateString()}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
}
