import { useEffect, useMemo, useRef, useState } from "react";
import useReveal from "../../hooks/useReveal";
import "./ManageCauses.css";

type CauseStatus = "Active" | "Paused" | "Completed";
type GoalType = "Money" | "Items" | "Volunteers";
type Urgency = "Normal" | "Urgent";

type Cause = {
    _id: string;
    title: string;
    category: string;
    description: string;
    goalType: GoalType;
    target: number;
    collected: number;
    status: CauseStatus;
    urgency: Urgency;
    startDate: string;
    endDate: string;
    createdAt: string;
};

type Notice = {
    type: "success" | "error" | "info";
    text: string;
};

const API_BASE = "http://localhost:5000/api";
const categories = ["Food", "Health", "Shelter", "Education", "Animals", "Emergency"];
const goalTypes: GoalType[] = ["Money", "Items", "Volunteers"];

export default function ManageCauses() {
    useReveal();
    const [causes, setCauses] = useState<Cause[]>([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        title: "",
        category: categories[0],
        description: "",
        goalType: goalTypes[0],
        target: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
        urgency: "Normal" as Urgency
    });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [progressInputs, setProgressInputs] = useState<Record<string, string>>({});
    const [notice, setNotice] = useState<Notice | null>(null);
    const timerRef = useRef<number | null>(null);

    const token = localStorage.getItem("token");

    const showNotice = (type: Notice["type"], text: string) => {
        setNotice({ type, text });
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
            setNotice(null);
        }, 3200);
    };

    const loadCauses = async () => {
        if (!token) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/org-causes/my`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCauses(data);
            } else {
                showNotice("error", "Could not load causes.");
            }
        } catch (error) {
            showNotice("error", "Network error while loading causes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCauses();
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setForm({
            title: "",
            category: categories[0],
            description: "",
            goalType: goalTypes[0],
            target: "",
            startDate: new Date().toISOString().split("T")[0],
            endDate: "",
            urgency: "Normal"
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim() || !form.description.trim()) {
            showNotice("error", "Please add a title and description.");
            return;
        }
        const targetValue = Number(form.target);
        if (!Number.isFinite(targetValue) || targetValue <= 0) {
            showNotice("error", "Please set a valid target.");
            return;
        }
        if (form.endDate && form.endDate < form.startDate) {
            showNotice("error", "End date must be after the start date.");
            return;
        }
        if (!token) {
            showNotice("error", "Please sign in to manage causes.");
            return;
        }

        const payload = {
            title: form.title.trim(),
            category: form.category,
            description: form.description.trim(),
            goalType: form.goalType,
            target: targetValue,
            status: editingId ? undefined : "Active",
            urgency: form.urgency,
            startDate: form.startDate,
            endDate: form.endDate
        };

        try {
            if (editingId) {
                const res = await fetch(`${API_BASE}/org-causes/${editingId}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    const updated = await res.json();
                    setCauses((prev) =>
                        prev.map((cause) => (cause._id === updated._id ? updated : cause))
                    );
                    showNotice("success", "Cause updated successfully.");
                } else {
                    showNotice("error", "Could not update cause.");
                }
            } else {
                const res = await fetch(`${API_BASE}/org-causes`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    const created = await res.json();
                    setCauses((prev) => [created, ...prev]);
                    showNotice("success", "New cause created.");
                } else {
                    showNotice("error", "Could not create cause.");
                }
            }
        } catch (error) {
            showNotice("error", "Network error while saving cause.");
        }

        resetForm();
    };

    const handleEdit = (cause: Cause) => {
        setEditingId(cause._id);
        setForm({
            title: cause.title,
            category: cause.category,
            description: cause.description,
            goalType: cause.goalType,
            target: `${cause.target}`,
            startDate: cause.startDate,
            endDate: cause.endDate,
            urgency: cause.urgency
        });
        showNotice("info", "Editing existing cause.");
    };

    const handleRemove = async (id: string) => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/org-causes/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setCauses((prev) => prev.filter((cause) => cause._id !== id));
                showNotice("info", "Cause removed.");
            } else {
                showNotice("error", "Could not remove cause.");
            }
        } catch (error) {
            showNotice("error", "Network error while removing cause.");
        }
    };

    const toggleStatus = async (cause: Cause) => {
        if (!token) return;
        let nextStatus: CauseStatus = "Active";
        if (cause.status === "Active") nextStatus = "Paused";
        if (cause.status === "Paused") nextStatus = "Active";
        if (cause.status === "Completed") nextStatus = "Active";

        try {
            const res = await fetch(`${API_BASE}/org-causes/${cause._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: nextStatus })
            });
            if (res.ok) {
                const updated = await res.json();
                setCauses((prev) =>
                    prev.map((item) => (item._id === updated._id ? updated : item))
                );
            } else {
                showNotice("error", "Could not update status.");
            }
        } catch (error) {
            showNotice("error", "Network error while updating status.");
        }
    };

    const markComplete = async (id: string) => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/org-causes/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: "Completed" })
            });
            if (res.ok) {
                const updated = await res.json();
                setCauses((prev) =>
                    prev.map((item) => (item._id === updated._id ? updated : item))
                );
                showNotice("success", "Cause marked as completed.");
            } else {
                showNotice("error", "Could not mark as completed.");
            }
        } catch (error) {
            showNotice("error", "Network error while updating cause.");
        }
    };

    const handleProgressChange = (id: string, value: string) => {
        setProgressInputs((prev) => ({ ...prev, [id]: value }));
    };

    const addProgress = async (cause: Cause) => {
        const deltaValue = Number(progressInputs[cause._id]);
        if (!Number.isFinite(deltaValue) || deltaValue <= 0) {
            showNotice("error", "Enter a valid progress amount.");
            return;
        }
        if (!token) return;

        const updatedCollected = cause.collected + deltaValue;
        const completed = updatedCollected >= cause.target;
        try {
            const res = await fetch(`${API_BASE}/org-causes/${cause._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    collected: updatedCollected,
                    status: completed ? "Completed" : cause.status
                })
            });
            if (res.ok) {
                const updated = await res.json();
                setCauses((prev) =>
                    prev.map((item) => (item._id === updated._id ? updated : item))
                );
                setProgressInputs((prev) => ({ ...prev, [cause._id]: "" }));
                showNotice("success", "Progress updated.");
            } else {
                showNotice("error", "Could not update progress.");
            }
        } catch (error) {
            showNotice("error", "Network error while updating progress.");
        }
    };

    const filteredCauses = useMemo(() => {
        return causes.filter((cause) => {
            const matchesSearch =
                search.trim().length === 0 ||
                cause.title.toLowerCase().includes(search.toLowerCase()) ||
                cause.category.toLowerCase().includes(search.toLowerCase());
            const matchesStatus =
                statusFilter === "All" || cause.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [causes, search, statusFilter]);

    const formatGoal = (cause: Cause) => {
        if (cause.goalType === "Money") {
            return `$${cause.collected} of $${cause.target}`;
        }
        if (cause.goalType === "Items") {
            return `${cause.collected} of ${cause.target} items`;
        }
        return `${cause.collected} of ${cause.target} volunteers`;
    };

    return (
        <main className="causes-page page-fade">
            <div className="causes-shell reveal">
                <section className="page-header">
                    <h1>Manage Causes</h1>
                    <p>Create, track, and update the projects your organization leads.</p>
                </section>

                {notice && <div className={`notice ${notice.type}`}>{notice.text}</div>}

                <div className="causes-toolbar reveal">
                    <label className="cause-search">
                        Search causes
                        <input
                            type="text"
                            value={search}
                            placeholder="Search by title or category"
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </label>
                    <label>
                        Status
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All</option>
                            <option value="Active">Active</option>
                            <option value="Paused">Paused</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </label>
                </div>

                <form className="add-cause-card reveal" onSubmit={handleSubmit}>
                    <h2>{editingId ? "Edit cause" : "Create a new cause"}</h2>
                    <p className="add-cause-help">
                        Provide a clear goal and timeline for donors.
                    </p>

                    <div className="add-cause-grid">
                        <label>
                            Title
                            <input
                                value={form.title}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        title: e.target.value
                                    }))
                                }
                                placeholder="e.g. Mobile Health Clinic"
                                required
                            />
                        </label>

                        <label>
                            Category
                            <select
                                value={form.category}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        category: e.target.value
                                    }))
                                }
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Goal type
                            <select
                                value={form.goalType}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        goalType: e.target.value as GoalType
                                    }))
                                }
                            >
                                {goalTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Target
                            <input
                                type="number"
                                min="1"
                                value={form.target}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        target: e.target.value
                                    }))
                                }
                                placeholder="e.g. 5000"
                                required
                            />
                        </label>

                        <label>
                            Start date
                            <input
                                type="date"
                                value={form.startDate}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        startDate: e.target.value
                                    }))
                                }
                            />
                        </label>

                        <label>
                            End date
                            <input
                                type="date"
                                value={form.endDate}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        endDate: e.target.value
                                    }))
                                }
                            />
                        </label>
                    </div>

                    <label className="full-width">
                        Description
                        <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    description: e.target.value
                                }))
                            }
                            placeholder="Outline the impact and how donors can help."
                            required
                        />
                    </label>

                    <label>
                        Urgency
                        <select
                            value={form.urgency}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    urgency: e.target.value as Urgency
                                }))
                            }
                        >
                            <option value="Normal">Normal</option>
                            <option value="Urgent">Urgent</option>
                        </select>
                    </label>

                    <div className="form-actions">
                        <button type="submit" className="btn-primary">
                            {editingId ? "Save changes" : "Publish cause"}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={resetForm}
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>
                </form>

                <section className="causes-list">
                    {loading ? (
                        <p className="empty-state">Loading causes...</p>
                    ) : filteredCauses.length === 0 ? (
                        <p className="empty-state">
                            No causes match your search yet.
                        </p>
                    ) : (
                        <div className="cause-grid">
                            {filteredCauses.map((cause) => {
                                const progress = Math.min(
                                    (cause.collected / cause.target) * 100,
                                    100
                                );
                                return (
                                    <article
                                        key={cause._id}
                                        className="cause-card card-glow reveal"
                                    >
                                        <div className="cause-header">
                                            <div>
                                                <h3>{cause.title}</h3>
                                                <p className="cause-meta">
                                                    {cause.category} - {cause.goalType}
                                                </p>
                                            </div>
                                            <div className="cause-status">
                                                <span
                                                    className={`status-pill status-${cause.status.toLowerCase()}`}
                                                >
                                                    {cause.status}
                                                </span>
                                                {cause.urgency === "Urgent" && (
                                                    <span className="urgent-pill">
                                                        Urgent
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <p className="cause-description">
                                            {cause.description}
                                        </p>

                                        <div className="progress-bar">
                                            <span style={{ width: `${progress}%` }} />
                                        </div>
                                        <div className="progress-meta">
                                            <span>{formatGoal(cause)}</span>
                                            <span>{Math.round(progress)}%</span>
                                        </div>

                                        <div className="cause-dates">
                                            <span>Start: {cause.startDate}</span>
                                            <span>
                                                End: {cause.endDate || "Open"}
                                            </span>
                                        </div>

                                        <div className="progress-entry">
                                            <label>
                                                Add progress
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={progressInputs[cause._id] || ""}
                                                    onChange={(e) =>
                                                        handleProgressChange(
                                                            cause._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    disabled={cause.status === "Completed"}
                                                />
                                            </label>
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() => addProgress(cause)}
                                                disabled={cause.status === "Completed"}
                                            >
                                                Update
                                            </button>
                                        </div>

                                        <div className="cause-actions">
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() => handleEdit(cause)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() => toggleStatus(cause)}
                                            >
                                                {cause.status === "Paused"
                                                    ? "Resume"
                                                    : cause.status === "Completed"
                                                    ? "Reopen"
                                                    : "Pause"}
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-secondary"
                                                onClick={() => markComplete(cause._id)}
                                            >
                                                Mark complete
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={() => handleRemove(cause._id)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
