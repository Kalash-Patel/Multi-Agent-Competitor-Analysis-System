import React, { useState, useEffect } from "react";
import { agentApi } from "../api";

export default function ControlPanel({ 
  onStartSimulation, 
  isRunning, 
  apiMode, 
  setApiMode,
  backendStatus,
  setBackendStatus
}) {
  const [prompt, setPrompt] = useState("Fetch weather analytics for London and calculate averages");
  
  const suggestions = [
    { label: "Weather Analytics", text: "Fetch weather analytics for London and calculate averages" },
    { label: "Stock Moving Average", text: "Query stock prices and calculate 5-Day Simple Moving Average" },
    { label: "BeautifulSoup Scraping", text: "Scrape article title elements from HTML and save as JSON list" },
    { label: "Fibonacci Sequence", text: "Calculate the first 12 Fibonacci terms and approximate the Golden Ratio" }
  ];

  useEffect(() => {
    // Check backend connection on mount and every 8 seconds
    const checkConnection = async () => {
      const status = await agentApi.checkBackendStatus();
      setBackendStatus(status);
    };
    checkConnection();
    const interval = setInterval(checkConnection, 8000);
    return () => clearInterval(interval);
  }, [setBackendStatus]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onStartSimulation(prompt);
  };

  return (
    <div className="glass-panel" style={{ height: "fit-content" }}>
      <div className="panel-title">
        <span>Dashboard Controller</span>
        <span className={`status-badge ${isRunning ? 'active' : 'idle'}`}>
          {isRunning ? 'Running' : 'Ready'}
        </span>
      </div>
      
      <form onSubmit={handleSubmit} className="prompt-area">
        {/* Connection status display */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>Backend Connection:</span>
          <div className="connection-pill">
            <span className={`connection-dot ${backendStatus.online ? 'online' : 'offline'}`}></span>
            <span style={{ fontSize: "0.75rem", color: backendStatus.online ? "var(--color-success)" : "var(--color-error)" }}>
              {backendStatus.online ? "Connected (localhost:8000)" : "Disconnected"}
            </span>
          </div>
        </div>

        {/* Mode Toggle */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>Execution Mode:</span>
          <div className="mode-selector">
            <button
              type="button"
              className={`mode-btn ${!apiMode ? "active" : ""}`}
              onClick={() => setApiMode(false)}
            >
              Simulation
            </button>
            <button
              type="button"
              className={`mode-btn ${apiMode ? "active" : ""}`}
              onClick={() => setApiMode(true)}
            >
              API Mode
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem", fontWeight: 500 }}>
            Enter Orchestrator Task Instruction:
          </label>
          <textarea
            className="prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isRunning}
            placeholder="Describe the task you want the multi-agent system to complete..."
          />
        </div>

        <button
          type="submit"
          className="run-btn"
          disabled={isRunning || !prompt.trim()}
        >
          {isRunning ? (
            <>
              <div className="spinner" style={{ width: "16px", height: "16px", borderLeftColor: "#fff" }}></div>
              Agents Orchestrating...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              Execute Agent System
            </>
          )}
        </button>

        <div>
          <div className="suggestion-header">Sample Task Presets</div>
          <div className="suggestion-chips">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className="suggestion-chip"
                onClick={() => setPrompt(s.text)}
                disabled={isRunning}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
