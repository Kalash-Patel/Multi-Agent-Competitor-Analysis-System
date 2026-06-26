# Tavily API wrapper
# pyrefly: ignore [missing-import]
from tavily import TavilyClient
from config.settings import TAVILY_API_KEY

client = TavilyClient(api_key=TAVILY_API_KEY)
# results = client.search(query="Zomato competitors India 2024")
# print(results)
# query="Zomato competitors India 2024"

def tavily_search(query: str) -> list:
    try:
        # max_results=5 to stay within token limits
        # search_depth="basic" for speed
        results = client.search(
            query=query,
            max_results=5,
            search_depth="basic"
        )
        search_results=[]
        for result in results["results"]:
            search_results.append({
                "title": result["title"],
                "url": result["url"],
                "content": result["content"]
            })

        return search_results
    except Exception as e:
        return [{
            "title": "Search Error",
            "url": "",
            "content": f"Search failed: {str(e)}"
        }] 

# tavily_search(query)