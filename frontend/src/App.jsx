import { useEffect, useMemo, useRef, useState } from "react";

const API = import.meta.env.VITE_API || "http://localhost:5000";
const STATUS_OPTIONS = ["Planning", "In Progress", "Completed"];
const INITIAL_FORM = {
  name: "",
  client: "",
  location: "",
  budget: "",
  status: "Planning",
};

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatBudget(value) {
  const num = Number(value);
  return Number.isFinite(num) ? inrFormatter.format(num) : "₹0";
}

function validateProjectForm(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Project name is required.";
  if (!form.client.trim()) errors.client = "Client name is required.";
  if (!form.location.trim()) errors.location = "Location is required.";

  const budgetValue = String(form.budget).trim();
  const parsedBudget = Number(budgetValue);
  if (!budgetValue || !Number.isFinite(parsedBudget) || parsedBudget <= 0) {
    errors.budget = "Enter a valid budget greater than 0.";
  }

  if (!STATUS_OPTIONS.includes(form.status)) {
    errors.status = "Select a valid status.";
  }
  return errors;
}

function statusClassName(status) {
  return `badge badge-${status.toLowerCase().replace(/\s+/g, "-")}`;
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editingStatus, setEditingStatus] = useState("Planning");
  const [updatingId, setUpdatingId] = useState(null);

  const nameInputRef = useRef(null);

  // Load projects from backend
  useEffect(() => {
    let active = true;
    async function loadProjects() {
      try {
        const res = await fetch(`${API}/projects`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load projects.");
        }
        if (active) setProjects(data);
      } catch (err) {
        if (active) {
          setFeedback({
            type: "error",
            text: err.message || "Unable to connect to the backend API.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  // Compute dynamic dashboard counts from projects
  const stats = useMemo(() => {
    return projects.reduce(
      (acc, project) => {
        acc.total += 1;
        if (project.status === "Planning") acc.planning += 1;
        else if (project.status === "In Progress") acc.inProgress += 1;
        else if (project.status === "Completed") acc.completed += 1;
        return acc;
      },
      { total: 0, planning: 0, inProgress: 0, completed: 0 }
    );
  }, [projects]);

  function handleFocusForm() {
    nameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    nameInputRef.current?.focus();
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (feedback) setFeedback(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateProjectForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFeedback({
        type: "error",
        text: "Please fix the highlighted fields before saving.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${API}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          client: form.client.trim(),
          location: form.location.trim(),
          budget: Number(form.budget),
          status: form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create project.");
      }
      setProjects((prev) => [...prev, data]);
      setForm(INITIAL_FORM);
      setFieldErrors({});
      setFeedback({
        type: "success",
        text: `Project "${data.name}" added successfully.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Error creating project.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleEditStart(project) {
    setEditingId(project.id);
    setEditingStatus(project.status);
    setFeedback(null);
  }

  function handleEditCancel() {
    setEditingId(null);
  }

  async function handleStatusChange(projectId) {
    setUpdatingId(projectId);
    setFeedback(null);
    try {
      const res = await fetch(`${API}/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editingStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update project status.");
      }
      setProjects((prev) => prev.map((p) => (p.id === projectId ? data : p)));
      setEditingId(null);
      setFeedback({
        type: "success",
        text: `Status for "${data.name}" updated to ${data.status}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Error updating project status.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <div className="header">
        <h3>Construction Technect</h3>
        <button type="button" onClick={handleFocusForm}>
          Add Project
        </button>
      </div>

      <div className="container">
        <h1>Project Dashboard</h1>

        <div className="cards">
          <div className="card">
            Total Projects<h2>{loading ? "-" : stats.total}</h2>
          </div>
          <div className="card">
            Planning<h2>{loading ? "-" : stats.planning}</h2>
          </div>
          <div className="card">
            In Progress<h2>{loading ? "-" : stats.inProgress}</h2>
          </div>
          <div className="card">
            Completed<h2>{loading ? "-" : stats.completed}</h2>
          </div>
        </div>

        {feedback && (
          <div className={`msg ${feedback.type}`} role="status">
            {feedback.text}
          </div>
        )}

        <div className="panel">
          <h3>Add Project</h3>
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <input
                ref={nameInputRef}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Project Name"
                className={fieldErrors.name ? "input-error" : ""}
                aria-label="Project Name"
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="field">
              <input
                name="client"
                value={form.client}
                onChange={handleChange}
                placeholder="Client Name"
                className={fieldErrors.client ? "input-error" : ""}
                aria-label="Client Name"
              />
              {fieldErrors.client && <span className="field-error">{fieldErrors.client}</span>}
            </div>

            <div className="field">
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Location"
                className={fieldErrors.location ? "input-error" : ""}
                aria-label="Location"
              />
              {fieldErrors.location && <span className="field-error">{fieldErrors.location}</span>}
            </div>

            <div className="field">
              <input
                type="number"
                name="budget"
                min="1"
                value={form.budget}
                onChange={handleChange}
                placeholder="Budget (INR)"
                className={fieldErrors.budget ? "input-error" : ""}
                aria-label="Budget"
              />
              {fieldErrors.budget && <span className="field-error">{fieldErrors.budget}</span>}
            </div>

            <div className="field">
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={fieldErrors.status ? "input-error" : ""}
                aria-label="Status"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {fieldErrors.status && <span className="field-error">{fieldErrors.status}</span>}
            </div>

            <div className="field">
              <button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>

        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Client</th>
                <th>Location</th>
                <th>Budget</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    Loading projects...
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No projects found. Add your first project above.
                  </td>
                </tr>
              ) : (
                projects.map((p) => {
                  const isEditing = editingId === p.id;
                  const isUpdating = updatingId === p.id;
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.client}</td>
                      <td>{p.location}</td>
                      <td>{formatBudget(p.budget)}</td>
                      <td>
                        {isEditing ? (
                          <select
                            aria-label={`Status for ${p.name}`}
                            value={editingStatus}
                            onChange={(e) => setEditingStatus(e.target.value)}
                            disabled={isUpdating}
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className={statusClassName(p.status)}>{p.status}</span>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <div className="actions">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.id)}
                              disabled={isUpdating}
                            >
                              {isUpdating ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={handleEditCancel}
                              disabled={isUpdating}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => handleEditStart(p)}>
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
