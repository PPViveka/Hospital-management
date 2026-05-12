import React, { useState } from "react";

export default function AISymptomChecker() {
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/ai/suggest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ symptoms }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to analyze symptoms");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel" style={{ padding: "20px", marginTop: "20px" }}>
      <h3 style={{ marginBottom: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
        <span>🩺</span> AI Diagnostic Assistant
      </h3>
      <p className="subtext" style={{ marginBottom: "20px" }}>
        Enter patient symptoms to get AI-powered insights and preliminary risk assessment.
      </p>

      <form onSubmit={handleAnalyze} style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          className="input"
          style={{ flex: 1 }}
          placeholder="e.g., Persistent cough, high fever for 3 days, chest pain..."
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          disabled={loading}
        />
        <button className="cta-link" type="submit" disabled={loading || !symptoms.trim()}>
          {loading ? "Analyzing..." : "Analyze Symptoms"}
        </button>
      </form>

      {error && (
        <div style={{ color: "#ef4444", padding: "10px", backgroundColor: "#fee2e2", borderRadius: "8px", fontSize: "14px" }}>
          {error}
        </div>
      )}

      {result && (
        <div className="ai-result-box" style={{ animation: "fadeIn 0.3s ease-out" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
            <span style={{ fontWeight: 600 }}>Analysis Results:</span>
            <span className={`badge ${result.overallRisk?.toLowerCase()}`} style={{ 
                padding: "4px 12px", 
                borderRadius: "20px", 
                fontSize: "12px", 
                fontWeight: 700,
                backgroundColor: result.overallRisk === "High" ? "#fee2e2" : result.overallRisk === "Medium" ? "#fef3c7" : "#dcfce7",
                color: result.overallRisk === "High" ? "#b91c1c" : result.overallRisk === "Medium" ? "#b45309" : "#15803d"
            }}>
              Risk: {result.overallRisk}
            </span>
          </div>

          {result.matches && result.matches.length > 0 ? (
            <div style={{ display: "grid", gap: "10px" }}>
              {result.matches.map((m, i) => (
                <div key={i} style={{ padding: "12px", backgroundColor: "#f8fafc", borderRadius: "8px", borderLeft: "4px solid #5f98f4" }}>
                  <div style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b" }}>{m.symptom}</div>
                  <div style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                    <strong>Possibility:</strong> {m.suggestion}
                  </div>
                  <div style={{ fontSize: "13px", color: "#64748b" }}>
                    <strong>Recommended:</strong> {m.action}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted" style={{ textAlign: "center", padding: "10px" }}>No specific matches found for these symptoms.</p>
          )}

          <div style={{ marginTop: "20px", padding: "12px", backgroundColor: "#eff6ff", borderRadius: "8px", fontSize: "13px", color: "#1e40af", fontStyle: "italic" }}>
            <strong>Summary:</strong> {result.summary}
          </div>
        </div>
      )}
    </div>
  );
}
