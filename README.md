# Synthetic Data Generator

A browser app that makes realistic, entirely fictional test data for people who need sample business units, vendors, applications, HR, facilities, CMDB, or whole-company files without using real records.

![Synthetic Data Generator home screen](docs/images/home.png)

## Features

- Quick datasets for Business Units, Vendors, Applications, HR, Facilities, and CMDB
- Optional shared company profile so separately generated files line up
- In-browser export to CSV, Excel, PostgreSQL SQL, JSON, and Markdown, plus copyable LLM prompts
- Build a Company: start from Larkspur Pay, choose Blank for the guided form, or upload a profile, with consistency checks and `.zip` or Excel export
- 100% client-side, with seeded reproducibility

## Quick start

Clone the repository and open `index.html` in a browser. Or serve it locally:

```
python3 -m http.server 8765
```

Then visit http://localhost:8765.

## Usage

Pick a data type in the sidebar, choose fields and countries, then generate and download. Applications reuse Business Units and Vendors IDs from the same seed, industry, and countries, so the three files join. For a whole fictional company, open **Build a company** and start from the Larkspur Pay example, choose **Blank** in **Start from** to pick the company in the guided form, or upload a profile. See the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for the full walkthrough. Click **?** in the app for page-by-page help.

## Configuration

No environment variables, API keys, or external services are needed.

## Deploy

The app is a static site. Host it on Vercel or any static web server.

## Tech stack

Vanilla HTML, CSS, and JavaScript, with vendored `@faker-js/faker`, `any-ascii`, `js-yaml`, and SheetJS.

## License & Live site

MIT ([LICENSE](LICENSE)). Live site: https://sdpg-alpha.vercel.app
