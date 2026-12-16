import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const [user, setUser] = useState(null);

  const [stats, setStats] = useState({
    problemsSolved: 0,
    totalSubmissions: 0
  });

  const [questions, setQuestions] = useState([]);
  const [solvedIds, setSolvedIds] = useState([]);
  const [recent, setRecent] = useState([]);

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const userResponse = await fetch(
        "https://codeassess-production-c99d2237.up.railway.app/api/auth/me",
        { credentials: "include" }
      );

      if (!userResponse.ok) {
        navigate("/login");
        return;
      }

      const userData = await userResponse.json();
      setUser(userData);

      const [statsResponse, questionsResponse, solvedResponse, recentResponse] =
        await Promise.all([
          fetch("https://codeassess-production-c99d2237.up.railway.app/api/submissions/stats", {
            credentials: "include"
          }),
          fetch("https://codeassess-production-c99d2237.up.railway.app/api/questions", {
            credentials: "include"
          }),
          fetch("https://codeassess-production-c99d2237.up.railway.app/api/submissions/solved", {
            credentials: "include"
          }),
          fetch("https://codeassess-production-c99d2237.up.railway.app/api/submissions/recent", {
            credentials: "include"
          })
        ]);

      if (statsResponse.ok) {
        setStats(await statsResponse.json());
      }

      if (questionsResponse.ok) {
        setQuestions(await questionsResponse.json());
      }

      if (solvedResponse.ok) {
        setSolvedIds(await solvedResponse.json());
      }

      if (recentResponse.ok) {
        setRecent(await recentResponse.json());
      }

    } catch (error) {
      console.error("Dashboard loading failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading dashboard...</h2>;
  }

  if (!user) {
    return null;
  }

  const totalProblems = questions.length;
  const solvedCount = solvedIds.length;

  const percentage = totalProblems > 0
    ? Math.round((solvedCount / totalProblems) * 100)
    : 0;

  const getDifficultyProgress = (difficulty) => {
    const total = questions.filter(
      q => q.difficulty?.toLowerCase() === difficulty.toLowerCase()
    ).length;

    const solved = questions.filter(
      q =>
        q.difficulty?.toLowerCase() === difficulty.toLowerCase() &&
        solvedIds.includes(q.id)
    ).length;

    return {
      total,
      solved,
      percentage: total > 0 ? Math.round((solved / total) * 100) : 0
    };
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="dashboard">

      <h1>Welcome, {user.fullName}!</h1>

      <p className="dashboard-subtitle">
        Improve your programming skills by solving coding problems.
      </p>

      <Link to="/problems" className="dashboard-start-btn">
        Start Coding
      </Link>

      {/* Statistics */}

      <div className="dashboard-cards">

        <div className="dashboard-card">
          <h2>{totalProblems || 200}</h2>
          <p>Total Problems</p>
        </div>

        <div className="dashboard-card">
          <h2>{stats.problemsSolved}</h2>
          <p>Problems Solved</p>
        </div>

        <div className="dashboard-card">
          <h2>{stats.totalSubmissions}</h2>
          <p>Total Submissions</p>
        </div>

      </div>

      {/* Overall Progress */}

      <div className="account-section">
        <h2>Overall Progress</h2>

        <h3>{percentage}% Completed</h3>

        <div style={{
          width: "100%",
          height: "14px",
          background: "#e5e7eb",
          borderRadius: "10px",
          overflow: "hidden"
        }}>
          <div style={{
            width: `${percentage}%`,
            height: "100%",
            background: "#2563eb",
            borderRadius: "10px",
            transition: "width 0.5s"
          }} />
        </div>

        <p>{solvedCount} out of {totalProblems} problems solved</p>
      </div>

      {/* Difficulty Progress */}

      <div className="account-section">

        <h2>Difficulty-wise Progress</h2>

        {["Easy", "Medium", "Hard"].map(difficulty => {
          const progress = getDifficultyProgress(difficulty);

          return (
            <div key={difficulty} style={{ marginBottom: "22px" }}>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px"
              }}>
                <strong>{difficulty}</strong>
                <span>
                  {progress.solved}/{progress.total}
                  {" "}({progress.percentage}%)
                </span>
              </div>

              <div style={{
                width: "100%",
                height: "10px",
                background: "#e5e7eb",
                borderRadius: "10px",
                overflow: "hidden"
              }}>
                <div style={{
                  width: `${progress.percentage}%`,
                  height: "100%",
                  background: "#2563eb",
                  borderRadius: "10px"
                }} />
              </div>

            </div>
          );
        })}

      </div>

      {/* Recent Submissions */}

      <div className="account-section">

        <h2>Recent Submissions</h2>

        {recent.length === 0 ? (
          <p>No submissions yet. Start solving problems!</p>
        ) : (

          <div style={{ overflowX: "auto" }}>

            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left"
            }}>

              <thead>
                <tr>
                  <th style={{ padding: "12px" }}>Problem</th>
                  <th style={{ padding: "12px" }}>Verdict</th>
                  <th style={{ padding: "12px" }}>Test Cases</th>
                  <th style={{ padding: "12px" }}>Date</th>
                </tr>
              </thead>

              <tbody>

                {recent.map(submission => (

                  <tr key={submission.id}>

                    <td style={{ padding: "12px" }}>
                      {submission.questionTitle}
                    </td>

                    <td style={{
                      padding: "12px",
                      color: submission.verdict === "Accepted"
                        ? "green"
                        : "red",
                      fontWeight: "bold"
                    }}>
                      {submission.verdict}
                    </td>

                    <td style={{ padding: "12px" }}>
                      {submission.passed}/{submission.total}
                    </td>

                    <td style={{ padding: "12px" }}>
                      {formatDate(submission.submittedAt)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* Account Information */}

      <div className="account-section">

        <h2>My Account</h2>

        <p><strong>Name:</strong> {user.fullName}</p>
        <p><strong>Email:</strong> {user.email}</p>

      </div>

    </div>
  );
}

export default Dashboard;