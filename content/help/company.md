# Build a company

Use this when you need a whole fictional company: business units, people, facilities, vendors, applications, and assets, with IDs that match across every file.

## Choose the company

1. **Start from** defaults to **Larkspur Pay (example)**. Click **Load example**.
2. Choose **Blank** in **Start from** to open the guided form. Type a fictional company name, then pick industry, size, countries, and what to build. The email domain is filled in from the name and ends in `.example`. Choose **Larkspur Pay (example)** again to go back to the example.
3. Have your own company? Click **Upload profile…** and choose a YAML or JSON file.

**Download profile** or **Download as YAML** saves the current company so you can upload it again.

## Guided form

The company card stays first. Tick the datasets you want: Facilities, Business Units, HR, Vendors, Applications, and CMDB. Unchecked datasets stay hidden and produce no files. Later sections unlock as you complete the ones above.

Guardrails run as you change the form. Errors block **Build company**. Warnings do not. The live summary shows headcount, sites, units, vendors, apps, CIs, and the guardrail list.

**Surprise Me** at the top re-rolls every included section. Each section’s own **Surprise Me** re-rolls only that section. A surprised section shows a **Surprised** badge until you edit it. The same seed gives the same company.

Sliders stay the simple default. **More detail** opens the finer picks from the matching quick dataset, such as categories, mixes, and data types.

The seed sits in the **Generate and check** row, to the right of the buttons. The form saves in this browser as you go. **Start over** clears it.

## Generate and check

1. Leave the seed as is, or change it. The Larkspur default is `20261125`.
2. Click **Generate company** or **Build company**.
3. Read the validation report. Each check shows Pass or Fail.
4. Click **Download .zip** or **Excel workbook**.

Downloads stay off while any check fails.

## Tips

- Same profile plus the same seed gives the same files.
- Emails use `.example` domains. Phone numbers use fictional ranges.
- Quick datasets and Build a company use different ID schemes for HR, Facilities, and CMDB. Business Units, Vendors, and Applications already use builder-style IDs.
- This page remembers your last profile, guided form, and module choices in this browser.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for screenshots and troubleshooting.
