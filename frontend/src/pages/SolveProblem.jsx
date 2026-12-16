import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";

const API_URL = "https://codeassess-production-c99d2237.up.railway.app";

const styles = {
    page: {
        maxWidth: "1200px",
        margin: "30px auto",
        padding: "25px",
        color: "#1e293b",
        fontFamily: "Arial, sans-serif"
    },

    backButton: {
        background: "#475569",
        color: "white",
        padding: "10px 20px",
        border: "none",
        borderRadius: "7px",
        fontSize: "15px",
        fontWeight: "bold",
        cursor: "pointer",
        marginBottom: "18px"
    },

    header: {
        background: "#ffffff",
        padding: "25px",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
        marginBottom: "22px"
    },

    title: {
        fontSize: "32px",
        margin: "0 0 15px",
        color: "#1e293b"
    },

    badges: {
        display: "flex",
        gap: "12px",
        flexWrap: "wrap"
    },

    badge: {
        padding: "7px 14px",
        borderRadius: "20px",
        fontSize: "14px",
        fontWeight: "bold",
        background: "#eff6ff",
        color: "#2563eb"
    },

    card: {
        background: "#ffffff",
        padding: "22px",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
        marginBottom: "20px"
    },

    heading: {
        fontSize: "20px",
        margin: "0 0 12px",
        color: "#1e293b"
    },

    text: {
        fontSize: "15px",
        lineHeight: "1.7",
        color: "#475569",
        margin: 0,
        whiteSpace: "pre-wrap"
    },

    codeBox: {
        background: "#f1f5f9",
        padding: "15px",
        borderRadius: "8px",
        overflowX: "auto",
        fontSize: "14px",
        lineHeight: "1.6",
        color: "#334155",
        margin: 0
    },

    sampleGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "18px",
        marginBottom: "20px"
    },

    editorContainer: {
        border: "1px solid #cbd5e1",
        borderRadius: "10px",
        overflow: "hidden",
        marginTop: "15px"
    },

    buttons: {
        display: "flex",
        gap: "15px",
        marginTop: "20px",
        flexWrap: "wrap"
    },

    runButton: {
        background: "#2563eb",
        color: "white",
        padding: "12px 28px",
        border: "none",
        borderRadius: "7px",
        fontSize: "15px",
        fontWeight: "bold",
        cursor: "pointer"
    },

    submitButton: {
        background: "#16a34a",
        color: "white",
        padding: "12px 28px",
        border: "none",
        borderRadius: "7px",
        fontSize: "15px",
        fontWeight: "bold",
        cursor: "pointer"
    },

    result: {
        background: "#f8fafc",
        padding: "18px",
        borderRadius: "10px",
        border: "1px solid #e2e8f0",
        marginTop: "20px"
    }
};

