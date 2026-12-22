# Facilities data

Make fictional sites, buildings, floors, and spaces: desks, offices, and meeting rooms, with leases, capacity, occupancy, and desk assignments.

## Generate a file

1. Set **Number of spaces**. The default is 300.
2. Choose where the sites are, the area unit, and how many buildings each site has.
3. Set the mix of space types and occupancy, and which site types to include.
4. Tick the columns you need.
5. Click **Generate data**, check the preview, and download.

Desks are assigned to employees from your current **HR data** settings and seed. Generate HR first if you want the two files to line up.

## Related tables

Tick **Generate as related tables** to get linked `sites`, `buildings`, `floors`, and `spaces` tables:

- CSV downloads as a `.zip`
- Excel uses one sheet per table
- SQL includes foreign keys

Without that box ticked, you get one flat spaces file with site and building details repeated on every row.

## Tips

- If HR settings or the seed change, generate Facilities again so assignments still match.
- A shared company profile on Home keeps site IDs the same as HR and CMDB.
- Same settings plus the same seed give the same file.

## Use a prompt instead

Click **Generate prompt** and paste it into any AI chat tool. For long tables, ask for a script.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for the full walkthrough.
