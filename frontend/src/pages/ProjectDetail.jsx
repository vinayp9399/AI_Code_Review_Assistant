import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar.jsx";

function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [runningStatic, setRunningStatic] = useState(false);
  const [runningAI, setRunningAI] = useState(false);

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

  if (!project) {
    return (
      <div>
        <Navbar />
        {error ? <p style={{ color: "red" }}>{error}</p> : <p>Loading...</p>}
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <h2>{project.projectName}</h2>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <button onClick={handleStaticAnalyze} disabled={runningStatic}>
        {runningStatic ? "Running Static Analysis..." : "Run Static Analysis"}
      </button>
      <button onClick={handleAIAnalyze} disabled={runningAI}>
        {runningAI ? "Running AI Review..." : "Run AI Code Review"}
      </button>

      {reviews.length === 0 ? (
        <p>No reviews yet. Run an analysis above to generate one.</p>
      ) : (
        reviews.map((review) => (
          <div key={review.id}>
            <h3>
              {review.reviewType === "static" ? "Static Analysis" : "AI Code Review"}
            </h3>
            <p>Overall Score: {review.overallScore}</p>
            <p>{review.summary}</p>

            {review.findings.length === 0 ? (
              <p>No issues found.</p>
            ) : (
              <ul>
                {review.findings.map((finding) => (
                  <li key={finding.id}>
                    [{finding.severity}] {finding.issue} - {finding.explanation}
                    {finding.lineNumber ? ` (line ${finding.lineNumber})` : ""}
                    {finding.suggestedFix ? (
                      <div>Suggested fix: {finding.suggestedFix}</div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default ProjectDetail;
