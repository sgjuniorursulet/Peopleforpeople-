import { useState } from "react";
import useReveal from "../../hooks/useReveal";
import "./Appointments.css";

export default function Appointments() {
    useReveal();

    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [location, setLocation] = useState("");

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!date || !time || !location) {
            alert("Please fill in all fields.");
            return;
        }
        alert(`Appointment booked:\n${date} at ${time}\n${location}`);
    }

    return (
        <main className="appointments-page page-fade">
            <div className="appointments-shell reveal">
                <section className="page-header">
                    <h1>Schedule a Blood Donation</h1>
                    <p className="reveal">
                        Select a date, time and donation center that work for you.
                    </p>
                </section>

                <form className="appointments-form reveal" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <label>
                            Date
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </label>

                        <label>
                            Time
                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                required
                            />
                        </label>
                    </div>

                    <label className="full-width">
                        Donation center
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            required
                        >
                            <option value="">Choose a center</option>
                            <option value="Central Hospital">Central Hospital</option>
                            <option value="Red Cross Center">Red Cross Center</option>
                            <option value="Community Clinic">Community Clinic</option>
                        </select>
                    </label>

                    <button type="submit" className="btn-primary submit-btn">
                        Book appointment
                    </button>
                </form>
            </div>
        </main>
    );
}
