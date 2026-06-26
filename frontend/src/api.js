/**
 * API client to connect the React frontend with the FastAPI backend.
 * Provides live connectivity testing and structures placeholder functions
 * for endpoints you implement manually later.
 */

const DEFAULT_API_URL = "http://localhost:8000";

export const agentApi = {
  baseUrl: DEFAULT_API_URL,

  /**
   * Tests if the FastAPI backend is running and reachable.
   * Calls the root GET / endpoint.
   */
  async checkBackendStatus() {
    try {
      const response = await fetch(`${this.baseUrl}/`, {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      if (!response.ok) throw new Error("Server responded with error status");
      const data = await response.json();
      return { online: true, data };
    } catch (error) {
      return { online: false, error: error.message };
    }
  },

  /**
   * Template for submitting a new task request to your FastAPI agent orchestrator.
   * 
   * When you implement your custom backend, define a POST /api/tasks endpoint
   * that initiates your multi-agent flow.
   * 
   * @param {string} prompt - The task instruction to process
   */
  async submitTask(prompt) {
    console.warn("API Mode: submitTask called. Ensure POST /api/tasks is implemented on your backend.");
    
    // Suggested request implementation:
    /*
    try {
      const response = await fetch(`${this.baseUrl}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      if (!response.ok) throw new Error("Failed to submit task");
      return await response.json(); // Should return { task_id: "..." }
    } catch (error) {
      throw new Error(`Connection to backend task endpoint failed: ${error.message}`);
    }
    */
    
    throw new Error("POST /api/tasks is not implemented in the backend. Update backend/main.py with your agent logic.");
  },

  /**
   * Template for polling status and receiving logs from your multi-agent backend.
   * 
   * When you implement your custom backend, define a GET /api/tasks/{task_id}/status endpoint
   * to fetch real-time logs and agent steps.
   * 
   * @param {string} taskId - The ID returned from submitTask
   */
  async getTaskStatus(taskId) {
    console.warn(`API Mode: getTaskStatus called for ID ${taskId}. Ensure GET /api/tasks/{id}/status is implemented.`);
    
    // Suggested request implementation:
    /*
    try {
      const response = await fetch(`${this.baseUrl}/api/tasks/${taskId}/status`);
      if (!response.ok) throw new Error("Failed to query task status");
      return await response.json(); // e.g. { status: "running", logs: [...], result: "..." }
    } catch (error) {
      throw new Error(`Failed to check status for task ${taskId}: ${error.message}`);
    }
    */

    throw new Error("GET /api/tasks/{id}/status is not implemented in the backend. Implement this to query active run progress.");
  }
};
