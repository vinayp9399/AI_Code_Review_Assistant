import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

function SubmitCode() {
  const [projectName, setProjectName] = useState("");
  const [sourceCode, setSourceCode] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!projectName) {
      setError("Project name is required");
      return;
    }

    if (!sourceCode && !file) {
      setError("Paste code or upload a file");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      if (file) {
        const formData = new FormData();
        formData.append("projectName", projectName);
        formData.append("file", file);

        await axios.post("http://localhost:5000/api/projects/upload", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
        await axios.post(
          "http://localhost:5000/api/projects",
          { projectName, sourceCode },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setMessage("Code submitted successfully");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">
        <div className="page-header">
          <div className="page-header-text">
            <span className="eyebrow">New review</span>
            <h2>Submit code for review</h2>
            <p className="page-header-meta">Paste a snippet or upload a source file to get started.</p>
          </div>
        </div>

        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="card">
          <form className="form-wide" onSubmit={handleSubmit}>
            <label>Project Name</label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. checkout-service"
              required
            />

            <label>Paste Code</label>
            <textarea
              className="code-input"
              rows={12}
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              placeholder="// Paste your source code here..."
            />

            <div className="submit-divider">or</div>

            <label>Upload File</label>
            <input type="file" onChange={handleFileChange} />

            <div style={{ marginTop: "1.5rem" }}>
              <button type="submit">Submit for Review</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default SubmitCode;
