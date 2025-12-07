import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";

import Navbar from "./components/Navbar";
import Footer from "./Footer";

import Home from "./Pages/Home";
import Login from "./Pages/Login";

import Appointments from "./Pages/Giulia/Appointments";
import Events from "./Pages/Giulia/Events";
import ManageCauses from "./Pages/Giulia/ManageCauses";
import Rewards from "./Pages/Giulia/Rewards";

export default function App() {
    // attach ripple effect once
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (
                target.classList.contains("btn-primary") ||
                target.classList.contains("btn-secondary")
            ) {
                const rect = target.getBoundingClientRect();
                target.style.setProperty("--ripple-x", `${e.clientX - rect.left}px`);
                target.style.setProperty("--ripple-y", `${e.clientY - rect.top}px`);
            }
        };

        document.addEventListener("click", handler);
        return () => document.removeEventListener("click", handler);
    }, []);

    return (
        <div className="app-wrapper">
            <Router>
                <Navbar />

                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />

                    <Route path="/appointments" element={<Appointments />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/manage-causes" element={<ManageCauses />} />
                    <Route path="/rewards" element={<Rewards />} />
                </Routes>

                <Footer />
            </Router>
        </div>
    );
}
