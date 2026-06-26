from agents.search_agent import search_agent

test_state = {
    "original_query": "Give me a competitor analysis of Zomato",
    "tasklist": [
        {
            "id": 1,
            "description": "Search for Zomato main competitors in India 2024",
            "assigned_agent": "search_agent",
            "dependencies": []
        }
    ],
    "current_task_index": 0,
    "search_results": [],
    "messages": []
}

result = search_agent(test_state)
print("Status:", result["search_status"])
print("Task index after:", result["current_task_index"])
print("Results stored:", len(result["search_results"]))
print("Topic:", result["search_results"][0].get("topic", ""))
print("Unable to find:", result["unable_to_find"])