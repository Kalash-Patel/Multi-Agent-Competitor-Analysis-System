# pyrefly: ignore [missing-import]
from langchain_groq import ChatGroq
from config.settings import (
    GROQ_API_KEY,
    PLANNER_MODEL,
    SEARCH_MODEL,
    CODE_MODEL,
    CRITIC_MODEL
)


def get_planner_llm() -> ChatGroq:
    try:
        return ChatGroq(
            model=PLANNER_MODEL,
            api_key=GROQ_API_KEY,
            temperature=0
        )
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Planner LLM: {str(e)}") from e


def get_search_llm() -> ChatGroq:
    try:
        return ChatGroq(
            model=SEARCH_MODEL,
            api_key=GROQ_API_KEY,
            temperature=0.1
        )
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Search LLM: {str(e)}") from e


def get_code_llm() -> ChatGroq:
    try:
        return ChatGroq(
            model=CODE_MODEL,
            api_key=GROQ_API_KEY,
            temperature=0.1
        )
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Code LLM: {str(e)}") from e


def get_critic_llm() -> ChatGroq:
    try:
        return ChatGroq(
            model=CRITIC_MODEL,
            api_key=GROQ_API_KEY,
            temperature=0
        )
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Critic LLM: {str(e)}") from e