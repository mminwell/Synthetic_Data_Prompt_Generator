# Build a company

Use this when you need a whole fictional company: business units, people, facilities, vendors, applications, and assets, with IDs that match across every file.

You describe the company in one profile file. The app generates the files and checks that they agree.

## Choose the company

1. **Larkspur Pay (example)** is built in. Click **Load example**. The summary shows sites, business units, named positions, vendors, and applications.
2. Have your own company? Click **Upload profile…** and choose a YAML or JSON file.
3. **Download profile** saves the current profile so you can edit it and upload it again.

You cannot edit a profile inside the page yet. In YAML, put quotes around any value that has a comma, for example `title: "Director, Security GRC"`.

## Choose what to include

Tick only the parts you need:

- Company hierarchy and people
- Facilities
- Data types, vendors, and services
- Applications
- Assets (CMDB)

If one part needs another, the app adds it for you.

## Generate and check

1. Leave the seed as is, or change it. The Larkspur default is `20261125`.
2. Click **Generate company**.
3. Read the validation report. Each check shows Pass or Fail.
4. Click **Download .zip** or **Excel workbook**.

Downloads stay off while any check fails. Read the Detail column, fix the profile, upload it again, and generate again.

The `.zip` holds one CSV per area, plus `validation-report.md` and a `README.md` that says the data is synthetic. The Excel workbook has one sheet per file. You can preview a file below the report before you download.

## Tips

- Same profile plus the same seed gives byte-identical files. A new seed changes names and IDs but keeps the counts, and every check still passes.
- Emails use `.example` domains. Phone numbers use fictional ranges. Street addresses are invented. Real software and vendor names appear for realism; scores, findings, and contract terms are made up.
- This page remembers your last profile and module choices in this browser. Clear the site’s data in your browser settings to reset it.
- Quick datasets and Build a company use different ID schemes. Pick one approach per set of files.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for screenshots and troubleshooting.
