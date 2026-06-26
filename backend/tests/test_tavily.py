from tools.tavily_search import tavily_search

results = tavily_search("Zomato competitors India 2024")
print(f"Results count: {len(results)}")
for r in results:
    print(f"Title: {r['title']}")
    print(f"URL: {r['url']}")
    print(f"Content preview: {r['content'][:100]}")
    print("---")