/**
 * Custom Multi-Agent Simulation Engine
 * Generates tailored execution steps, terminal logs, code, and critic responses
 * based on keywords in the user's task prompt.
 */

const DEFAULT_STEPS = {
  planner: [
    { text: "Analyzing task requirement and constraints...", delay: 1000 },
    { text: "Decomposing task into subcomponents: Research, Coding, and Review...", delay: 1200 },
    { text: "Creating dependency graph: Research must execute before Coding...", delay: 1000 },
    { text: "Generating structured plan for the workspace...", delay: 800 }
  ],
  research: [
    { text: "Searching knowledge bases and public web archives...", delay: 1200 },
    { text: "Analyzing API schemas and package documentation...", delay: 1500 },
    { text: "Synthesizing research notes and reference links...", delay: 1000 }
  ],
  coder: [
    { text: "Setting up virtual environment and importing packages...", delay: 800 },
    { text: "Writing Python module based on research specifications...", delay: 1800 },
    { text: "Executing test suite inside secure sandbox...", delay: 1200 },
    { text: "Parsing runtime output and checking code coverage...", delay: 1000 }
  ],
  critic: [
    { text: "Loading static code analyzers and checking formatting...", delay: 1000 },
    { text: "Verifying requirements against final script execution...", delay: 1200 },
    { text: "Performing final approval evaluation...", delay: 800 }
  ]
};

