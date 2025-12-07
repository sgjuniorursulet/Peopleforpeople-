import { useState } from "react";
import useReveal from "../../hooks/useReveal";
import "./ManageCauses.css";

type Cause = {
    title: string;
    goal: string;
};

export default function ManageCauses() {
    useReveal();

    const [causes, setCauses] = useState<Cause[]>([
        { title: "Support Homeless Families", goal: "Provide 500 meals / month" },
        { title: "Animal Shelter Care", goal: "Fund 30 medical treatments" },
    ]);

    const [title, setTitle] = useState("");
    const [goal, setGoal] = useState("");

    function addCause() {
        if (!title.trim() || !goal.trim()) return;
        setCauses([...causes, { title, goal }]);
        setTitle("");
        setGoal("");
    }

    function removeCause(index: number) {
        setCauses(causes.filter((_, i) => i !== index));
    }

    return (
        <main className="causes-page page-fade">
            <div className="causes-shell reveal">
                <section className="page-header">
                    <h1>Manage Causes</h1>
                    <p>Create and maintain the donation projects you support.</p>
                </section>

                <section className="add-cause-card reveal">
                    <h2>Create a new cause</h2>
                    <p className="add-cause-help">
                        Add a short title and a clear, measurable goal.
                    </p>

                    <div className="add-cause-grid">
                        <label>
                            Title
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Winter clothes for families"
                            />
                        </label>

                        <label>
                            Goal
                            <input
                                value={goal}
                                onChange={(e) => setGoal(e.target.value)}
                                placeholder="e.g. Collect 200 jackets"
                            />
                        </label>
                    </div>

                    <button className="btn-primary" onClick={addCause}>
                        + Add cause
                    </button>
                </section>

                <section className="causes-list">
                    {causes.map((cause, index) => (
                        <article key={index} className="cause-card card-glow reveal">
                            <div>
                                <h3>{cause.title}</h3>
                                <p className="cause-goal">{cause.goal}</p>
                            </div>

                            <button
                                className="remove-btn"
                                onClick={() => removeCause(index)}
                            >
                                Remove
                            </button>
                        </article>
                    ))}
                </section>
            </div>
        </main>
    );
}
