from services.utils import parse_json_response
from services.llm_service import get_search_llm
# pyrefly: ignore [missing-import]
from services.prompt_template import SEARCH_SYSTEM_PROMPT, SEARCH_USER_PROMPT
from tools.tavily_search import tavily_search
from state.agent_state import AgentState
from langchain_core.messages import SystemMessage, HumanMessage


def search_agent(state: AgentState) -> dict:

    # Step 1 — read State safely
    tasklist = state.get("tasklist", [])
    current_task_index = state.get("current_task_index", 0)
    original_query = state.get("original_query", "")

    # Step 2 — boundary check FIRST
    if not tasklist or current_task_index >= len(tasklist):
        return {
            "search_status": "skipped",
            "unable_to_find": False,
            "current_task_index": current_task_index,
            "messages": [{"role": "search_agent", "content": "No valid task found."}]
        }

    # Step 3 — get current task
    current_task = tasklist[current_task_index]

    # Step 4 — check if this task belongs to search agent
    if current_task.get("assigned_agent") != "search_agent":
        return {
            "search_status": "skipped",
            "unable_to_find": False,
            "current_task_index": current_task_index + 1,
            "messages": [{"role": "search_agent", "content": f"Task {current_task_index} not for search agent. Skipping."}]
        }

    # Step 5 — call Tavily with task description
    raw_results = tavily_search(current_task["description"])

    # Step 6 — format results for LLM
    search_results_str = "\n\n".join([
        f"Title: {r['title']}\nURL: {r['url']}\nContent: {r['content']}"
        for r in raw_results
    ])

    # Step 7 — build and send LLM prompt
    user_msg = SEARCH_USER_PROMPT.format(
        original_query=original_query,
        current_task=current_task["description"],
        search_results_str=search_results_str
    )

    llm = get_search_llm()
    response = llm.invoke([
        SystemMessage(content=SEARCH_SYSTEM_PROMPT),
        HumanMessage(content=user_msg)
    ])

    # Step 8 — parse JSON response
    try:
        data = parse_json_response(str(response.content))
    except Exception as e:
        return {
            "search_status": "failed",
            "unable_to_find": True,
            "current_task_index": current_task_index + 1,
            "messages": [{"role": "search_agent", "content": f"Parse failed: {str(e)}"}]
        }

    # Step 9 — return State update
    return {
        "search_results": [{
            "topic": data.get("topic") or "",
            "api_references": data.get("api_references") or "",
            "implementation_strategy": data.get("implementation_strategy") or "",
            "constraints_and_edge_cases": data.get("constraints_and_edge_cases") or "",
            "reference_links": data.get("reference_links") or [],
            "unable_to_find": data.get("unable_to_find", False)
        }],
        "search_status": "done",
        "current_task_index": current_task_index + 1,
        "messages": [{
            "role":     "search_agent",
            "content": f"Completed: {current_task['description']}"
        }]
    }