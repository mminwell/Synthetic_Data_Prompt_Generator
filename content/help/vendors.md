# Vendors

Make a fictional vendor inventory: categories, risk tiers, countries, data access, contracts, owners, and contacts.

## Generate a file

1. Pick an **industry preset**. Categories and data types follow that industry.
2. Enter the **number of vendors** (a whole number from 1 to 500) and how vendors **spread across countries**.
3. Tick the **vendor categories** and **data types** vendors can access. Set the **risk tier mix** so Critical, High, Medium, and Low add up to 100%.
4. Choose countries, unless a shared company profile on Home already sets them.
5. Click **Generate data**. Preview the first 50 rows, then download CSV, Excel, SQL (PostgreSQL), JSON, or Markdown.

IDs follow the company builder, such as `V-AWS` or `V-NORT`. Owning business unit IDs match the Business Units generator with the same seed, industry, and countries, using 40 units, divisions and business units, and mostly at headquarters.

Names are fictional by default. Every domain, including contact emails, uses `.example`. Tick **Use well-known real vendor names** only if you want names such as Amazon Web Services. Nothing recorded about those companies is true.

## Guardrails

If two settings contradict each other, the page flags the problem and does not generate a file. Examples: a count outside 1 to 500, a decimal count, a tier mix that does not add up to 100%, no categories selected, Critical vendors with no data types, or Federal contractor without the United States. A count too small to cover every selected category is a warning; the file still generates. Contract end dates always come after start dates, and every country is one of the selected countries.

## Tips

- Same settings plus the same seed give the same file, including the same owning unit IDs as Business Units with those defaults.
- If a shared company profile is on, company name, countries, and offices come from Home.
- Contacts and business owners are fictional people.

## Use a prompt instead

Click **Generate prompt**, copy it, and paste it into ChatGPT, Claude, Gemini, or another AI chat tool. Choose the output format in step 01 first.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for the full walkthrough.
