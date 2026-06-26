from state.agent_state import AgentState

def critic_routing(state: AgentState) -> str:
    return state.get("goto", "end")

def search_routing(state: AgentState) -> str:
    tasklist = state.get("tasklist", [])
    current_index = state.get("current_task_index", 0)

    # All tasks done — go to critic
    if current_index >= len(tasklist):
        return "critic"

    next_task = tasklist[current_index]
    assigned = next_task.get("assigned_agent", "")

    if assigned == "search_agent":
        return "search_agent"
    elif assigned == "code_agent":
        return "code_agent"
    else:
        return "critic"

def code_routing(state: AgentState) -> str:
    code_status = state.get("code_status", "")
    needs_search = state.get("needs_search", False)
    execution_retry = state.get("execution_retry", 0)
    tasklist = state.get("tasklist", [])
    current_index = state.get("current_task_index", 0)

    if needs_search:
        return "search_agent"

    # Retry code before going to critic
    if code_status == "failed" and execution_retry < 2:
        return "code_agent"

    if current_index < len(tasklist):
        next_task = tasklist[current_index]
        assigned = next_task.get("assigned_agent", "")
        if assigned == "code_agent":
            return "code_agent"
        elif assigned == "search_agent":
            return "search_agent"

    return "critic"

    