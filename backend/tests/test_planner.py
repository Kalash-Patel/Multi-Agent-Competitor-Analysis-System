from agents.planner import planner_agent

# Simulate a first-run State
test_state = {
    "original_query": "Give me a competitor analysis of Zomato",
    "tasklist": [],
    "replan_reason": "",
    "messages": []
}

result = planner_agent(test_state)
print("Tasks created:", len(result["tasklist"]))
print("First task:", result["tasklist"][0])
print("Message:", result["messages"][0]["content"])