import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API || "http://localhost:5000";

export default function App() {
  const [projects, setProjects] = useState([]);

  // Load projects from backend
  useEffect(() => {
    fetch(`${API}/projects`)
      .then((r) => r.json())
      .then(setProjects);
  }, []);

  // TODO (live): form state + handleChange
  // TODO (live): validation + success/error message
  // TODO (live): handleSubmit -> POST /projects
  // TODO (live): handleStatusChange -> PATCH /projects/:id

  return (
    <div>
      <div className="header">
        <h3>Construction Technect</h3>
        <button>Add Project</button>
      </div>

      <div className="container">
        <h1>Project Dashboard</h1>

        {/* TODO (live): compute these counts from `projects` */}
        <div className="cards">
          <div className="card">Total Projects<h2>-</h2></div>
          <div className="card">Planning<h2>-</h2></div>
          <div className="card">In Progress<h2>-</h2></div>
          <div className="card">Completed<h2>-</h2></div>
        </div>

        <div className="panel">
          <h3>Add Project</h3>
          {/* TODO (live): controlled inputs, onSubmit, required-field checks */}
          <form className="form">
            <input placeholder="Project Name" />
            <input placeholder="Client Name" />
            <input placeholder="Location" />
            <input type="number" placeholder="Budget" />
            <select>
              <option>Planning</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
            <button type="button">Save</button>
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
                  <td>{p.budget}</td> {/* TODO: format as ₹ (Indian format) */}
                  <td>{p.status}</td>
                  <td><button>Edit</button></td> {/* TODO: status update */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
