import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Problems() {
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [topic, setTopic] = useState("All");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const [problemsResponse, solvedResponse] = await Promise.all([
          fetch("https://codeassess-production-c99d2237.up.railway.app/api/questions", {
            credentials: "include"
          }),
          fetch("https://codeassess-production-c99d2237.up.railway.app/api/submissions/solved", {
            credentials: "include"
          })
        ]);

        if (
          problemsResponse.status === 401 ||
          solvedResponse.status === 401
        ) {
          navigate("/login");
          return;
        }

        if (!problemsResponse.ok || !solvedResponse.ok) {
          throw new Error("Failed to fetch data.");
        }

        const problemsData = await problemsResponse.json();
        const solvedData = await solvedResponse.json();

        setProblems(problemsData);
        setSolvedProblems(solvedData);

      } catch (error) {
        console.error(error);
        setError("Could not load questions. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProblems();
  }, [navigate]);

  const topics = [
    "All",
    ...new Set(problems.map((problem) => problem.topic).filter(Boolean))
  ];

  const filteredProblems = problems.filter((problem) => {
    const matchesSearch = problem.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDifficulty =
      difficulty === "All" ||
      problem.difficulty?.toLowerCase() === difficulty.toLowerCase();

    const matchesTopic =
      topic === "All" || problem.topic === topic;

    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  const resetFilters = () => {
    setSearch("");
    setDifficulty("All");
    setTopic("All");
  };

  if (loading) {
    return <h2>Loading questions...</h2>;
  }

  return (
    <div className="problems-container">

      <h1>Practice Problems</h1>

      {error ? (
        <p>{error}</p>
      ) : (
        <>
          {/* Search and Filters */}
          <div style={{
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            marginBottom: "25px"
          }}>

            <input
              type="text"
              placeholder="Search problems by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "12px",
                minWidth: "220px",
                flex: "1",
                border: "1px solid #ccc",
                borderRadius: "6px",
                fontSize: "15px"
              }}
            />

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "6px",
                fontSize: "15px"
              }}
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "6px",
                fontSize: "15px"
              }}
            >
              {topics.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Topics" : item}
                </option>
              ))}
            </select>

            <button
              onClick={resetFilters}
              style={{
                padding: "12px 20px",
                background: "#334155",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              Reset Filters
            </button>

          </div>

          <p>
            Showing <strong>{filteredProblems.length}</strong> of{" "}
            <strong>{problems.length}</strong> problems
          </p>

          {/* Problem Cards */}
          {filteredProblems.length === 0 ? (
            <p>No matching problems found.</p>
          ) : (
            filteredProblems.map((problem) => {
              const isSolved = solvedProblems.includes(problem.id);

              return (
                <div className="problem-card" key={problem.id}>

                  <h2>
                    {problem.title}

                    {isSolved && (
                      <span style={{
                        color: "green",
                        marginLeft: "12px",
                        fontSize: "18px",
                        fontWeight: "bold"
                      }}>
                        ✓ Solved
                      </span>
                    )}
                  </h2>

                  <p>{problem.description}</p>

                  <p>
                    <strong>Difficulty:</strong> {problem.difficulty}
                  </p>

                  <p>
                    <strong>Topic:</strong> {problem.topic}
                  </p>

                  <button
                    onClick={() => navigate(`/solve/${problem.id}`)}
                  >
                    {isSolved ? "Solve Again" : "Solve Problem"}
                  </button>

                </div>
              );
            })
          )}
        </>
      )}

    </div>
  );
}

export default Problems;