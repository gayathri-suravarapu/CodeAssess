import { useNavigate } from "react-router-dom";

import SolveProblem from "./pages/SolveProblem";
import Problems from "./pages/Problems";
import Dashboard from "./pages/Dashboard";
import Leaderboard from "./pages/Leaderboard";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ProtectedRoute from "./ProtectedRoute";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import "./App.css";

function Home() {
  const navigate = useNavigate();

  const handleStartCoding = async () => {
    try {
      const response = await fetch(
        "https://codeassess-production-c99d2237.up.railway.app/api/auth/me",
        {
          credentials: "include"
        }
      );

      if (response.ok) {
        navigate("/dashboard");
      } else {
        navigate("/login");
      }

    } catch (error) {
      console.error("Authentication check failed:", error);
      navigate("/login");
    }
  };

  return (
    <div>
      <section className="hero">
        <h1>Online Coding and Assessment Platform</h1>

        <p>
          Practice coding, solve programming problems,
          and improve your coding skills.
        </p>

        <button
          onClick={handleStartCoding}
          className="hero-btn"
        >
          Start Coding
        </button>
      </section>

      <section className="features">
        <h2>What We Offer</h2>

        <div className="feature-container">

          <div className="feature-card">
            <h3>200 Coding Problems</h3>
            <p>
              Practice programming problems from different topics.
            </p>
          </div>

          <div className="feature-card">
            <h3>Online Code Editor</h3>
            <p>Write and execute your code online.</p>
          </div>

          <div className="feature-card">
            <h3>Code Assessment</h3>
            <p>Test your solutions using test cases.</p>
          </div>

        </div>
      </section>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/problems"
          element={
            <ProtectedRoute>
              <Problems />
            </ProtectedRoute>
          }
        />

        <Route
          path="/solve/:id"
          element={
            <ProtectedRoute>
              <SolveProblem />
            </ProtectedRoute>
          }
        />

        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;