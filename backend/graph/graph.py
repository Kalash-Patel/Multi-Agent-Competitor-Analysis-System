# pyrefly: ignore [missing-import]
from langgraph.graph import StateGraph, END
from state.agent_state import AgentState
from agents.planner import planner_agent
from agents.search_agent import search_agent
from agents.code_agent import code_agent
from agents.critic_agent import critic_agent
# pyrefly: ignore [missing-import]
from graph.conditions import critic_routing, search_routing, code_routing


def build_graph():
    graph = StateGraph(AgentState)

    # Add nodes
    graph.add_node("planner", planner_agent)
    graph.add_node("search_agent", search_agent)
    graph.add_node("code_agent", code_agent)
    graph.add_node("critic", critic_agent)

    # Entry point
    graph.set_entry_point("planner")

    # Fixed edges
    graph.add_edge("planner", "search_agent")

    # Conditional edges
    graph.add_conditional_edges(
        "search_agent",
        search_routing,
        {
            "search_agent": "search_agent",
            "code_agent": "code_agent",
            "critic": "critic"
        }
    )

    graph.add_conditional_edges(
        "code_agent",
        code_routing,
        {
            "search_agent": "search_agent",
            "code_agent": "code_agent",
            "critic": "critic"
        }
    )

    graph.add_conditional_edges(
        "critic",
        critic_routing,
        {
            "planner": "planner",
            "search_agent": "search_agent",
            "code_agent": "code_agent",
            "end": END
        }
    )

    return graph.compile()


# Compiled graph — import this in FastAPI
compiled_graph = build_graph()