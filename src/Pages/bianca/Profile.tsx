import  { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css"; // Ensure you create this file or remove this line

// Define types for our data
interface User {
    id: string;
    name: string;
    email: string;
    role: "person" | "organization";
}

interface Donation {
    _id: string;
    type: "money" | "item";
    amount?: number;
    itemDescription?: string;
    cause?: {
        title: string;
    };
    createdAt: string;
}

interface Cause {
    _id: string;
    title: string;
    description: string;
    goalAmount?: number;
    createdAt: string;
}

export default function Profile() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [donations, setDonations] = useState<Donation[]>([]);
    const [myCauses, setMyCauses] = useState<Cause[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Get User Data
        const storedUser = localStorage.getItem("loggedInUser");
        const token = localStorage.getItem("token");

        if (!storedUser || !token) {
            navigate("/login");
            return;
        }

        const parsedUser = JSON.parse(storedUser);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(parsedUser);

        // 2. Fetch Data based on Role
        if (parsedUser.role === "person") {
            // Fetch Donation History
            fetch("http://localhost:5000/api/donations/my-donations", {
                headers: { Authorization: `Bearer ${token}` },
            })
                .then((res) => res.json())
                .then((data) => {
                    setDonations(data);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error(err);
                    setLoading(false);
                });
        } else if (parsedUser.role === "organization") {
            // Fetch Organization's Causes
            fetch("http://localhost:5000/api/causes")
                .then((res) => res.json())
                .then((data) => {
                    // Filter causes created by this organization
                    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                    // @ts-expect-error
                    const filtered = data.filter((c: unknown) => c.organization._id === parsedUser.id);
                    setMyCauses(filtered);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [navigate]);

    if (!user) return null;

    return (
        <div className="profile-container" style={{ padding: "40px", maxWidth: "800px", margin: "0 auto" }}>
            <div className="profile-header" style={{ marginBottom: "30px", borderBottom: "1px solid #ccc", paddingBottom: "20px" }}>
                <h1>My Profile</h1>
                <h2>{user.name}</h2>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> <span style={{ textTransform: "capitalize" }}>{user.role}</span></p>
            </div>

            <div className="profile-content">
                {loading ? (
                    <p>Loading history...</p>
                ) : (
                    <>
                        {user.role === "person" ? (
                            <section>
                                <h3>My Donation History</h3>
                                {donations.length === 0 ? (
                                    <p>You haven't made any donations yet.</p>
                                ) : (
                                    <ul style={{ listStyle: "none", padding: 0 }}>
                                        {donations.map((d) => (
                                            <li key={d._id} style={{ background: "#f4f4f4", margin: "10px 0", padding: "15px", borderRadius: "8px" }}>
                                                <strong>Cause:</strong> {d.cause?.title || "Unknown Cause"} <br />
                                                <strong>Donated:</strong> {d.type === "money" ? `$${d.amount}` : d.itemDescription} <br />
                                                <small style={{ color: "#666" }}>Date: {new Date(d.createdAt).toLocaleDateString()}</small>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ) : (
                            <section>
                                <h3>My Posted Causes</h3>
                                {myCauses.length === 0 ? (
                                    <p>You haven't posted any causes yet.</p>
                                ) : (
                                    <ul style={{ listStyle: "none", padding: 0 }}>
                                        {myCauses.map((c) => (
                                            <li key={c._id} style={{ background: "#f4f4f4", margin: "10px 0", padding: "15px", borderRadius: "8px" }}>
                                                <strong>{c.title}</strong> <br />
                                                <span>Goal: {c.goalAmount ? `$${c.goalAmount}` : "Goods Donation"}</span> <br />
                                                <small style={{ color: "#666" }}>Posted: {new Date(c.createdAt).toLocaleDateString()}</small>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}