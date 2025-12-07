import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
    const { pathname } = useLocation();

    const isActive = (path: string) => (pathname === path ? "active" : "");

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="logo">
                    <div className="logo-badge">P4P</div>
                    <span className="logo-text">
                        People for People
                    </span>

                </Link>

                <div className="nav-links">
                    <Link to="/" className={`nav-link ${isActive("/")}`}>
                        Home
                    </Link>
                    <Link
                        to="/appointments"
                        className={`nav-link ${isActive("/appointments")}`}
                    >
                        Appointments
                    </Link>
                    <Link to="/events" className={`nav-link ${isActive("/events")}`}>
                        Events
                    </Link>
                    <Link
                        to="/manage-causes"
                        className={`nav-link ${isActive("/manage-causes")}`}
                    >
                        Causes
                    </Link>
                    <Link to="/rewards" className={`nav-link ${isActive("/rewards")}`}>
                        Rewards
                    </Link>
                    <Link to="/login" className={`nav-link ${isActive("/login")}`}>
                        Login
                    </Link>
                </div>
            </div>
        </nav>
    );
}
