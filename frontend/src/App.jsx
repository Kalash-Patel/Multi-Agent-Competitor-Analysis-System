import React, { useState } from "react";
import ControlPanel from "./components/ControlPanel";
import AgentGraph from "./components/AgentGraph";
import TerminalConsole from "./components/TerminalConsole";
import CodeWorkspace from "./components/CodeWorkspace";
import { generateSimulation } from "./utils/simulationEngine";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentAgent, setCurrentAgent] = useState(null);
  const [completedAgents, setCompletedAgents] = useState([]);
  
  // UI Tabs Control inside Workspace
  const [activeTab, setActiveTab] = useState("plan");
  
  // Connection states
  const [apiMode, setApiMode] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ online: false });

  // Workspace code, plans, and evaluation
  const [workspaceData, setWorkspaceData] = useState({
    activeAgent: null,
    plan: [],
    researchNotes: "",
    code: "",
    executionOutput: "",
    criticReview: null
  });

  // Streaming console logs
  const [logs, setLogs] = useState([]);

  // Handles executing the mock multi-agent system simulation or live API
  const handleStartSimulation = async (prompt) => {
    // 1. Reset all previous runs
    setIsRunning(true);
    setCompletedAgents([]);
    setLogs([]);
    setWorkspaceData({
      activeAgent: null,
      plan: [],
      researchNotes: "",
      code: "",
      executionOutput: "",
      criticReview: null
    });
    
    // Add start notification
    const startLog = {
      id: `sys-start-${Date.now()}`,
      agent: "system",
      text: `Initializing multi-agent orchestrator for request: "${prompt}"`,
      timestamp: new Date().toLocaleTimeString()
    };
    setLogs([startLog]);
    await sleep(800);

    if (apiMode) {
      // Connect to WebSocket server on localhost:8000
      const wsUrl = "ws://localhost:8000/ws";
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("WebSocket connection established");
        ws.send(JSON.stringify({ query: prompt }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("WebSocket event:", data);

          if (data.event === "session_start") {
            setLogs(prev => [
              ...prev,
              {
                id: `sys-session-start-${Date.now()}`,
                agent: "system",
                text: `Backend session started for query: "${data.query}"`,
                timestamp: new Date().toLocaleTimeString()
              }
            ]);
          } else if (data.event === "node_update") {
            const { node, updates } = data;
            
            // Map backend node names to frontend agent names
            let frontendAgentName = node;
            if (node === "search_agent") frontendAgentName = "research";
            else if (node === "code_agent") frontendAgentName = "coder";

            setCurrentAgent(frontendAgentName);
            setWorkspaceData(prev => ({ ...prev, activeAgent: frontendAgentName }));

            // Append agent messages to console logs
            if (updates.messages && Array.isArray(updates.messages)) {
              const newLogs = updates.messages.map((msg, idx) => ({
                id: `${node}-${Date.now()}-${idx}`,
                agent: frontendAgentName,
                text: msg.content || "",
                timestamp: new Date().toLocaleTimeString()
              }));
              setLogs(prev => [...prev, ...newLogs]);
            }

            // Update workspace data based on active node
            if (node === "planner") {
              if (updates.tasklist && Array.isArray(updates.tasklist)) {
                const planSteps = updates.tasklist.map(task => 
                  `${task.id + 1}. ${task.description} (Agent: ${task.assigned_agent})`
                );
                setWorkspaceData(prev => ({ ...prev, plan: planSteps }));
              }
            } else if (node === "search_agent") {
              if (updates.search_results && Array.isArray(updates.search_results)) {
                setWorkspaceData(prev => {
                  let currentNotes = prev.researchNotes || "";
                  updates.search_results.forEach(result => {
                    currentNotes += `### Topic: ${result.topic || "Research Task"}\n`;
                    if (result.implementation_strategy) {
                      currentNotes += `**Strategy**: ${result.implementation_strategy}\n`;
                    }
                    if (result.api_references) {
                      currentNotes += `**API References**: ${result.api_references}\n`;
                    }
                    if (result.constraints_and_edge_cases) {
                      currentNotes += `**Constraints**: ${result.constraints_and_edge_cases}\n`;
                    }
                    if (result.reference_links && result.reference_links.length > 0) {
                      currentNotes += `**References**:\n`;
                      result.reference_links.forEach(link => {
                        if (typeof link === 'object') {
                          currentNotes += `- [${link.title || link.url || "Link"}](${link.url})\n`;
                        } else {
                          currentNotes += `- [Link](${link})\n`;
                        }
                      });
                    }
                    currentNotes += `\n---\n\n`;
                  });
                  return { ...prev, researchNotes: currentNotes };
                });
              }
            } else if (node === "code_agent") {
              setWorkspaceData(prev => ({
                ...prev,
                code: updates.code_written !== undefined ? updates.code_written : prev.code,
                executionOutput: updates.code_output !== undefined ? updates.code_output : prev.executionOutput
              }));
            } else if (node === "critic") {
              if (updates.score !== undefined || updates.checklist !== undefined) {
                setWorkspaceData(prev => ({
                  ...prev,
                  criticReview: {
                    score: updates.score || 0,
                    checklist: updates.checklist || [],
                    comments: updates.feedback || "No comment provided."
                  }
                }));
              }
            }

            // Add node to completed agents list
            setCompletedAgents(prev => {
              if (!prev.includes(frontendAgentName)) {
                return [...prev, frontendAgentName];
              }
              return prev;
            });

          } else if (data.event === "final_result") {
            setCurrentAgent(null);
            setIsRunning(false);
            setWorkspaceData(prev => ({ ...prev, activeAgent: null }));

            setLogs(prev => [
              ...prev,
              {
                id: `sys-success-${Date.now()}`,
                agent: "system",
                text: `Orchestrator workflow completed. Verdict: ${data.state?.verdict || "PASS"}`,
                timestamp: new Date().toLocaleTimeString()
              }
            ]);
            ws.close();
          } else if (data.event === "error") {
            setLogs(prev => [
              ...prev,
              {
                id: `sys-error-${Date.now()}`,
                agent: "system",
                text: `Error during backend execution: ${data.message}`,
                timestamp: new Date().toLocaleTimeString()
              }
            ]);
            setCurrentAgent(null);
            setIsRunning(false);
            setWorkspaceData(prev => ({ ...prev, activeAgent: null }));
            ws.close();
          }
        } catch (e) {
          console.error("Error parsing WebSocket message:", e);
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        setLogs(prev => [
          ...prev,
          {
            id: `sys-ws-error-${Date.now()}`,
            agent: "system",
            text: "Could not connect to FastAPI WebSocket server. Verify backend is running on localhost:8000.",
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
        setCurrentAgent(null);
        setIsRunning(false);
        setWorkspaceData(prev => ({ ...prev, activeAgent: null }));
      };

      ws.onclose = () => {
        console.log("WebSocket connection closed");
      };

      return;
    }

    const simulation = generateSimulation(prompt);

    // --- STAGE 1: PLANNER AGENT ---
    setCurrentAgent("planner");
    setWorkspaceData(prev => ({ ...prev, activeAgent: "planner" }));
    setActiveTab("plan");
    
    for (const log of simulation.stages.planner.logs) {
      await sleep(log.delay || 600);
      setLogs(prev => [...prev, log]);
    }
    // Update planner workspace data
    setWorkspaceData(prev => ({
      ...prev,
      plan: simulation.plan
    }));
    setCompletedAgents(["planner"]);
    await sleep(1000);

    // --- STAGE 2: RESEARCHER AGENT ---
    setCurrentAgent("research");
    setWorkspaceData(prev => ({ ...prev, activeAgent: "research" }));
    setActiveTab("research");

    for (const log of simulation.stages.research.logs) {
      await sleep(log.delay || 600);
      setLogs(prev => [...prev, log]);
    }
    // Update researcher workspace data
    setWorkspaceData(prev => ({
      ...prev,
      researchNotes: simulation.researchNotes
    }));
    setCompletedAgents(["planner", "research"]);
    await sleep(1000);

    // --- STAGE 3: CODE AGENT ---
    setCurrentAgent("coder");
    setWorkspaceData(prev => ({ ...prev, activeAgent: "coder" }));
    setActiveTab("code");

    for (const log of simulation.stages.coder.logs) {
      await sleep(log.delay || 600);
      setLogs(prev => [...prev, log]);
    }
    // Update coder workspace data
    setWorkspaceData(prev => ({
      ...prev,
      code: simulation.code,
      executionOutput: simulation.executionOutput
    }));
    setCompletedAgents(["planner", "research", "coder"]);
    await sleep(1000);

    // --- STAGE 4: CRITIC AGENT ---
    setCurrentAgent("critic");
    setWorkspaceData(prev => ({ ...prev, activeAgent: "critic" }));
    setActiveTab("critic");

    for (const log of simulation.stages.critic.logs) {
      await sleep(log.delay || 600);
      setLogs(prev => [...prev, log]);
    }
    // Update critic workspace data
    setWorkspaceData(prev => ({
      ...prev,
      criticReview: simulation.criticReview
    }));
    setCompletedAgents(["planner", "research", "coder", "critic"]);
    await sleep(1000);

    // --- WORKFLOW COMPLETE ---
    setCurrentAgent(null);
    setIsRunning(false);
    setWorkspaceData(prev => ({ ...prev, activeAgent: null }));
    
    // Add success flag log
    setLogs(prev => [
      ...prev,
      {
        id: `sys-success-${Date.now()}`,
        agent: "system",
        text: "Orchestrator workflow completed. All agent reviews PASSED.",
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  const handleClearLogs = () => {
    if (isRunning) return;
    setLogs([]);
  };

  return (
    <div>
      <header className="app-header">
        <div className="app-title-group">
          <div className="logo-icon">Ω</div>
          <div>
            <h1>Multi-Agent Sandbox Dashboard</h1>
            <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0 }}>
              Planner • Research • Code • Critic System Orchestration
            </p>
          </div>
        </div>

        <div className="api-toggle-container">
          <div className="connection-pill">
            <span className={`connection-dot ${backendStatus.online ? 'online' : 'offline'}`}></span>
            <span style={{ fontSize: "0.75rem", color: backendStatus.online ? "var(--color-success)" : "var(--color-error)" }}>
              FastAPI: {backendStatus.online ? "ONLINE" : "OFFLINE"}
            </span>
          </div>
        </div>
      </header>

      <main className="app-container">
        {/* Left Column: Settings and Process Pipeline */}
        <div className="left-column">
          <ControlPanel
            onStartSimulation={handleStartSimulation}
            isRunning={isRunning}
            apiMode={apiMode}
            setApiMode={setApiMode}
            backendStatus={backendStatus}
            setBackendStatus={setBackendStatus}
          />
          
          <AgentGraph
            currentAgent={currentAgent}
            completedAgents={completedAgents}
          />
        </div>

        {/* Right Column: Code Workspace and Terminal Console */}
        <div className="right-column">
          <CodeWorkspace
            data={workspaceData}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            apiMode={apiMode}
            backendStatus={backendStatus}
          />
          
          <TerminalConsole
            logs={logs}
            onClear={handleClearLogs}
          />
        </div>
      </main>
    </div>
  );
}
