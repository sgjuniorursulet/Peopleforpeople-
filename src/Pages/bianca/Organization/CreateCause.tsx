import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateCause.css";


interface CauseForm {
    title: string;
    description: string;
    category: string;
    goalAmount: string;
}

export default function CreateCause() {
    const navigate = useNavigate();


    const [form, setForm] = useState<CauseForm>({
        title: "",
        description: "",
        category: "clothes", // Valoarea implicită
        goalAmount: "",
    });

    // Funcția care actualizează starea când scrii în input-uri
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Funcția de trimitere a formularului
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // --- 1. PRELUARE ȘI CURĂȚARE TOKEN ---
        let token = localStorage.getItem("token");

        // Dacă tokenul are ghilimele în plus (ex: "token"), le scoatem
        if (token && token.startsWith('"') && token.endsWith('"')) {
            token = token.slice(1, -1);
        }

        if (!token) {
            alert("Trebuie să fii autentificat ca organizație!");
            return;
        }
        // -------------------------------------

        // --- 2. PREGĂTIRE DATE (Payload) ---
        const payload: any = { ...form };

        // Dacă goalAmount e gol, îl ștergem (ca să nu dea eroare backend-ul)
        // Altfel, îl transformăm din text în număr
        if (!payload.goalAmount || payload.goalAmount === "") {
            delete payload.goalAmount;
        } else {
            payload.goalAmount = Number(payload.goalAmount);
        }
        // -----------------------------------

        try {
            const res = await fetch("http://localhost:5000/api/causes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`, // Atașăm tokenul curat
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Cause created successfully!");
                // Te trimite pe pagina unde se afișează acum cauzele
                navigate("/events");
            } else {
                console.error("Server Error:", data);
                alert(data.message || "Failed to create cause");
            }
        } catch (error) {
            console.error("Network error:", error);
            alert("Something went wrong with the connection.");
        }
    };

    return (
        <div className="cause-page">
            <div className="cause-card">
                <h2>Create Donation Cause</h2>
                <p className="subtitle">
                    Share a cause and help people make a difference
                </p>

                <form onSubmit={handleSubmit}>
                    <label>Title</label>
                    <input
                        name="title"
                        placeholder="Winter clothes for children"
                        value={form.title}
                        onChange={handleChange}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        placeholder="Explain what the cause is about and who it helps..."
                        value={form.description}
                        onChange={handleChange}
                        required
                    />

                    <label>Category</label>
                    <select name="category" value={form.category} onChange={handleChange}>
                        <option value="clothes">Clothes</option>
                        <option value="food">Food</option>
                        <option value="toys">Toys</option>
                        <option value="medical">Medical</option>
                        <option value="money">Money</option>
                    </select>

                    <label>Goal Amount (optional)</label>
                    <input
                        name="goalAmount"
                        type="number"
                        placeholder="e.g. 1000 (leave empty if not needed)"
                        value={form.goalAmount}
                        onChange={handleChange}
                    />

                    <button type="submit" className="btn-primary">
                        Post Cause
                    </button>
                </form>
            </div>
        </div>
    );
}