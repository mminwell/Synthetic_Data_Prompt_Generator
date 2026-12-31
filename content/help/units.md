# Business Units

Make a fictional company hierarchy: divisions, business units, and departments, with leaders, cost centers, headcount, and locations.

## Generate a file

1. Pick an **industry preset**. Names follow that industry.
2. Choose **hierarchy depth**: divisions only; divisions and business units; or all three levels.
3. Enter the **number of units** (a whole number from 1 to 200) and how units **spread across locations**.
4. Choose countries, unless a shared company profile on Home already sets them.
5. Click **Generate data**. Preview the first 50 rows, then download CSV, Excel, SQL (PostgreSQL), JSON, or Markdown.

IDs follow the company builder: a company code, then codes such as `FIN`, `FIN-ACC`, and `FIN-ACC-GL`. Vendors generated with the same seed, industry, and countries point at these IDs. Later application files can do the same.

## Guardrails

If two settings contradict each other, the page flags the problem and does not generate a file. Examples: a count outside 1 to 200, a decimal count, more countries than units, a deep hierarchy with too few units, or Federal contractor without the United States. The generator writes exactly the number of units you enter.

## Tips

- Parent headcount is at least the sum of its children.
- Every location belongs to a selected country.
- Leaders are fictional people.
- If a shared company profile is on, company name, countries, and offices come from Home.
- Same settings plus the same seed give the same file.

## Use a prompt instead

Click **Generate prompt**, copy it, and paste it into ChatGPT, Claude, Gemini, or another AI chat tool. Choose the output format in step 01 first.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for the full walkthrough.
