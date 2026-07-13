import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar.jsx";

function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/api/projects", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProjects(response.data.projects);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load projects");
      }
    };

    fetchProjects();
  }, []);

  return (
    <div>
      <Navbar />
      <h2>Dashboard</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div>
        <input
          type="text"
          placeholder="Search reviews..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="high">High Severity</option>
          <option value="medium">Medium Severity</option>
          <option value="low">Low Severity</option>
        </select>
      </div>

      <div>
        {projects.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          projects.map((project) => {
            const latestReview = project.reviews[0];
            return (
              <div key={project.id}>
                <span>{project.projectName}</span>
                <span>
                  {" - "}
                  Score: {latestReview ? latestReview.overallScore : "Not analyzed yet"}
                </span>
                <span> </span>
                <Link to={`/projects/${project.id}`}>View</Link>
              </div>
            );
          })
        )}
      </div>

      <Link to="/submit">
        <button>+ New Code Review</button>
      </Link>
    </div>
  );
}

export default Dashboard;
