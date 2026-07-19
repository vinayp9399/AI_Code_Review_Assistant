import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar.jsx";
import ScoreRing from "../components/ScoreRing.jsx";

function Dashboard() {
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce the search box so typing doesn't fire an API request on
  // every keystroke - only after the user pauses for 400ms.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchTerm(searchInput);
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:5000/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: searchTerm || undefined,
          severity: filter !== "all" ? filter : undefined,
        },
      });
      setProjects(response.data.projects);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, filter]);

  const handleDelete = async (projectId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project");
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">
        <div className="page-header">
          <div className="page-header-text">
            <span className="eyebrow">Review dashboard</span>
            <h2>Your submissions</h2>
            <p className="page-header-meta">
              {projects.length} project{projects.length === 1 ? "" : "s"} reviewed
            </p>
          </div>
          <Link to="/submit">
            <button>+ New Code Review</button>
          </Link>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="toolbar">
          <input
            type="text"
            placeholder="Search by project name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All severities</option>
            <option value="high">High severity</option>
            <option value="medium">Medium severity</option>
            <option value="low">Low severity</option>
          </select>
        </div>

        {loading ? (
          <p className="loading-state">Loading your projects...</p>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <p>No reviews yet.</p>
            <p>Submit your first snippet to get instant feedback.</p>
          </div>
        ) : (
          projects.map((project) => {
            const latestReview = project.reviews[0];
            return (
              <div key={project.id} className="card">
                <div className="card-row">
                  <ScoreRing score={latestReview ? latestReview.overallScore : null} />
                  <div className="card-row-main">
                    <span className="project-name">{project.projectName}</span>
                    <span className="project-meta">
                      {latestReview
                        ? `Last reviewed: ${latestReview.reviewType}`
                        : "Not analyzed yet"}
                    </span>
                  </div>
                  <div className="card-row-actions">
                    <Link to={`/projects/${project.id}`}>
                      <button className="btn-secondary">View</button>
                    </Link>
                    <button className="btn-danger" onClick={() => handleDelete(project.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}

export default Dashboard;
