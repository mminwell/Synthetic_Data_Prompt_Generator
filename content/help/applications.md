# Applications

Make a fictional application inventory: categories, hosting, internet exposure, owners, data types, criticality, and recovery targets.

## Generate a file

1. Pick an **industry preset**. Categories and data types follow that industry.
2. Enter the **number of applications** (a whole number from 1 to 500) and the **internet-facing share**.
3. Tick the **application categories** and **data types** applications can handle. Set **in-house versus SaaS** and the **criticality mix** so each pair or set adds up to 100%.
4. Choose countries, unless a shared company profile on Home already sets them.
5. Click **Generate data**. Preview the first 50 rows, then download CSV, Excel, SQL (PostgreSQL), JSON, or Markdown.

IDs follow the company builder, such as `APP-001`. Owning business unit IDs match the Business Units generator with the same seed, industry, and countries, using 40 units, divisions and business units, and mostly at headquarters. SaaS vendor IDs match the Vendors generator with those same settings, using 40 vendors, every industry category, and the default risk mix. In-house apps leave the vendor field blank.

Names are fictional by default. Tick **Use well-known real product names** only if you want names such as Workday or Salesforce on SaaS apps. Nothing recorded about those products is true. Any domain or URL uses `.example`.

## Guardrails

If two settings contradict each other, the page flags the problem and does not generate a file. Examples: a count outside 1 to 500, a decimal count, a mix that does not add up to 100%, no categories selected, SaaS apps with no vendor available to link, Critical apps whose RTO would exceed 24 hours, or Federal contractor without the United States. A count too small to cover every selected category is a warning; the file still generates. RTO and RPO stay consistent with criticality, and RPO is never greater than RTO.

## Tips

- Same settings plus the same seed give the same file, including the same owning unit IDs as Business Units and the same vendor IDs as Vendors with those defaults.
- If a shared company profile is on, company name, countries, and offices come from Home.
- Business owners and technical owners are fictional people.

## Use a prompt instead

Click **Generate prompt**, copy it, and paste it into ChatGPT, Claude, Gemini, or another AI chat tool. Choose the output format in step 01 first.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for the full walkthrough.
