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
    <div>
      <Navbar />
      <h2>Submit Code for Review</h2>
      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Project Name</label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Paste Code</label>
          <textarea
            rows={10}
            value={sourceCode}
            onChange={(e) => setSourceCode(e.target.value)}
            placeholder="Paste your source code here..."
          />
        </div>
        <p>or</p>
        <div>
          <label>Upload File</label>
          <input type="file" onChange={handleFileChange} />
        </div>
        <button type="submit">Submit for Review</button>
      </form>
    </div>
  );
}

export default SubmitCode;
