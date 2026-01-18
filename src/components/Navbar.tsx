import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Navbar.css";

export default function Navbar() {
    const { pathname } = useLocation();
    const [open, setOpen] = useState(false);
    const [user, setUser] = useState<{ name: string; role: string } | null>(null);

    const isActive = (path: string) => (pathname === path ? "active" : "");

    useEffect(() => {
        const storedUser = localStorage.getItem("loggedInUser");
        if (storedUser) setUser(JSON.parse(storedUser));
        else setUser(null);
    }, [pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("loggedInUser");
        setUser(null);
        window.location.href = "/"; // redirect to home after logout
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="logo" onClick={() => setOpen(false)}>
                    <div className="logo-badge">P4P</div>
                    <span className="logo-text">People for People</span>
                </Link>

                <button
                    className={`hamburger ${open ? "open" : ""}`}
                    onClick={() => setOpen(!open)}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <div className={`nav-links ${open ? "show" : ""}`}>
                    <Link to="/" className={`nav-link ${isActive("/")}`} onClick={() => setOpen(false)}>Home</Link>
                    <Link to="/events" className={`nav-link ${isActive("/events")}`} onClick={() => setOpen(false)}>Events</Link>

                    {/* Link-uri specifice pentru Donatori (Person) */}
                    {user && user.role === "person" && (
                        <>
                            {/* <Link to="/donate" className={`nav-link ${isActive("/donate")}`} onClick={() => setOpen(false)}>Donate</Link> */}
                            <Link to="/appointments" className={`nav-link ${isActive("/appointments")}`} onClick={() => setOpen(false)}>Appointments</Link>
                            <Link to="/rewards" className={`nav-link ${isActive("/rewards")}`} onClick={() => setOpen(false)}>Rewards</Link>
                        </>
                    )}

                    {/* Link-uri specifice pentru Organizații */}
                    {user && user.role === "organization" && (
                        <>
                            <Link to="/create-cause" className={`nav-link ${isActive("/create-cause")}`} onClick={() => setOpen(false)}>Create Cause</Link>
                            <Link to="/manage-causes" className={`nav-link ${isActive("/manage-causes")}`} onClick={() => setOpen(false)}>Manage Causes</Link>
                        </>
                    )}

                    {/* Link de Sign In (dacă NU ești logat) */}
                    {!user && (
                        <Link to="/login" className={`nav-link ${isActive("/login")}`} onClick={() => setOpen(false)}>Sign In</Link>
                    )}

                    {/* Link-uri comune pentru oricine e logat (Profile + Logout) */}
                    {user && (
                        <>
                            <Link
                                to="/profile"
                                className={`nav-link ${isActive("/profile")}`}
                                onClick={() => setOpen(false)}
                            >
                                Profile
                            </Link>

                            <span className="nav-link logout-link" onClick={handleLogout}>Logout</span>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