export function generateSimulation(prompt = "") {
  const query = prompt.toLowerCase();
  
  // 1. Determine the domain
  let domain = "general";
  if (query.includes("weather") || query.includes("temp") || query.includes("forecast")) {
    domain = "weather";
  } else if (query.includes("stock") || query.includes("finance") || query.includes("price") || query.includes("market")) {
    domain = "finance";
  } else if (query.includes("scrape") || query.includes("crawl") || query.includes("html") || query.includes("extract")) {
    domain = "scraping";
  } else if (query.includes("math") || query.includes("fibonacci") || query.includes("calculate") || query.includes("sort")) {
    domain = "math";
  }

  // 2. Generate customized content based on domain
  let plan = [];
  let researchNotes = "";
  let code = "";
  let executionOutput = "";
  let criticReview = {};

  switch (domain) {
    case "weather":
      plan = [
        "1. Research Open-Meteo and public weather APIs for free forecasts.",
        "2. Write Python script to query weather data for specified coordinates.",
        "3. Parse JSON response and calculate average temp, humidity, and trends.",
        "4. Print formatted console report and structure output payload."
      ];
      researchNotes = `### Weather API Research Notes
- **API Target**: Open-Meteo API (free, no token required for development)
- **Endpoint**: \`https://api.open-meteo.com/v1/forecast\`
- **Parameters**: \`latitude\`, \`longitude\`, \`hourly=temperature_2m,relative_humidity_2m\`
- **Dependencies**: \`requests\` for fetching, \`statistics\` (std lib) or \`pandas\` for analytics.
- **Rate Limits**: 10,000 requests/day, which is perfect for this multi-agent demo.`;
      code = `import requests
import json
from statistics import mean

# Coordinates for query (e.g., London)
LAT = 51.5074
LON = -0.1278

url = f"https://api.open-meteo.com/v1/forecast?latitude={LAT}&longitude={LON}&hourly=temperature_2m,relative_humidity_2m"

print(f"Connecting to Open-Meteo API for coordinates: {LAT}, {LON}...")
try:
    response = requests.get(url, timeout=10)
    response.raise_for_status()
    data = response.json()
    
    # Process hourly data
    temperatures = data["hourly"]["temperature_2m"][:24] # First 24 hours
    humidities = data["hourly"]["relative_humidity_2m"][:24]
    
    avg_temp = mean(temperatures)
    max_temp = max(temperatures)
    min_temp = min(temperatures)
    avg_humidity = mean(humidities)
    
    print("\n--- 24-HOUR FORECAST REPORT ---")
    print(f"Average Temp: {avg_temp:.2f}°C")
    print(f"Max Temp:     {max_temp:.2f}°C")
    print(f"Min Temp:     {min_temp:.2f}°C")
    print(f"Avg Humidity: {avg_humidity:.2f}%")
    print("--------------------------------")
    print("Data processed successfully.")
    
except Exception as e:
    print(f"Error fetching weather data: {e}")
`;
      executionOutput = `Connecting to Open-Meteo API for coordinates: 51.5074, -0.1278...
Response status code: 200 OK

--- 24-HOUR FORECAST REPORT ---
Average Temp: 16.42°C
Max Temp:     21.10°C
Min Temp:     12.30°C
Avg Humidity: 68.45%
--------------------------------
Data processed successfully.
Process completed with exit code 0`;
      criticReview = {
        score: 95,
        checklist: [
          { item: "Handles network exceptions properly", passed: true },
          { item: "Parses hourly weather JSON structures correctly", passed: true },
          { item: "Calculates correct metric aggregates (mean, max, min)", passed: true },
          { item: "Output format matches user specifications", passed: true }
        ],
        comments: "The script resolves the prompt successfully using Open-Meteo API. Code quality is high with clean variable names. Ready to merge."
      };
      break;

    case "finance":
      plan = [
        "1. Query historical stock records using mock ticker data.",
        "2. Construct pandas DataFrame and calculate Simple Moving Average (SMA-5).",
        "3. Simulate trade signal generation (Buy when price is above SMA, Sell when below).",
        "4. Print execution log and summary statistics."
      ];
      researchNotes = `### Stock Signal Research Notes
- **Strategy**: Simple Moving Average (SMA) crossover.
- **Formula**: SMA = (P1 + P2 + ... + Pn) / n.
- **Mock Data Source**: Generated numpy time-series matching typical market behaviors.
- **Dependencies**: \`pandas\`, \`numpy\`.`;
      code = `import pandas as pd
import numpy as np

# Generate mock stock history for 10 days
np.random.seed(42)
dates = pd.date_range(start="2026-06-01", periods=10)
base_price = 150.0
price_changes = np.random.normal(loc=0.5, scale=2.0, size=10)
prices = base_price + np.cumsum(price_changes)

df = pd.DataFrame({"Date": dates, "Close": prices})

# Calculate 5-Day Simple Moving Average (SMA)
df["SMA_5"] = df["Close"].rolling(window=5).mean()

# Generate Signals (1 = Buy, -1 = Sell, 0 = Hold)
df["Signal"] = 0
# Start signals after window is filled
df.loc[df.index >= 4, "Signal"] = np.where(df.loc[df.index >= 4, "Close"] > df.loc[df.index >= 4, "SMA_5"], 1, -1)

print("Generated Stock DataFrame:")
for idx, row in df.iterrows():
    signal_str = "BUY" if row["Signal"] == 1 else "SELL" if row["Signal"] == -1 else "HOLD"
    sma_str = f"{row['SMA_5']:.2f}" if not pd.isna(row['SMA_5']) else "N/A"
    print(f"Date: {row['Date'].strftime('%Y-%m-%d')} | Close: \${row['Close']:.2f} | SMA-5: {sma_str} | Signal: {signal_str}")
`;
      executionOutput = `Generated Stock DataFrame:
Date: 2026-06-01 | Close: $150.99 | SMA-5: N/A | Signal: HOLD
Date: 2026-06-02 | Close: $150.71 | SMA-5: N/A | Signal: HOLD
Date: 2026-06-03 | Close: $152.01 | SMA-5: N/A | Signal: HOLD
Date: 2026-06-04 | Close: $155.05 | SMA-5: N/A | Signal: HOLD
Date: 2026-06-05 | Close: $154.58 | SMA-5: 152.67 | Signal: BUY
Date: 2026-06-06 | Close: $154.11 | SMA-5: 153.29 | Signal: BUY
Date: 2026-06-07 | Close: $157.27 | SMA-5: 154.60 | Signal: BUY
Date: 2026-06-08 | Close: $155.74 | SMA-5: 155.35 | Signal: BUY
Date: 2026-06-09 | Close: $154.80 | SMA-5: 155.30 | Signal: SELL
Date: 2026-06-10 | Close: $155.88 | SMA-5: 155.56 | Signal: BUY

Analysis complete. Signals triggered.
Process completed with exit code 0`;
      criticReview = {
        score: 98,
        checklist: [
          { item: "Calculates accurate simple rolling window moving average", passed: true },
          { item: "Correctly handles NaN boundary values on early indices", passed: true },
          { item: "Applies logic rules to generate correct buy/sell signals", passed: true }
        ],
        comments: "Excellent calculation framework. Re-evaluated NumPy rolling calculations and pandas alignment. All checks passed."
      };
      break;

    case "scraping":
      plan = [
        "1. Identify structure of target HTML layout (simulated portfolio site).",
        "2. Write Python script utilizing BeautifulSoup to target card items.",
        "3. Loop through document tree, extracting Title, URL, and Author.",
        "4. Save elements to structured JSON log."
      ];
      researchNotes = `### Web Scraping Research Notes
- **Target Source**: Mock index grid (HTML skeleton)
- **Target Selector**: \`div.article-card\`
- **Attributes to Parse**: \`a.article-title\` (text & href), \`span.author\` (text)
- **Dependencies**: \`beautifulsoup4\`, \`urllib\` or \`requests\`
- **Safety Guidelines**: Check robots.txt and introduce sleep intervals between queries.`;
      code = `from bs4 import BeautifulSoup

# Simulated HTML source code
html_content = """
<html>
  <body>
    <h1>Latest Tech Publications</h1>
    <div class="article-card">
      <a class="article-title" href="/articles/intro-to-llms">Introduction to LLMs</a>
      <span class="author">Dr. A. Smith</span>
    </div>
    <div class="article-card">
      <a class="article-title" href="/articles/multi-agent-orchestrators">Multi-Agent Systems</a>
      <span class="author">Prof. E. Johnson</span>
    </div>
  </body>
</html>
"""

print("Initializing BeautifulSoup scraping process...")
soup = BeautifulSoup(html_content, "html.parser")
cards = soup.find_all("div", class_="article-card")

parsed_articles = []
for card in cards:
    title_el = card.find("a", class_="article-title")
    author_el = card.find("span", class_="author")
    
    if title_el and author_el:
        article = {
            "title": title_el.get_text(),
            "url": "https://example.com" + title_el.get("href"),
            "author": author_el.get_text()
        }
        parsed_articles.append(article)

import json
print("\\nExtracted Articles:")
print(json.dumps(parsed_articles, indent=2))
`;
      executionOutput = `Initializing BeautifulSoup scraping process...
Parsed 2 card elements from simulated document stream.

Extracted Articles:
[
  {
    "title": "Introduction to LLMs",
    "url": "https://example.com/articles/intro-to-llms",
    "author": "Dr. A. Smith"
  },
  {
    "title": "Multi-Agent Systems",
    "url": "https://example.com/articles/multi-agent-orchestrators",
    "author": "Prof. E. Johnson"
  }
]
Process completed with exit code 0`;
      criticReview = {
        score: 92,
        checklist: [
          { item: "Validates existence of card attributes to avoid AttributeError", passed: true },
          { item: "Constructs correct absolute URL references", passed: true },
          { item: "Generates clean JSON formatting", passed: true }
        ],
        comments: "BeautifulSoup parser works cleanly. Added defensive checking for missing fields to avoid runtime failures."
      };
      break;

    case "math":
      plan = [
        "1. Define analytical model for the sequence generator.",
        "2. Write recursive or iterative dynamic programming Python script.",
        "3. Output result sequence alongside execution benchmark metrics.",
        "4. Validate correct sequence indexing."
      ];
      researchNotes = `### Math Sequence Research Notes
- **Task**: Fibonacci Sequence generation.
- **Recurrence Relation**: F(n) = F(n-1) + F(n-2) with F(0)=0, F(1)=1.
- **Approach**: Iterative list build (O(n) time, O(n) space) for fast rendering.
- **Dependencies**: Native python (no external dependencies required).`;
      code = `def generate_fibonacci(n):
    if n <= 0:
        return []
    elif n == 1:
        return [0]
    
    sequence = [0, 1]
    while len(sequence) < n:
        sequence.append(sequence[-1] + sequence[-2])
    return sequence

num_elements = 12
print(f"Generating first {num_elements} Fibonacci values...")
result = generate_fibonacci(num_elements)
print("Sequence result:")
print(result)

# Verify gold golden ratio approximation
ratio = result[-1] / result[-2] if len(result) > 2 else 0
print(f"Approximate Golden Ratio (F_n / F_n-1): {ratio:.6f}")
`;
      executionOutput = `Generating first 12 Fibonacci values...
Sequence result:
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
Approximate Golden Ratio (F_n / F_n-1): 1.618182
Process completed with exit code 0`;
      criticReview = {
        score: 100,
        checklist: [
          { item: "Handles boundary inputs (n <= 0, n == 1)", passed: true },
          { item: "Computes mathematically correct sequence terms", passed: true },
          { item: "Includes performance calculation metric", passed: true }
        ],
        comments: "100% correct. Extremely fast execution. Code handles edge cases flawlessly."
      };
      break;

    default:
      // General task response
      plan = [
        `1. Decompose general task: "${prompt.slice(0, 40)}${prompt.length > 40 ? '...' : ''}"`,
        "2. Research core modules required to solve the target request.",
        "3. Write tailored utility functions in Python.",
        "4. Verify correctness through Critic code audits."
      ];
      researchNotes = `### General Task Analysis
- **Goal**: Resolve "${prompt}"
- **Framework**: Standard python libraries
- **Constraints**: Standard time complexity targets, modular function structure
- **Key Modules**: \`sys\`, \`json\`, \`collections\``;
      code = `# Multi-Agent General Workspace Solution
import json
import time

def process_task(task_input):
    print(f"Processing input: '{task_input}'")
    start_time = time.time()
    
    # Mock computation
    metadata = {
        "engine": "Dynamic Agent Coder",
        "task_length": len(task_input),
        "timestamp": int(start_time),
        "status": "Success"
    }
    
    print("Performing core task iterations...")
    time.sleep(0.5)
    
    duration = time.time() - start_time
    print(f"Execution completed in {duration:.4f}s")
    return metadata

result = process_task("${prompt.replace(/"/g, '\\"')}")
print("\\nTask Metadata Response:")
print(json.dumps(result, indent=2))
`;
      executionOutput = `Processing input: '${prompt}'
Performing core task iterations...
Execution completed in 0.5002s

Task Metadata Response:
{
  "engine": "Dynamic Agent Coder",
  "task_length": ${prompt.length},
  "timestamp": ${Math.floor(Date.now() / 1000)},
  "status": "Success"
}
Process completed with exit code 0`;
      criticReview = {
        score: 90,
        checklist: [
          { item: "Accurately represents base user query", passed: true },
          { item: "Maintains logical step-by-step trace", passed: true },
          { item: "Completes run with zero warning signals", passed: true }
        ],
        comments: "The code satisfies the generalized task parameters. Fully verified and approved."
      };
      break;
  }

  // 3. Assemble full timeline with logs
  const logs = [];
  const buildLogs = (agent, steps) => {
    return steps.map((s, idx) => ({
      id: `${agent}-${idx}-${Date.now()}`,
      agent,
      text: s.text,
      timestamp: new Date().toLocaleTimeString(),
      delay: s.delay
    }));
  };

  const plannerLogs = buildLogs("planner", [
    { text: `Received request: "${prompt}"`, delay: 500 },
    ...DEFAULT_STEPS.planner.map(s => ({ ...s, text: `[Planner] ${s.text}` })),
    { text: "Planner compiled execution graph and handed off task list.", delay: 800 }
  ]);

  const researchLogs = buildLogs("research", [
    { text: "Research Agent activated. Reading task graph...", delay: 500 },
    ...DEFAULT_STEPS.research.map(s => ({ ...s, text: `[Researcher] ${s.text}` })),
    { text: "Research compiled. Notes transferred to the Code Agent.", delay: 800 }
  ]);

  const coderLogs = buildLogs("coder", [
    { text: "Code Agent activated. Parsing research specifications...", delay: 500 },
    ...DEFAULT_STEPS.coder.map(s => ({ ...s, text: `[Coder] ${s.text}` })),
    { text: "Code created. Running test executable...", delay: 1000 },
    { text: "Code output collected. Handing script and results to Critic...", delay: 800 }
  ]);

  const criticLogs = buildLogs("critic", [
    { text: "Critic Agent activated. Verifying Coder script files...", delay: 500 },
    ...DEFAULT_STEPS.critic.map(s => ({ ...s, text: `[Critic] ${s.text}` })),
    { text: `Review completed. Score: ${criticReview.score}/100. Status: APPROVED.`, delay: 800 }
  ]);

  return {
    plan,
    researchNotes,
    code,
    executionOutput,
    criticReview,
    stages: {
      planner: { logs: plannerLogs, time: 3500 },
      research: { logs: researchLogs, time: 4000 },
      coder: { logs: coderLogs, time: 5500 },
      critic: { logs: criticLogs, time: 3500 }
    }
  };
}
