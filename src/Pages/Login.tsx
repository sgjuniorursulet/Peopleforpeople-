import useReveal from "../hooks/useReveal";

import "./Login.css";

export default function Login() {
    useReveal();

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        alert("Login submitted (mock).");
    }

    return (
        <main className="login-page page-fade">

            <div className="login-shell reveal">
                <h1>Sign in</h1>
                <p className="login-subtitle">
                    Access your appointments, causes, events and rewards.
                </p>

                <button className="google-btn">Continue with Google</button>

                <div className="divider">
                    <span>or</span>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    <label>
                        Email
                        <input type="email" placeholder="you@example.com" required />
                    </label>

                    <label>
                        Password
                        <input type="password" placeholder="••••••••" required />
                    </label>

                    <button type="submit" className="btn-primary login-btn">
                        Sign in
                    </button>
                </form>
            </div>
        </main>
    );
}
