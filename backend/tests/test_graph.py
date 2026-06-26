from graph.graph import compiled_graph

initial_state = {
    "original_query": "Compare Zomato vs Swiggy revenue in 2024",
    "messages": [],
    "tasklist": [],
    "current_task_index": 0,
    "replan_reason": "",
    "search_results": [],
    "search_status": "",
    "current_query": "",
    "unable_to_find": False,
    "code_written": "",
    "code_output": "",
    "code_error": "",
    "needs_search": False,
    "execution_retry": 0,
    "code_status": "",
    "verdict": "",
    "feedback": "",
    "goto": "",
    "retry_count": 0,
    "final_report": "",
    "clarification_question": ""
}

print("Starting multi-agent graph...")
print("=" * 50)

result = compiled_graph.invoke(initial_state)
print("SEARCH RESULTS PASSED TO CODE:")
for sr in result.get("search_results", []):
    print(f"  Topic: {sr.get('topic')}")
    print(f"  Constraints: {sr.get('constraints_and_edge_cases', '')[:200]}")
    print()

print("=" * 50)
print("FINAL RESULTS")
print("=" * 50)
print("Verdict      :", result.get("verdict"))
print("Final report :", result.get("final_report", "")[:300])
print("Tasks ran    :", len(result.get("tasklist", [])))
print("Searches done:", len(result.get("search_results", [])))
print("Retry count  :", result.get("retry_count"))

# ADD THESE to diagnose Code Agent
print("=" * 50)
print("CODE WRITTEN:")
print(result.get("code_written", "")[:500])
print("=" * 50)
print("CODE OUTPUT:")
print(result.get("code_output", "")[:300])
print("=" * 50)
print("CODE ERROR:")
print(result.get("code_error", "")[:500])
print("=" * 50)
print("EXECUTION RETRY:", result.get("execution_retry"))
print("CODE STATUS:", result.get("code_status"))

# Show full message history
print("=" * 50)
print("MESSAGE HISTORY:")
for msg in result.get("messages", []):
    print(f"  [{msg.get('role')}]: {msg.get('content', '')[:100]}")