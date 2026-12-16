import { useEffect, useState } from "react";

function Leaderboard() {

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(
        "https://codeassess-production-c99d2237.up.railway.app/api/submissions/leaderboard",
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error("Unable to load leaderboard");
      }

      const data = await response.json();
      setUsers(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading leaderboard...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (

    <div className="dashboard">

      <h1>CodeAssess Leaderboard</h1>

      <p className="dashboard-subtitle">
        See how you rank among other programmers.
      </p>

      {users.length === 0 ? (

        <p>No users available.</p>

      ) : (

        <div className="account-section" style={{ overflowX: "auto" }}>

          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
          }}>

            <thead>

              <tr>
                <th style={{ padding: "15px" }}>Rank</th>
                <th style={{ padding: "15px" }}>Name</th>
                <th style={{ padding: "15px" }}>Problems Solved</th>
                <th style={{ padding: "15px" }}>Total Submissions</th>
              </tr>

            </thead>

            <tbody>

              {users.map((user) => (

                <tr key={user.userId}>

                  <td style={{ padding: "15px", fontWeight: "bold" }}>
                    {user.rank === 1 ? "🥇 1" :
                     user.rank === 2 ? "🥈 2" :
                     user.rank === 3 ? "🥉 3" :
                     user.rank}
                  </td>

                  <td style={{ padding: "15px" }}>
                    {user.fullName}
                  </td>

                  <td style={{ padding: "15px" }}>
                    {user.problemsSolved}
                  </td>

                  <td style={{ padding: "15px" }}>
                    {user.totalSubmissions}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );
}

export default Leaderboard;