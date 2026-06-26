from idna import idnadata
from services.utils import parse_json_response
from services.llm_service import get_critic_llm
# pyrefly: ignore [missing-import]
from services.prompt_template import CRITIC_SYSTEM_PROMPT, CRITIC_USER_PROMPT
from state.agent_state import AgentState
from langchain_core.messages import SystemMessage, HumanMessage


# Find the last code task index to reset to
def find_last_code_task_index(tasklist: list) -> int:
    for i in range(len(tasklist) - 1, -1, -1):
        if tasklist[i].get("assigned_agent") == "code_agent":
            return i
    return 0

def critic_agent(state: AgentState) -> dict:

    original_query = state.get("original_query", "")
    code_written = state.get("code_written", "")
    code_output = state.get("code_output", "")
    code_error = state.get("code_error", "")
    retry_count = state.get("retry_count", 0)

    # Check retry limit BEFORE LLM call
    if retry_count >= 3:
        return {
            "verdict": "MAX_RETRY",
            "goto": "end",
            "retry_count": retry_count,
            "final_report": "Maximum retries reached. Best available output shown.",
            "feedback": "",
            "clarification_question": "",
            "messages": [{"role": "critic", "content": "Max retries reached. Forcing end."}]
        }

    user_msg = CRITIC_USER_PROMPT.format(
        original_query=original_query,
        code_written=code_written or "No code written.",
        code_output=code_output or "No output.",
        code_error=code_error or "No error.",
        retry_count=str(retry_count)
    )

    llm = get_critic_llm()
    response = llm.invoke([
        SystemMessage(content=CRITIC_SYSTEM_PROMPT),
        HumanMessage(content=user_msg)
    ])

    try:
        data = parse_json_response(response.content)
        verdict = data.get("verdict", "FAIL")

        # LLM decides goto — trust it
        goto = data.get("goto", "end")

        # Increment retry if not passing
        new_retry_count = retry_count + (0 if verdict == "PASS" else 1)

        tasklist = state.get("tasklist", [])
        current_index = state.get("current_task_index", 0)

        # If routing back to code_agent — reset index to last code task
        reset_index = current_index
        if goto == "code_agent":
            reset_index = find_last_code_task_index(tasklist)
        elif goto == "search_agent":
            reset_index = 0  # restart from beginning

        return {
            "verdict": verdict,
            "goto": goto,
            "current_task_index": reset_index,   # ← add this
            "retry_count": new_retry_count,
            "final_report": data.get("final_report", ""),
            "feedback": data.get("feedback", ""),
            "clarification_question": data.get("clarification_question", ""),
            "score": data.get("score", 0),
            "checklist": data.get("checklist", []),
            "messages": [{
                "role": "critic",
                "content": f"Verdict: {verdict} | Score: {data.get('score', 0)} | Next: {goto}"
            }]
        }

    except Exception as e:
        return {
            "verdict": "FAIL",
            "goto": "planner",           # valid node name
            "retry_count": retry_count + 1,
            "final_report": "",
            "feedback": f"Critic parse error: {str(e)}",
            "clarification_question": "",
            "score": 0,
            "checklist": [],
            "messages": [{"role": "critic", "content": f"Parse error: {str(e)}"}]
        }