import { useEffect, useMemo, useRef, useState } from "react";
import useReveal from "../../hooks/useReveal";
import "./Appointments.css";

type AppointmentStatus = "Scheduled" | "Completed" | "Cancelled";

type Appointment = {
    _id: string;
    date: string;
    time: string;
    centerId: string;
    donationType: string;
    notes: string;
    status: AppointmentStatus;
    createdAt: string;
};

type Center = {
    id: string;
    name: string;
    address: string;
    hours: string;
};

type Notice = {
    type: "success" | "error" | "info";
    text: string;
};

const API_BASE = "http://localhost:5000/api";

const centers: Center[] = [
    {
        id: "central-hospital",
        name: "Central Hospital",
        address: "110 Westbridge Ave",
        hours: "Mon-Sat 08:00-17:00"
    },
    {
        id: "red-cross-center",
        name: "Red Cross Center",
        address: "22 Unity Plaza",
        hours: "Mon-Fri 09:00-18:00"
    },
    {
        id: "community-clinic",
        name: "Community Clinic",
        address: "64 Meadow Lane",
        hours: "Tue-Sun 10:00-16:00"
    }
];

const donationTypes = ["Whole blood", "Plasma", "Platelets"];
const pointsPerAppointment = 35;

export default function Appointments() {
    useReveal();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        date: "",
        time: "",
        centerId: "",
        donationType: donationTypes[0],
        notes: ""
    });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [notice, setNotice] = useState<Notice | null>(null);
    const timerRef = useRef<number | null>(null);

    const storedUser = localStorage.getItem("loggedInUser");
    const user = storedUser ? JSON.parse(storedUser) : null;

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

    const loadAppointments = async () => {
        const token = localStorage.getItem("token");
        console.log("Loading appointments, token:", token ? "exists" : "missing");
        if (!token) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/appointments/my`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("Appointments response status:", res.status);
            if (!res.ok) {
                const message = await getErrorMessage(
                    res,
                    "Could not load appointments."
                );
                console.error("Failed to load appointments:", message);
                showNotice("error", message);
                setAppointments([]);
            } else {
                const data = await res.json();
                console.log("Loaded appointments:", data);
                setAppointments(data);
            }
        } catch (error) {
            console.error("Network error loading appointments:", error);
            showNotice("error", "Network error while loading appointments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const today = new Date().toISOString().split("T")[0];
    const selectedCenter = centers.find((center) => center.id === form.centerId);

    const upcomingAppointments = useMemo(() => {
        const upcoming = appointments
            .filter((appointment) => appointment.status === "Scheduled")
            .sort((a, b) => {
                const first = new Date(`${a.date}T${a.time}`).getTime();
                const second = new Date(`${b.date}T${b.time}`).getTime();
                if (Number.isNaN(first) || Number.isNaN(second)) return 0;
                return first - second;
            });
        console.log("Upcoming appointments filtered:", upcoming);
        return upcoming;
    }, [appointments]);

    const historyAppointments = useMemo(() => {
        return appointments
            .filter((appointment) => appointment.status !== "Scheduled")
            .sort((a, b) => {
                const first = new Date(`${a.date}T${a.time}`).getTime();
                const second = new Date(`${b.date}T${b.time}`).getTime();
                if (Number.isNaN(first) || Number.isNaN(second)) return 0;
                return second - first;
            });
    }, [appointments]);

    const nextAppointment = upcomingAppointments[0];

    const formatDate = (date: string, time: string) => {
        const dateTime = new Date(`${date}T${time}`);
        if (Number.isNaN(dateTime.getTime())) return `${date} ${time}`;
        return `${dateTime.toLocaleDateString()} at ${dateTime.toLocaleTimeString(
            [],
            { hour: "2-digit", minute: "2-digit" }
        )}`;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.date || !form.time || !form.centerId) {
            showNotice("error", "Please complete date, time, and center.");
            return;
        }
        const dateTime = new Date(`${form.date}T${form.time}`);
        if (Number.isNaN(dateTime.getTime())) {
            showNotice("error", "Please choose a valid date and time.");
            return;
        }
        if (dateTime.getTime() < new Date().getTime()) {
            showNotice("error", "Appointments must be scheduled in the future.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            showNotice("error", "Please sign in to schedule.");
            return;
        }

        try {
            const payload = {
                date: form.date,
                time: form.time,
                centerId: form.centerId,
                donationType: form.donationType,
                notes: form.notes.trim()
            };

            if (editingId) {
                const res = await fetch(`${API_BASE}/appointments/${editingId}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    const updated = await res.json();
                    setAppointments((prev) =>
                        prev.map((item) => (item._id === updated._id ? updated : item))
                    );
                    showNotice("success", "Appointment updated successfully.");
                    setEditingId(null);
                    loadAppointments();
                } else {
                    const message = await getErrorMessage(
                        res,
                        "Could not update appointment."
                    );
                    showNotice("error", message);
                }
            } else {
                console.log("Creating appointment with payload:", payload);
                const res = await fetch(`${API_BASE}/appointments`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
                console.log("Create appointment response status:", res.status);
                if (res.ok) {
                    const created = await res.json();
                    console.log("Created appointment:", created);
                    setAppointments((prev) => [created, ...prev]);
                    showNotice(
                        "success",
                        "Appointment booked. You will receive a reminder email."
                    );
                    loadAppointments();
                } else {
                    const message = await getErrorMessage(
                        res,
                        "Could not book appointment."
                    );
                    console.error("Failed to create appointment:", message);
                    showNotice("error", message);
                }
            }
        } catch (error) {
            showNotice("error", "Network error while saving appointment.");
        }

        setForm({
            date: "",
            time: "",
            centerId: "",
            donationType: donationTypes[0],
            notes: ""
        });
    };

    const handleEdit = (appointment: Appointment) => {
        setEditingId(appointment._id);
        setForm({
            date: appointment.date,
            time: appointment.time,
            centerId: appointment.centerId,
            donationType: appointment.donationType,
            notes: appointment.notes
        });
        showNotice("info", "Editing appointment details.");
    };

    const handleStatusUpdate = async (id: string, status: "complete" | "cancel") => {
        const token = localStorage.getItem("token");
        if (!token) return;
        try {
            const res = await fetch(
                `${API_BASE}/appointments/${id}/${status}`,
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            if (res.ok) {
                const updated = await res.json();
                setAppointments((prev) =>
                    prev.map((item) => (item._id === updated._id ? updated : item))
                );
                showNotice(
                    status === "complete"
                        ? "success"
                        : "info",
                    status === "complete"
                        ? "Thank you for donating. Points added!"
                        : "Appointment cancelled."
                );
                loadAppointments();
            } else {
                const message = await getErrorMessage(
                    res,
                    "Could not update appointment status."
                );
                showNotice("error", message);
            }
        } catch (error) {
            showNotice("error", "Network error while updating appointment.");
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({
            date: "",
            time: "",
            centerId: "",
            donationType: donationTypes[0],
            notes: ""
        });
    };

    return (
        <main className="appointments-page page-fade">
            <div className="appointments-shell reveal">
                <section className="page-header">
                    <h1>Schedule a Blood Donation</h1>
                    <p className="reveal">
                        Choose a date, time, and donation center. Confirmations are
                        saved to your account.
                    </p>
                </section>

                {notice && (
                    <div className={`notice ${notice.type}`}>{notice.text}</div>
                )}

                <section className="appointments-overview reveal">
                    <div className="overview-card">
                        <h3>Next appointment</h3>
                        <p>
                            {nextAppointment
                                ? formatDate(
                                      nextAppointment.date,
                                      nextAppointment.time
                                  )
                                : "No upcoming appointments"}
                        </p>
                    </div>
                    <div className="overview-card">
                        <h3>Upcoming visits</h3>
                        <p>{upcomingAppointments.length}</p>
                    </div>
                    <div className="overview-card">
                        <h3>Points to earn</h3>
                        <p>{upcomingAppointments.length * pointsPerAppointment}</p>
                        <span>Complete a visit to earn points.</span>
                    </div>
                </section>

                <form className="appointments-form reveal" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <label>
                            Date
                            <input
                                type="date"
                                min={today}
                                value={form.date}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        date: e.target.value
                                    }))
                                }
                                required
                            />
                        </label>

                        <label>
                            Time
                            <input
                                type="time"
                                value={form.time}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        time: e.target.value
                                    }))
                                }
                                required
                            />
                        </label>
                    </div>

                    <div className="form-row">
                        <label className="full-width">
                            Donation center
                            <select
                                value={form.centerId}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        centerId: e.target.value
                                    }))
                                }
                                required
                            >
                                <option value="">Choose a center</option>
                                {centers.map((center) => (
                                    <option key={center.id} value={center.id}>
                                        {center.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {selectedCenter && (
                        <div className="center-details">
                            <div>
                                <strong>Address:</strong> {selectedCenter.address}
                            </div>
                            <div>
                                <strong>Hours:</strong> {selectedCenter.hours}
                            </div>
                        </div>
                    )}

                    <div className="form-row">
                        <label>
                            Donation type
                            <select
                                value={form.donationType}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        donationType: e.target.value
                                    }))
                                }
                            >
                                {donationTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="full-width">
                            Notes (optional)
                            <input
                                type="text"
                                value={form.notes}
                                placeholder="Preferred arm, accessibility, etc."
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        notes: e.target.value
                                    }))
                                }
                            />
                        </label>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn-primary submit-btn">
                            {editingId ? "Update appointment" : "Book appointment"}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={resetForm}
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>
                    {user && (
                        <p className="form-footnote">
                            Logged in as {user.name || user.email || "donor"}.
                        </p>
                    )}
                </form>

                <section className="appointments-list reveal">
                    <h2>Upcoming appointments</h2>
                    {loading ? (
                        <p className="empty-state">Loading appointments...</p>
                    ) : upcomingAppointments.length === 0 ? (
                        <p className="empty-state">
                            No upcoming appointments. Book your next donation
                            session above.
                        </p>
                    ) : (
                        <>
                        {console.log("Rendering", upcomingAppointments.length, "appointments")}
                        {upcomingAppointments.map((appointment) => {
                            const center = centers.find(
                                (item) => item.id === appointment.centerId
                            );
                            return (
                                <article
                                    key={appointment._id}
                                    className="appointment-card card-glow reveal"
                                >
                                    <div className="appointment-info">
                                        <h3>
                                            {formatDate(
                                                appointment.date,
                                                appointment.time
                                            )}
                                        </h3>
                                        <p className="appointment-center">
                                            {center?.name || "Donation center"}
                                        </p>
                                        <p className="appointment-address">
                                            {center?.address}
                                        </p>
                                        <p className="appointment-type">
                                            Donation type: {appointment.donationType}
                                        </p>
                                        {appointment.notes && (
                                            <p className="appointment-notes">
                                                Notes: {appointment.notes}
                                            </p>
                                        )}
                                    </div>
                                    <div className="appointment-meta">
                                        <span className="status-pill status-scheduled">
                                            {appointment.status}
                                        </span>
                                        <div className="appointment-actions">
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() => handleEdit(appointment)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() =>
                                                    handleStatusUpdate(
                                                        appointment._id,
                                                        "complete"
                                                    )
                                                }
                                            >
                                                Mark complete
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={() =>
                                                    handleStatusUpdate(
                                                        appointment._id,
                                                        "cancel"
                                                    )
                                                }
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                        </>
                    )}
                </section>

                <section className="appointments-list reveal">
                    <h2>Past and cancelled</h2>
                    {loading ? (
                        <p className="empty-state">Loading history...</p>
                    ) : historyAppointments.length === 0 ? (
                        <p className="empty-state">
                            Past appointments will appear here for your records.
                        </p>
                    ) : (
                        historyAppointments.map((appointment) => {
                            const center = centers.find(
                                (item) => item.id === appointment.centerId
                            );
                            return (
                                <article
                                    key={appointment._id}
                                    className="appointment-card card-glow reveal"
                                >
                                    <div className="appointment-info">
                                        <h3>
                                            {formatDate(
                                                appointment.date,
                                                appointment.time
                                            )}
                                        </h3>
                                        <p className="appointment-center">
                                            {center?.name || "Donation center"}
                                        </p>
                                        <p className="appointment-address">
                                            {center?.address}
                                        </p>
                                    </div>
                                    <div className="appointment-meta">
                                        <span
                                            className={`status-pill status-${appointment.status.toLowerCase()}`}
                                        >
                                            {appointment.status}
                                        </span>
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
