import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar.jsx";

function Profile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setName(response.data.user.name);
        setEmail(response.data.user.email);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile");
      }
    };

    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        "http://localhost:5000/api/auth/profile",
        { name, email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">
        <div className="page-header">
          <div className="page-header-text">
            <span className="eyebrow">Account</span>
            <h2>Profile</h2>
            <p className="page-header-meta">Update your name and email address.</p>
          </div>
        </div>

        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="card">
          <form onSubmit={handleUpdate}>
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div style={{ marginTop: "1.5rem" }}>
              <button type="submit">Update Profile</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Profile;
