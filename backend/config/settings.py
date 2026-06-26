import os
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

load_dotenv()

# ── REQUIRED KEYS — app will not start without these ──────────
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing from .env file")

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
if not TAVILY_API_KEY:
    raise ValueError("TAVILY_API_KEY is missing from .env file")

LANGSMITH_API_KEY = os.getenv("LANGSMITH_API_KEY")
if not LANGSMITH_API_KEY:
    raise ValueError("LANGSMITH_API_KEY is missing from .env file")

# ── OPTIONAL KEYS — have sensible defaults ─────────────────────
LANGSMITH_PROJECT    = os.getenv("LANGSMITH_PROJECT",    "multi-agent-system")
LANGCHAIN_TRACING_V2 = os.getenv("LANGCHAIN_TRACING_V2", "true")

# ── ACTIVATE LANGSMITH TRACING ─────────────────────────────────
# LangChain reads directly from os.environ — not Python variables
os.environ["LANGCHAIN_API_KEY"]      = LANGSMITH_API_KEY
os.environ["LANGCHAIN_PROJECT"]      = LANGSMITH_PROJECT
os.environ["LANGCHAIN_TRACING_V2"]   = LANGCHAIN_TRACING_V2

# ── MODEL NAMES — free Groq models ────────────────────────────
PLANNER_MODEL = os.getenv("PLANNER_MODEL", "llama-3.3-70b-versatile")
SEARCH_MODEL  = os.getenv("SEARCH_MODEL",  "llama-3.1-8b-instant")
CODE_MODEL    = os.getenv("CODE_MODEL",    "llama-3.3-70b-versatile")
CRITIC_MODEL  = os.getenv("CRITIC_MODEL",  "llama-3.3-70b-versatile")