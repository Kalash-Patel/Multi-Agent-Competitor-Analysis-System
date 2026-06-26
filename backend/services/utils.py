import json
import re

def parse_json_response(content_str: str) -> dict:
    content_str = content_str.strip()
    
    # First try — extract from markdown fences
    match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", content_str)
    if match:
        json_str = match.group(1).strip()
    else:
        # Second try — find first { and last }
        start = content_str.find("{")
        end = content_str.rfind("}") + 1
        if start == -1 or end == 0:
            raise ValueError(f"No JSON found in response: {content_str[:200]}")
        json_str = content_str[start:end]
    
    return json.loads(json_str)

def extract_code(content: str) -> str:
    """
    Extract code from a string that may contain markdown code fences.
    Returns only the code content, without fences or surrounding text.
    """
    content_str = content.strip()
    # Match ```python ... ``` or ``` ... ```
    match = re.search(r"```(?:python)?\s*([\s\S]*?)\s*```", content_str)
    if match:
        return match.group(1).strip()
    # Fallback: return the whole string if no fences found (simpler)
    return content.strip()
