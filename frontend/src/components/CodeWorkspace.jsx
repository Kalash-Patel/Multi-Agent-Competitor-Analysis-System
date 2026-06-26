import React, { useState, useEffect } from "react";

// Basic helper to highlight Python syntax for visualization
function highlightPythonCode(codeStr) {
  if (!codeStr) return "";
  // Escape standard symbols
  let escaped = codeStr
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Regex rules for simple highlighting
  // Comments
  escaped = escaped.replace(/(#.*)/g, '<span class="hl-comment">$1</span>');
  
  // Strings
  escaped = escaped.replace(/(["'])(.*?)\1/g, '<span class="hl-string">"$2"</span>');

  // Keywords
  const keywords = [
    "def", "class", "return", "import", "from", "as", "try", 
    "except", "for", "in", "if", "elif", "else", "while", "raise"
  ];
  keywords.forEach(kw => {
    const regex = new RegExp(`\\b(${kw})\\b`, "g");
    escaped = escaped.replace(regex, '<span class="hl-keyword">$1</span>');
  });

  // Builtins / functions
  const functions = ["print", "len", "max", "min", "mean", "json", "requests", "BeautifulSoup", "DataFrame", "range", "float", "int"];
  functions.forEach(fn => {
    const regex = new RegExp(`\\b(${fn})\\b`, "g");
    escaped = escaped.replace(regex, '<span class="hl-function">$1</span>');
  });

  // Numbers
  escaped = escaped.replace(/\b(\d+)\b/g, '<span class="hl-number">$1</span>');

  return escaped;
}

// Render markdown basic block for Research notes
function renderMarkdown(mdStr) {
  if (!mdStr) return "";
  let html = mdStr
    .replace(/### (.*)/g, "<h3>$1</h3>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/- \`([^\`]+)\` (.*)/g, "<li><code>$1</code> $2</li>")
    .replace(/- (.*)/g, "<li>$1</li>")
    .replace(/\`([^\`]+)\`/g, "<code>$1</code>");
  
  // Wrap list items
  if (html.includes("<li>")) {
    // Basic formatting
    html = html.replace(/(<li>.*<\/li>)/gs, "<ul>$1<\/ul>");
  }
  return html;
}

export default function CodeWorkspace({ data, activeTab, setActiveTab, apiMode, backendStatus }) {
  
  // Sync tab updates as progress runs
  useEffect(() => {
    if (data.activeAgent) {
      if (data.activeAgent === "planner") setActiveTab("plan");
      else if (data.activeAgent === "research") setActiveTab("research");
      else if (data.activeAgent === "coder") setActiveTab("code");
      else if (data.activeAgent === "critic") setActiveTab("critic");
    }
  }, [data.activeAgent, setActiveTab]);

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!data.code) return;
    navigator.clipboard.writeText(data.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { id: "plan", label: "Decomposed Plan", agent: "planner" },
    { id: "research", label: "Research Notes", agent: "research" },
    { id: "code", label: "Python Code", agent: "coder" },
    { id: "output", label: "Terminal Output", agent: "coder" },
    { id: "critic", label: "Critic Review", agent: "critic" }
  ];

  // Helper checking if an agent has run or is currently running
  const hasData = (tabId) => {
    if (tabId === "plan") return data.plan && data.plan.length > 0;
    if (tabId === "research") return !!data.researchNotes;
    if (tabId === "code") return !!data.code;
    if (tabId === "output") return !!data.executionOutput;
    if (tabId === "critic") return data.criticReview && data.criticReview.score !== undefined;
    return false;
  };

  return (
    <div className="glass-panel" style={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
      <div className="workspace-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`workspace-tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {hasData(tab.id) && (
              <span 
                style={{ 
                  display: "inline-block", 
                  width: "6px", 
                  height: "6px", 
                  background: "var(--color-success)", 
                  borderRadius: "50%", 
                  marginLeft: "5px",
                  verticalAlign: "middle" 
                }} 
              />
            )}
          </button>
        ))}
      </div>

      <div className="workspace-content">
        {/* Empty State before run */}
        {!hasData(activeTab) && (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
              <line x1="8" y1="21" x2="16" y2="21"></line>
              <line x1="12" y1="17" x2="12" y2="21"></line>
            </svg>
            {activeTab === "plan" && <p>No execution plan compiled. Enter a prompt and trigger execution.</p>}
            {activeTab === "research" && <p>Research is idle. The Research Agent will summarize documentation here.</p>}
            {activeTab === "code" && <p>Coder Workspace is empty. Generated Python code will render here.</p>}
            {activeTab === "output" && <p>Sandbox execution logs will appear once the Python script is run.</p>}
            {activeTab === "critic" && <p>Critic has not reviewed any workspace outputs yet.</p>}
          </div>
        )}

        {/* API Mode and Disconnected warning */}
        {apiMode && activeTab === "plan" && !backendStatus.online && (
          <div className="guide-container" style={{ marginTop: "1rem" }}>
            <div className="critic-comments-box" style={{ background: "rgba(239, 68, 68, 0.04)", borderColor: "rgba(239, 68, 68, 0.15)", color: "#991b1b" }}>
              <strong>API Setup Required:</strong> To use Live API mode, you must launch your FastAPI server on <code>localhost:8000</code>.
            </div>
            <p>Once you implement your custom backend, you can initiate tasks by routing them here. Below is the recommended implementation pattern for your backend <code>main.py</code>:</p>
            <div className="guide-code-box">
              {`# In backend/main.py
from pydantic import BaseModel

class TaskRequest(BaseModel):
    prompt: str

@app.post("/api/tasks")
def run_agent_workflow(req: TaskRequest):
    # 1. Trigger Planner Agent
    # 2. Trigger Research Agent
    # 3. Trigger Code Agent
    # 4. Trigger Critic Agent
    return {
        "task_id": "job_123abc",
        "status": "initiated"
    }`}
            </div>
          </div>
        )}

        {/* Plan tab */}
        {hasData("plan") && activeTab === "plan" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <h3 style={{ fontSize: "1rem", color: "var(--color-planner)", borderBottom: "1px solid var(--panel-border)", paddingBottom: "0.5rem" }}>
              Planner Task Decomposition
            </h3>
            <ul style={{ listStyleType: "none", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {data.plan.map((step, idx) => (
                <li 
                  key={idx} 
                  style={{ 
                    padding: "0.75rem", 
                    background: "rgba(0,0,0,0.02)", 
                    borderRadius: "6px", 
                    borderLeft: "3px solid var(--color-planner)",
                    fontSize: "0.9rem"
                  }}
                >
                  {step}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Research Notes tab */}
        {hasData("research") && activeTab === "research" && (
          <div 
            className="md-content" 
            dangerouslySetInnerHTML={{ __html: renderMarkdown(data.researchNotes) }} 
          />
        )}

        {/* Python Code tab */}
        {hasData("code") && activeTab === "code" && (
          <div className="code-viewer-container">
            <div className="code-header">
              <span className="code-lang-label">python_sandbox.py</span>
              <button className="copy-btn" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <pre className="code-pre">
              <code dangerouslySetInnerHTML={{ __html: highlightPythonCode(data.code) }} />
            </pre>
          </div>
        )}

        {/* Code Output tab */}
        {hasData("output") && activeTab === "output" && (
          <div className="code-viewer-container" style={{ background: "#fafafa" }}>
            <div className="code-header" style={{ background: "#f1f5f9" }}>
              <span className="code-lang-label">Console stdout</span>
              <span className="status-badge" style={{ background: "rgba(16, 185, 129, 0.08)", color: "#047857" }}>
                Exit Code 0
              </span>
            </div>
            <pre style={{ padding: "1rem", color: "#1e293b", fontFamily: "Fira Code, monospace", fontSize: "0.8rem", whiteSpace: "pre-wrap" }}>
              {data.executionOutput}
            </pre>
          </div>
        )}

        {/* Critic Review tab */}
        {hasData("critic") && activeTab === "critic" && (
          <div className="critic-card">
            <div className="critic-header">
              <div>
                <h3 style={{ fontSize: "1.1rem", margin: 0, color: "var(--color-critic)" }}>Critic Evaluation</h3>
                <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0 }}>Workspace Safety & Target Code Review</p>
              </div>
              <div className="critic-score-gauge">
                <span className="critic-score-val">{data.criticReview.score}/100</span>
                <span style={{ fontSize: "0.65rem", textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>Audit Score</span>
              </div>
            </div>

            <div className="critic-checklist">
              {data.criticReview.checklist.map((item, idx) => (
                <div key={idx} className="checklist-item">
                  <span className="checklist-check">✓</span>
                  <span>{item.item}</span>
                  <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "var(--color-success)", fontWeight: 600 }}>PASSED</span>
                </div>
              ))}
            </div>

            <div className="critic-comments-box">
              <strong>Critic Comments:</strong>
              <p style={{ marginTop: "0.25rem", color: "inherit", fontSize: "0.85rem" }}>
                {data.criticReview.comments}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
