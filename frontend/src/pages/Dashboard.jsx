import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  // Review data will be wired up to the backend in a later day of the schedule.
  const reviews = [];

  return (
    <div>
      <Navbar />
      <h2>Dashboard</h2>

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
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id}>
              <span>{review.projectName}</span>
              <span> - Score: {review.overallScore}</span>
            </div>
          ))
        )}
      </div>

      <Link to="/submit">
        <button>+ New Code Review</button>
      </Link>
    </div>
  );
}

export default Dashboard;
