from services.utils import parse_json_response
from services.llm_service import get_planner_llm
from services.prompt_template import PLANNER_SYSTEM_PROMPT, PLANNER_USER_PROMPT
# pyrefly: ignore [missing-import]
from state.agent_state import AgentState
from langchain_core.messages import SystemMessage, HumanMessage


def planner_agent(state: AgentState):
    query = state.get("original_query", "")
    tasks = state.get("tasklist", [])
    replan = state.get("replan_reason", None)

    user_msg = PLANNER_USER_PROMPT.format(
        original_query=query,
        replan_reason=replan if replan else "",
        task_list_str=tasks if tasks else ""
    )
    
    llm = get_planner_llm()
    response = llm.invoke([
        SystemMessage(content=PLANNER_SYSTEM_PROMPT),
        HumanMessage(content=user_msg)
    ])
    
    content = response.content
    try:
        # removes leading/trailing whitespace
        content_str = str(content).strip()
        data = parse_json_response(content_str)
        parsed_tasks = data.get("tasks", [])
        reasoning = data.get("reasoning", "")
    except Exception as e:
        return {
            "tasklist": [],
            "current_task_index": 0,
            "replan_reason": f"Parsing failed: {str(e)}",
            "messages": [{
                "role": "planner",
                "content": f"Failed to parse planner JSON: {str(e)}. Raw response: {content}"
            }]
        }
    
    return {
        "tasklist": parsed_tasks,
        "current_task_index": 0,
        "replan_reason": "",
        "messages": [{
            "role": "planner",
            "content": f"Plan created with {len(parsed_tasks)} tasks. Reasoning: {reasoning}"
        }]
    }
