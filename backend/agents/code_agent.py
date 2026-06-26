import json
from services.utils import extract_code
from services.llm_service import get_code_llm
from services.prompt_template import CODE_SYSTEM_PROMPT, CODE_USER_PROMPT
from state.agent_state import AgentState
from tools.code_executor import execute_with_timeout
from langchain_core.messages import SystemMessage, HumanMessage


def code_agent(state: AgentState) -> dict:

    # Step 1 — read State
    tasklist = state.get("tasklist", [])
    current_task_index = state.get("current_task_index", 0)
    original_query = state.get("original_query", "")
    execution_retry = state.get("execution_retry", 0)
    critic_feedback = state.get("feedback", "")


    # Step 2 — boundary check
    if not tasklist or current_task_index >= len(tasklist):
        return {
            "code_status": "skipped",
            "current_task_index": current_task_index,
            "messages": [{"role": "code_agent", "content": "No valid task found."}]
        }

    current_task = tasklist[current_task_index]

    # Step 3 — check assignment
    if current_task.get("assigned_agent") != "code_agent":
        return {
            "code_status": "skipped",
            "current_task_index": current_task_index + 1,
            "messages": [{"role": "code_agent", "content": "Task not for code agent. Skipping."}]
        }

    # Step 4 — format research notes
    search_results = state.get("search_results", [])
    research_notes_str = ""
    for sr in search_results:
        research_notes_str += f"Topic: {sr.get('topic', '')}\n"
        research_notes_str += f"API References: {sr.get('api_references', '')}\n"
        research_notes_str += f"Strategy: {sr.get('implementation_strategy', '')}\n"
        research_notes_str += f"Constraints: {sr.get('constraints_and_edge_cases', '')}\n\n"

    # Step 5 — build prompt
    user_msg = CODE_USER_PROMPT.format(
        original_query=original_query,
        research_notes_str=research_notes_str or "No research notes.",
        previous_code=state.get("code_written", "") or "No previous code.",
        previous_output=state.get("code_output", "") or "No previous output.",
        previous_error=state.get("code_error", "") or "No previous error.",
        critic_feedback=state.get("feedback", "") or "No feedback."
    )

    # Step 6 — call LLM
    llm = get_code_llm()
    response = llm.invoke([
        SystemMessage(content=CODE_SYSTEM_PROMPT),
        HumanMessage(content=user_msg)
    ])

    # Step 7 — extract code string
    try:
        extracted_code = extract_code(response.content)
    except Exception as e:
        return {
            "code_status": "failed",
            "code_error": f"Code extraction failed: {str(e)}",
            "execution_retry": execution_retry + 1,
            "needs_search": execution_retry >= 2,
            "current_task_index": current_task_index,
            "messages": [{"role": "code_agent", "content": f"Extraction failed: {str(e)}"}]
        }

    # Step 8 — execute code
    execution_result = execute_with_timeout(extracted_code, timeout=30)
    success = execution_result["success"]
    if success and not execution_result["output"].strip():
        success = False
        execution_result["error"] = "Code executed but produced no output. Ensure print statements exist."

    # Step 9 — return State update
    return {
        "code_written": extracted_code,
        "code_output": execution_result["output"],
        "code_error": execution_result["error"],
        "code_status": "success" if success else "failed",
        "needs_search": not success and execution_retry >= 2,
        "execution_retry": execution_retry + (0 if success else 1),
        "current_task_index": current_task_index + 1,
        "messages": [{
            "role": "code_agent",
            "content": f"Code {'succeeded' if success else 'failed (retry ' + str(execution_retry + 1) + ')'}: {current_task['description']}"
        }]
    }