const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const VALID_STATUSES = ["Planning", "In Progress", "Completed"];

// In-memory storage (PostgreSQL plan: see README)
let projects = [
  { id: 1, name: "Residential Building", client: "ABC Constructions", location: "Bangalore", budget: 2500000, status: "In Progress" },
  { id: 2, name: "Commercial Complex", client: "XYZ Builders", location: "Tumkur", budget: 5000000, status: "Planning" },
  { id: 3, name: "Villa Project", client: "Green Homes", location: "Mysore", budget: 3500000, status: "Completed" },
];
let nextId = 4;

// GET /projects - retrieve projects
app.get("/projects", (req, res) => {
  res.json(projects);
});

// POST /projects - create project
app.post("/projects", (req, res) => {
  const { name, client, location, budget, status = "Planning" } = req.body;

  if (!name || !name.trim() || !client || !client.trim() || !location || !location.trim()) {
    return res.status(400).json({ error: "Project name, client, and location are required." });
  }

  const parsedBudget = Number(budget);
  if (Number.isNaN(parsedBudget) || parsedBudget <= 0) {
    return res.status(400).json({ error: "Budget must be a positive number." });
  }

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid project status." });
  }

  const newProject = {
    id: nextId++,
    name: name.trim(),
    client: client.trim(),
    location: location.trim(),
    budget: parsedBudget,
    status,
  };

  projects.push(newProject);
  res.status(201).json(newProject);
});

// PATCH /projects/:id - update status
app.patch("/projects/:id", (req, res) => {
  const id = Number(req.params.id);
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return res.status(404).json({ error: "Project not found." });
  }

  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid project status." });
  }

  project.status = status;
  res.json(project);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
