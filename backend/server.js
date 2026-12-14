const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// In-memory storage (PostgreSQL plan: see README)
let projects = [
  { id: 1, name: "Residential Building", client: "ABC Constructions", location: "Bangalore", budget: 2500000, status: "In Progress" },
  { id: 2, name: "Commercial Complex", client: "XYZ Builders", location: "Tumkur", budget: 5000000, status: "Planning" },
  { id: 3, name: "Villa Project", client: "Green Homes", location: "Mysore", budget: 3500000, status: "Completed" },
];

// GET /projects - retrieve projects
app.get("/projects", (req, res) => {
  res.json(projects);
});

// POST /projects - create project
// TODO (live): validate body, assign id, push to array, return 201

// PATCH /projects/:id - update status
// TODO (live): find by id, validate status, update, return updated project

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
