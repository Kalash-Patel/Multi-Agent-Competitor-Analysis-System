import React from "react";

export default function AgentGraph({ currentAgent, completedAgents }) {
  const agents = [
    {
      id: "planner",
      name: "Planner Agent",
      role: "Decomposes instructions",
      icon: "📋",
      color: "var(--color-planner)",
      glow: "var(--color-planner-glow)",
      pulseClass: "pulse-planner",
      statusText: { idle: "Idle", active: "Thinking...", completed: "Done" }
    },
    {
      id: "research",
      name: "Research Agent",
      role: "Web Search & Context",
      icon: "🔍",
      color: "var(--color-research)",
      glow: "var(--color-research-glow)",
      pulseClass: "pulse-research",
      statusText: { idle: "Idle", active: "Searching...", completed: "Done" }
    },
    {
      id: "coder",
      name: "Code Agent",
      role: "Writes & Runs Python",
      icon: "💻",
      color: "var(--color-coder)",
      glow: "var(--color-coder-glow)",
      pulseClass: "pulse-coder",
      statusText: { idle: "Idle", active: "Executing...", completed: "Done" }
    },
    {
      id: "critic",
      name: "Critic Agent",
      role: "Verification & Audit",
      icon: "🛡️",
      color: "var(--color-critic)",
      glow: "var(--color-critic-glow)",
      pulseClass: "pulse-critic",
      statusText: { idle: "Idle", active: "Auditing...", completed: "Done" }
    }
  ];

  return (
    <div className="glass-panel" style={{ position: "relative" }}>
      <div className="panel-title">
        <span>Agent Execution Pipeline</span>
        <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Directed Flow</span>
      </div>

      <div className="agent-node-list">
        {/* Draw vertical connecting line */}
        <div 
          className="flow-line" 
          style={{ 
            top: "2.5rem", 
            bottom: "2.5rem", 
            width: "3px", 
            background: "linear-gradient(to bottom, var(--color-planner), var(--color-research), var(--color-coder), var(--color-critic))",
            opacity: currentAgent ? 0.6 : 0.2,
            transition: "opacity 0.5s ease"
          }}
        />

        {agents.map((agent, index) => {
          const isActive = currentAgent === agent.id;
          const isCompleted = completedAgents.includes(agent.id);
          const state = isActive ? "active" : isCompleted ? "completed" : "idle";

          return (
            <div
              key={agent.id}
              className={`agent-node ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
              style={{
                "--agent-color": agent.color,
                "--agent-glow": agent.glow,
                zIndex: 1
              }}
            >
              {/* Outer pulsing ring for active agent */}
              <div 
                className={`agent-avatar ${isActive ? agent.pulseClass : ""}`}
                style={{
                  "--agent-color": agent.color,
                  "--agent-glow": agent.glow
                }}
              >
                <span>{agent.icon}</span>
              </div>

              <div className="agent-info">
                <div className="agent-name" style={{ color: isActive ? agent.color : "inherit" }}>
                  {agent.name}
                </div>
                <div className="agent-role">{agent.role}</div>
              </div>

              <span className="agent-status-badge">
                {agent.statusText[state]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