function SolveProblem() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [problem, setProblem] = useState(null);
    const [testCases, setTestCases] = useState([]);
    const [code, setCode] = useState("");

    const [loading, setLoading] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [runResult, setRunResult] = useState("");
    const [submitResult, setSubmitResult] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setProblem(null);

                const questionResponse = await fetch(
                    `${API_URL}/api/questions/${id}`,
                    { credentials: "include" }
                );

                if (questionResponse.status === 401) {
                    navigate("/login");
                    return;
                }

                if (!questionResponse.ok) {
                    throw new Error("Could not load question.");
                }

                const questionData = await questionResponse.json();
                setProblem(questionData);

                const testResponse = await fetch(
                    `${API_URL}/api/testcases/${id}`,
                    { credentials: "include" }
                );

                if (testResponse.status === 401) {
                    navigate("/login");
                    return;
                }

                if (!testResponse.ok) {
                    throw new Error("Could not load test cases.");
                }

                const testData = await testResponse.json();
                setTestCases(testData);

            } catch (error) {
                alert(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, navigate]);

    // Run Code
    const handleRun = async () => {
        if (!code.trim()) {
            alert("Please enter your Java code.");
            return;
        }

        if (testCases.length === 0) {
            setRunResult("No public test cases available.");
            return;
        }

        setIsRunning(true);
        setRunResult("");
        setSubmitResult("");

        try {
            let passed = 0;
            let results = [];

            for (let i = 0; i < testCases.length; i++) {
                const response = await fetch(
                    `${API_URL}/api/code/run`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            sourceCode: code,
                            stdin: testCases[i].input
                        })
                    }
                );

                if (response.status === 401) {
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Code execution request failed.");
                }

                const data = await response.json();

                const actualOutput = (data.stdout || "").trim();
                const expectedOutput =
                    (testCases[i].expectedOutput || "").trim();

                const status =
                    data.status?.description || "Unknown";

                if (
                    status === "Accepted" &&
                    actualOutput === expectedOutput
                ) {
                    passed++;

                    results.push(
                        `Test Case ${i + 1}: Passed`
                    );
                } else {
                    results.push(
                        `Test Case ${i + 1}: Failed\n` +
                        `Expected: ${expectedOutput}\n` +
                        `Received: ${actualOutput}\n` +
                        `Status: ${status}\n` +
                        `Error: ${data.stderr || data.compile_output || data.message || "None"}`
                    );
                }
            }

            setRunResult(
                `${results.join("\n\n")}\n\n` +
                `Passed: ${passed}/${testCases.length}`
            );

        } catch (error) {
            setRunResult(
                "Error: " + error.message +
                "\nMake sure the backend is running."
            );

        } finally {
            setIsRunning(false);
        }
    };

    // Submit Code
    const handleSubmit = async () => {
        if (!code.trim()) {
            alert("Please enter your Java code.");
            return;
        }

        setIsSubmitting(true);
        setSubmitResult("");
        setRunResult("");

        try {
            const response = await fetch(
                `${API_URL}/api/submissions/${id}`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        sourceCode: code
                    })
                }
            );

            if (response.status === 401) {
                navigate("/login");
                return;
            }

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(
                    errorText || "Submission request failed."
                );
            }

            const data = await response.json();

            setSubmitResult(
                `VERDICT: ${data.verdict}\n\n` +
                `Passed Test Cases: ${data.passed}\n` +
                `Total Test Cases: ${data.total}`
            );

        } catch (error) {
            setSubmitResult(
                "Could not connect to backend.\n\n" +
                error.message +
                "\n\nCheck whether your Spring Boot backend is running."
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <h2 style={{ textAlign: "center", marginTop: "50px" }}>
                Loading question...
            </h2>
        );
    }

    if (!problem) {
        return (
            <h2 style={{ textAlign: "center", marginTop: "50px" }}>
                Question not found.
            </h2>
        );
    }

    return (
        <div style={styles.page}>

            {/* Back Button */}
            <button
                type="button"
                onClick={() => navigate("/problems")}
                style={styles.backButton}
            >
                ← Back to Problems
            </button>

            {/* Problem Header */}
            <div style={styles.header}>

                <h1 style={styles.title}>
                    {problem.title}
                </h1>

                <div style={styles.badges}>
                    <span style={styles.badge}>
                        Difficulty: {problem.difficulty}
                    </span>

                    <span style={styles.badge}>
                        Topic: {problem.topic}
                    </span>
                </div>

            </div>

            {/* Description */}
            <div style={styles.card}>
                <h2 style={styles.heading}>Description</h2>
                <p style={styles.text}>
                    {problem.description}
                </p>
            </div>

            {/* Input Format */}
            <div style={styles.card}>
                <h2 style={styles.heading}>Input Format</h2>
                <p style={styles.text}>
                    {problem.inputFormat}
                </p>
            </div>

            {/* Output Format */}
            <div style={styles.card}>
                <h2 style={styles.heading}>Output Format</h2>
                <p style={styles.text}>
                    {problem.outputFormat}
                </p>
            </div>

            {/* Constraints */}
            <div style={styles.card}>
                <h2 style={styles.heading}>Constraints</h2>
                <p style={styles.text}>
                    {problem.constraints}
                </p>
            </div>

            {/* Sample Input and Output */}
            <div style={styles.sampleGrid}>

                <div style={styles.card}>
                    <h2 style={styles.heading}>Sample Input</h2>

                    <pre style={styles.codeBox}>
                        {problem.sampleInput || "No sample input available."}
                    </pre>
                </div>

                <div style={styles.card}>
                    <h2 style={styles.heading}>Sample Output</h2>

                    <pre style={styles.codeBox}>
                        {problem.sampleOutput || "No sample output available."}
                    </pre>
                </div>

            </div>

            {/* Explanation */}
            <div style={styles.card}>
                <h2 style={styles.heading}>Explanation</h2>
                <p style={styles.text}>
                    {problem.explanation}
                </p>
            </div>

            {/* Public Test Cases */}
            <div style={styles.card}>

                <h2 style={styles.heading}>
                    Public Test Cases
                </h2>

                {testCases.length === 0 ? (
                    <p style={styles.text}>
                        No public test cases available.
                    </p>
                ) : (
                    testCases.map((test, index) => (
                        <div
                            key={test.id || index}
                            style={{
                                border: "1px solid #e2e8f0",
                                padding: "18px",
                                borderRadius: "9px",
                                marginBottom: "15px",
                                background: "#f8fafc"
                            }}
                        >
                            <h3 style={{ marginTop: 0 }}>
                                Test Case {index + 1}
                            </h3>

                            <p><strong>Input:</strong></p>

                            <pre style={styles.codeBox}>
                                {test.input}
                            </pre>

                            <p><strong>Expected Output:</strong></p>

                            <pre style={styles.codeBox}>
                                {test.expectedOutput}
                            </pre>
                        </div>
                    ))
                )}

            </div>

            {/* Code Editor */}
            <div style={styles.card}>

                <h2 style={styles.heading}>
                    Write Your Java Code
                </h2>

                <p style={styles.text}>
                    Write your solution below and run it against the public test cases.
                </p>

                <div style={styles.editorContainer}>

                    <Editor
                        height="450px"
                        language="java"
                        theme="vs-dark"
                        value={code}
                        onChange={(value) => setCode(value || "")}
                        options={{
                            fontSize: 15,
                            fontFamily: "Consolas, monospace",
                            minimap: { enabled: false },
                            automaticLayout: true,
                            tabSize: 4,
                            wordWrap: "on",
                            scrollBeyondLastLine: false,
                            autoClosingBrackets: "always",
                            autoClosingQuotes: "always",
                            formatOnPaste: true,
                            formatOnType: true,
                            lineNumbers: "on",
                            renderLineHighlight: "all",
                            cursorBlinking: "smooth",
                            smoothScrolling: true,
                            padding: { top: 15 }
                        }}
                    />

                </div>

                {/* Buttons */}
                <div style={styles.buttons}>

                    <button
                        type="button"
                        onClick={handleRun}
                        disabled={isRunning || isSubmitting}
                        style={{
                            ...styles.runButton,
                            opacity: (isRunning || isSubmitting) ? 0.6 : 1,
                            cursor: (isRunning || isSubmitting)
                                ? "not-allowed"
                                : "pointer"
                        }}
                    >
                        {isRunning ? "Running..." : "Run Code"}
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isRunning || isSubmitting}
                        style={{
                            ...styles.submitButton,
                            opacity: (isRunning || isSubmitting) ? 0.6 : 1,
                            cursor: (isRunning || isSubmitting)
                                ? "not-allowed"
                                : "pointer"
                        }}
                    >
                        {isSubmitting ? "Submitting..." : "Submit"}
                    </button>

                </div>

            </div>

            {/* Run Result */}
            {runResult && (
                <div style={styles.result}>

                    <h2 style={styles.heading}>
                        Run Result
                    </h2>

                    <pre style={{
                        ...styles.codeBox,
                        whiteSpace: "pre-wrap"
                    }}>
                        {runResult}
                    </pre>

                </div>
            )}

            {/* Submission Result */}
            {submitResult && (
                <div style={{
                    ...styles.result,
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0"
                }}>

                    <h2 style={styles.heading}>
                        Submission Result
                    </h2>

                    <pre style={{
                        ...styles.codeBox,
                        whiteSpace: "pre-wrap"
                    }}>
                        {submitResult}
                    </pre>

                </div>
            )}

        </div>
    );
}

export default SolveProblem;