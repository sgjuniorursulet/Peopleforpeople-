import "./Footer.css";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-brand">
                    <div className="footer-logo">P4P</div>
                    <p>Helping people help each other — one act at a time.</p>
                </div>

                <div className="footer-links">
                    <Link to="/events">Events</Link>
                    <Link to="/appointments">Appointments</Link>
                    <Link to="/manage-causes">Causes</Link>
                    <Link to="/rewards">Rewards</Link>
                </div>
            </div>

            <p className="footer-copy">
                © {new Date().getFullYear()} People for People. All rights reserved.
            </p>
        </footer>
    );
}
