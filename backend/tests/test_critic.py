from agents.critic_agent import critic_agent

print("=" * 50)
print("SCENARIO 1 — PASS (good output)")
print("=" * 50)

pass_state = {
    "original_query": "Compare Zomato vs Swiggy revenue",
    "code_written": "print('Zomato: 3288cr, Swiggy: 2763cr')",
    "code_output": "Zomato: 3288cr, Swiggy: 2763cr",
    "code_error": "",
    "retry_count": 0,
    "messages": []
}

result = critic_agent(pass_state)
print("Verdict     :", result.get("verdict"))
print("Goto        :", result.get("goto"))
print("Retry count :", result.get("retry_count"))
print("Feedback    :", result.get("feedback", "")[:150])
print("Report      :", result.get("final_report", "")[:150])

print()
print("=" * 50)
print("SCENARIO 2 — FAIL (code crashed)")
print("=" * 50)

fail_state = {
    "original_query": "Compare Zomato vs Swiggy revenue",
    "code_written": "print(undefined_variable)",
    "code_output": "",
    "code_error": "NameError: name 'undefined_variable' is not defined",
    "retry_count": 1,
    "messages": []
}

result2 = critic_agent(fail_state)
print("Verdict     :", result2.get("verdict"))
print("Goto        :", result2.get("goto"))
print("Retry count :", result2.get("retry_count"))
print("Feedback    :", result2.get("feedback", "")[:150])