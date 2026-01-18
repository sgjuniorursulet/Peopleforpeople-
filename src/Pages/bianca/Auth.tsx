import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// 1. Import Google Login Component
import { GoogleLogin } from "@react-oauth/google";
import "./Auth.css";

type Role = "person" | "organization";

export default function Auth() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "person" as Role,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // --- STANDARD LOGIN/SIGNUP ---
    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const endpoint = isLogin ? "/login" : "/signup";

        try {
            const res = await fetch(`http://localhost:5000/api/auth${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("loggedInUser", JSON.stringify(data.user));
                alert(`Welcome ${data.user.name}!`);

                if (data.user.role === "person") navigate("/profile");
                else navigate("/create-cause");
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert("Connection Error");
        }
        setLoading(false);
    };

    // --- GOOGLE LOGIN SUCCESS HANDLER ---
    const handleGoogleSuccess = async (credentialResponse: any) => {
        try {
            // Send the Google token to your backend
            const res = await fetch("http://localhost:5000/api/auth/google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: credentialResponse.credential }),
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("loggedInUser", JSON.stringify(data.user));
                alert(`Welcome ${data.user.name}!`);
                navigate("/profile");
            } else {
                alert("Google Login failed on server.");
            }
        } catch (err) {
            console.error("Google Auth Error", err);
        }
    };

    return (
        <div className="auth-container">
            <div className="form-container">
                <h2>{isLogin ? "Sign In" : "Sign Up"}</h2>

                <form onSubmit={handleAuth}>
                    {!isLogin && (
                        <input
                            type="text" name="name" placeholder="Full Name"
                            value={formData.name} onChange={handleChange} required
                        />
                    )}
                    <input
                        type="email" name="email" placeholder="Email Address"
                        value={formData.email} onChange={handleChange} required
                    />
                    <input
                        type="password" name="password" placeholder="Password"
                        value={formData.password} onChange={handleChange} required
                    />

                    {!isLogin && (
                        <select name="role" value={formData.role} onChange={handleChange} style={{width: "100%", padding: "10px", marginBottom: "15px"}}>
                            <option value="person">Donor</option>
                            <option value="organization">Organization</option>
                        </select>
                    )}

                    <button type="submit" disabled={loading} className="btn-primary" style={{width: "100%"}}>
                        {loading ? "Processing..." : (isLogin ? "Sign In" : "Create Account")}
                    </button>
                </form>

                {/* --- GOOGLE BUTTON SECTION --- */}
                <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <p style={{marginBottom: "10px", color: "#666"}}>Or continue with</p>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => console.log("Google Login Failed")}
                    />
                </div>

                <p style={{marginTop: "20px", textAlign: "center"}}>
                    {isLogin ? "New here?" : "Already have an account?"}{" "}
                    <span className="link" onClick={() => setIsLogin(!isLogin)} style={{cursor: "pointer", color: "blue", fontWeight: "bold"}}>
                        {isLogin ? "Create an Account" : "Sign In"}
                    </span>
                </p>
            </div>
        </div>
    );
}