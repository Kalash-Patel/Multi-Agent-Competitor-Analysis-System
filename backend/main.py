# pyrefly: ignore [missing-import]
from fastapi import FastAPI
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
from api.websocket import websocket_router

app = FastAPI(
    title="Multi-Agent System Backend API",
    description="Minimal FastAPI configuration for the Multi-Agent visualizer. Custom LLM endpoints can be implemented here.",
    version="1.0.0"
)

# Enable CORS for frontend interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production environments
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(websocket_router)

@app.get("/")
def read_root():
    """
    Root status endpoint. Useful for checking backend connectivity from the frontend.
    """
    return {
        "status": "online",
        "agent_system": "active",
        "available_agents": {
            "planner": "Plan and decompose user requests into subtasks",
            "research": "Search the web for tools, definitions, or references",
            "coder": "Write and locally execute Python code to solve issues",
            "critic": "Analyze code, console outputs, and verify against targets"
        },
        "message": "FastAPI is running successfully. Implement your LLM agent endpoints here."
    }

