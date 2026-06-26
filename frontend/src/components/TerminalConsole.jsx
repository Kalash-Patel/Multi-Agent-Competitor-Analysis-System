import React, { useEffect, useRef } from "react";

export default function TerminalConsole({ logs, onClear }) {
  const bodyRef = useRef(null);

  // Auto scroll to bottom when new logs arrive
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [logs]);

  const getAgentClass = (agent) => {
    switch (agent) {
      case "planner": return "log-agent-planner";
      case "research": return "log-agent-research";
      case "coder": return "log-agent-coder";
      case "critic": return "log-agent-critic";
      default: return "log-agent-system";
    }
  };

  const getAgentLabel = (agent) => {
    if (!agent) return "SYSTEM";
    return agent.toUpperCase();
  };

  return (
    <div className="terminal-console">
      <div className="terminal-header">
        <div className="terminal-controls">
          <span className="term-dot red" />
          <span className="term-dot yellow" />
          <span className="term-dot green" />
        </div>
        <span className="terminal-title">AGENT_CONSOLES_LOG</span>
        <button 
          onClick={onClear}
          className="copy-btn" 
          style={{ padding: "0.15rem 0.4rem" }}
          title="Clear Terminal Logs"
        >
          Clear
        </button>
      </div>

      <div className="terminal-body" ref={bodyRef}>
        {logs.length === 0 ? (
          <div style={{ color: "var(--text-muted)", fontStyle: "italic", textAlign: "center", marginTop: "4rem" }}>
            Terminal idle. Start execution to display real-time orchestrator signals.
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="log-entry">
              <span className="log-time">[{log.timestamp}]</span>
              <span className={`log-agent ${getAgentClass(log.agent)}`}>
                [{getAgentLabel(log.agent)}]
              </span>
              <span className="log-text">{log.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
