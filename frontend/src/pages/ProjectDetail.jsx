import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar.jsx";
import ScoreRing from "../components/ScoreRing.jsx";

const REVIEW_TYPE_LABELS = {
  static: "Static Analysis",
  ai: "AI Code Review",
  complexity: "Complexity Analysis",
  documentation: "Documentation",
};

function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [runningStatic, setRunningStatic] = useState(false);
  const [runningAI, setRunningAI] = useState(false);
  const [runningComplexity, setRunningComplexity] = useState(false);
  const [runningDocs, setRunningDocs] = useState(false);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");

      const projectResponse = await axios.get(
        `http://localhost:5000/api/projects/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProject(projectResponse.data.project);

      const reviewsResponse = await axios.get(
        `http://localhost:5000/api/reviews/project/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReviews(reviewsResponse.data.reviews);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project");
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStaticAnalyze = async () => {
    setError("");
    setMessage("");
    setRunningStatic(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/reviews/analyze/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Static analysis complete");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Analysis failed");
    } finally {
      setRunningStatic(false);
    }
  };

  const handleAIAnalyze = async () => {
    setError("");
    setMessage("");
    setRunningAI(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/reviews/ai-analyze/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("AI code review complete");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "AI review failed");
    } finally {
      setRunningAI(false);
    }
  };

  const handleComplexityAnalyze = async () => {
    setError("");
    setMessage("");
    setRunningComplexity(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/reviews/complexity-analyze/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Complexity analysis complete");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Complexity analysis failed");
    } finally {
      setRunningComplexity(false);
    }
  };

  const handleGenerateDocs = async () => {
    setError("");
    setMessage("");
    setRunningDocs(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/reviews/document/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Documentation generated");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Documentation generation failed");
    } finally {
      setRunningDocs(false);
    }
  };

  if (!project) {
    return (
      <div className="app-shell">
        <Navbar />
        <main className="app-content">
          {error ? <p className="error-text">{error}</p> : <p className="loading-state">Loading...</p>}
        </main>
      </div>
    );
  }

  const latestReview = reviews[0];

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">
        <div className="page-header">
          <div className="page-header-text">
            <span className="eyebrow">Project</span>
            <h2>{project.projectName}</h2>
            <p className="page-header-meta">
              {project.fileName ? `File: ${project.fileName}` : "Pasted code"} · Submitted{" "}
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>
          <ScoreRing score={latestReview ? latestReview.overallScore : null} size={64} />
        </div>

        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="analysis-toolbar">
          <button onClick={handleStaticAnalyze} disabled={runningStatic}>
            {runningStatic ? "Running..." : "Run Static Analysis"}
          </button>
          <button onClick={handleAIAnalyze} disabled={runningAI}>
            {runningAI ? "Running..." : "Run AI Code Review"}
          </button>
          <button onClick={handleComplexityAnalyze} disabled={runningComplexity}>
            {runningComplexity ? "Running..." : "Run Complexity Analysis"}
          </button>
          <button onClick={handleGenerateDocs} disabled={runningDocs}>
            {runningDocs ? "Generating..." : "Generate Documentation"}
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="empty-state">
            <p>No reviews yet.</p>
            <p>Run an analysis above to generate your first report.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="card">
              <div className="card-row" style={{ alignItems: "flex-start" }}>
                {review.overallScore !== null && (
                  <ScoreRing score={review.overallScore} />
                )}
                <div className="card-row-main">
                  <span className="badge badge-type">
                    {REVIEW_TYPE_LABELS[review.reviewType] || review.reviewType}
                  </span>
                  <p>{review.summary}</p>

                  {review.findings.length === 0 ? (
                    <p style={{ color: "var(--color-text-muted)" }}>No issues found.</p>
                  ) : (
                    <ul className="findings-list">
                      {review.findings.map((finding) => (
                        <li key={finding.id} className="finding-item">
                          <span className={`badge badge-${finding.severity}`}>
                            {finding.severity}
                          </span>
                          <span className="finding-issue">{finding.issue}</span>
                          {finding.lineNumber ? (
                            <span className="finding-line"> · line {finding.lineNumber}</span>
                          ) : null}
                          <p>{finding.explanation}</p>
                          {finding.suggestedFix ? (
                            <div className="finding-fix">
                              <strong>Suggested fix:</strong> {finding.suggestedFix}
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default ProjectDetail;
