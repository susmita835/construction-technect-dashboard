import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API || "http://localhost:5000";

const emptyForm = {
  name: "",
  client: "",
  location: "",
  budget: "",
  status: "Planning",
};

export default function App() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingStatus, setEditingStatus] = useState("Planning");

  // Load projects from backend
  useEffect(() => {
    fetch(`${API}/projects`)
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {
        setMessage({ type: "error", text: "Failed to load projects from server." });
      });
  }, []);

  // Compute summary counts from projects
  const totalCount = projects.length;
  const planningCount = projects.filter((p) => p.status === "Planning").length;
  const inProgressCount = projects.filter((p) => p.status === "In Progress").length;
  const completedCount = projects.filter((p) => p.status === "Completed").length;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validateForm() {
    if (!form.name.trim()) return "Project name is required.";
    if (!form.client.trim()) return "Client name is required.";
    if (!form.location.trim()) return "Location is required.";
    if (!form.budget || Number(form.budget) <= 0) return "Budget must be greater than 0.";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setMessage({ type: "error", text: error });
      return;
    }

    try {
      const res = await fetch(`${API}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          client: form.client.trim(),
          location: form.location.trim(),
          budget: Number(form.budget),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to add project." });
        return;
      }

      setProjects([...projects, data]);
      setForm(emptyForm);
      setMessage({ type: "success", text: "Project added successfully." });
    } catch {
      setMessage({ type: "error", text: "Could not connect to server." });
    }
  }

  async function handleStatusChange(id) {
    try {
      const res = await fetch(`${API}/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editingStatus }),
      });
      const updated = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: updated.error || "Failed to update status." });
        return;
      }

      setProjects(projects.map((p) => (p.id === id ? updated : p)));
      setEditingId(null);
      setMessage({ type: "success", text: "Project status updated." });
    } catch {
      setMessage({ type: "error", text: "Could not connect to server." });
    }
  }

  function startEdit(project) {
    setEditingId(project.id);
    setEditingStatus(project.status);
  }

  return (
    <div>
      <div className="header">
        <h3>Construction Technect</h3>
        <button
          type="button"
          onClick={() => document.getElementById("add-project")?.scrollIntoView({ behavior: "smooth" })}
        >
          Add Project
        </button>
      </div>

      <div className="container">
        <h1>Project Dashboard</h1>

        <div className="cards">
          <div className="card">Total Projects<h2>{totalCount}</h2></div>
          <div className="card">Planning<h2>{planningCount}</h2></div>
          <div className="card">In Progress<h2>{inProgressCount}</h2></div>
          <div className="card">Completed<h2>{completedCount}</h2></div>
        </div>

        <div className="panel" id="add-project">
          <h3>Add Project</h3>
          {message && <div className={`msg ${message.type}`}>{message.text}</div>}

          <form className="form" onSubmit={handleSubmit}>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Project Name" />
            <input name="client" value={form.client} onChange={handleChange} placeholder="Client Name" />
            <input name="location" value={form.location} onChange={handleChange} placeholder="Location" />
            <input type="number" name="budget" value={form.budget} onChange={handleChange} placeholder="Budget" />
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="Planning">Planning</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
            <button type="submit">Save</button>
          </form>
        </div>

        <div className="panel">
          <table>
            <thead>
              <tr><th>Project Name</th><th>Client</th><th>Location</th><th>Budget</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.client}</td>
                  <td>{p.location}</td>
                  <td>₹{Number(p.budget).toLocaleString("en-IN")}</td>
                  <td>
                    {editingId === p.id ? (
                      <select value={editingStatus} onChange={(e) => setEditingStatus(e.target.value)}>
                        <option value="Planning">Planning</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      p.status
                    )}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <div className="actions">
                        <button type="button" onClick={() => handleStatusChange(p.id)}>Save</button>
                        <button type="button" className="btn-cancel" onClick={() => setEditingId(null)}>Cancel</button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => startEdit(p)}>Edit</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
