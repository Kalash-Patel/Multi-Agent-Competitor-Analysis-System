from agents.code_agent import code_agent

test_state = {
    "original_query": "Compare Zomato vs Swiggy revenue 2024",
    "tasklist": [
        {
            "id": 1,
            "description": "Write Python code to compare Zomato and Swiggy revenue data and print a summary",
            "assigned_agent": "code_agent",
            "dependencies": []
        }
    ],
    "current_task_index": 0,
    "search_results": [
        {
            "topic": "Zomato vs Swiggy revenue comparison 2024",
            "api_references": "No external API needed. Use hardcoded data from public reports.",
            "implementation_strategy": "Create a Python dictionary with Zomato and Swiggy quarterly revenue figures for 2024. Calculate growth percentage. Print a formatted comparison table.",
            "constraints_and_edge_cases": "Use 2024 data only. Handle division by zero when calculating growth. All values in INR crore.",
            "reference_links": ["https://economictimes.com", "https://moneycontrol.com"],
            "unable_to_find": False
        }
    ],
    "code_written": "",
    "code_output": "",
    "code_error": "",
    "execution_retry": 0,
    "needs_search": False,
    "messages": []
}

result = code_agent(test_state)

print("=" * 50)
print("Code status  :", result.get("code_status"))
print("Task index   :", result.get("current_task_index"))
print("Retry count  :", result.get("execution_retry"))
print("Needs search :", result.get("needs_search"))
print("=" * 50)
print("Code written :")
print(result.get("code_written", "")[:500])
print("=" * 50)
print("Output       :")
print(result.get("code_output", "")[:300])
print("=" * 50)
print("Error        :", result.get("code_error", "None")[:200] if result.get("code_error") else "None")
print("=" * 50)
print("Message      :", result.get("messages", [{}])[0].get("content", ""))
print("Full error:")
print(result.get("code_error", ""))