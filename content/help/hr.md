# HR data

Make a file of fictional employees: jobs, a real org chart, offices, pay in local currency, leave, and compliance fields.

## Generate a file

1. Set **Number of employees** (1 to 50,000). The default is 500.
2. Choose countries and a home country. Records are spread across them with a share per country.
3. Set the mix: employment status, employment type, and which departments to include.
4. Tick the columns you need. Use **Essentials**, **Standard**, **Everything**, or **Clear**.
5. Click **Generate data**. Preview the first 50 rows, then download CSV, Excel, SQL (PostgreSQL), JSON, or Markdown.

Example: leave the defaults, click **Generate data**, then **CSV**. You get 500 employees with IDs from `EMP-10001`.

## Tips

- Pay uses illustrative exchange rates, not live rates. Currencies without a rate are paid in USD.
- About 10% of employees are fully remote by default. Change that under Geography.
- If a shared company profile is on, company name, domain, countries, and offices come from Home.
- Same settings plus the same seed give the same file. Write the seed down with the file name.

## Use a prompt instead

Click **Generate prompt**, copy it, and paste it into ChatGPT, Claude, Gemini, or another AI chat tool. Choose the output format in step 01 first. For more than about 100 rows, ask for a script. Chat models stop partway through long tables.

The **Anything else?** box can add your own instruction, for example “Make 5% of employees have a work-authorization expiry within 90 days.”

Rule checkboxes only change the prompt. The built-in generator always follows its own rules.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for screenshots and the full field list.
