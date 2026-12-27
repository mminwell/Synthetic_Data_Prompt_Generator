# CMDB data

Make fictional configuration items: servers, VMs, databases, apps, network gear, and business services, with owners, lifecycle dates, and dependencies.

## Generate a file

1. Set **Number of configuration items**. The default is 400.
2. Choose where the infrastructure lives and, if you want, a hostname pattern such as `den-prd-web-01`.
3. Set the mix of CI classes, environments, hosting, and cloud providers.
4. Tick the columns you need.
5. Click **Generate data**, check the preview, and download.

## How the data lines up

- Owners are HR employees from your current HR settings and seed. Generate HR first.
- On-premises gear uses the same office and data-center site IDs as Facilities (`LOC-<country>-DC1`).
- Relationships always point down the stack (business service → application → database / load balancer / PaaS → VM → physical server → storage / network), so there are no loops.
- Each item has up to four IP addresses (`ip_address_nic_1`–`ip_address_nic_4`). All are private and all are different.

A good order is HR, then Facilities, then CMDB.

## Related tables

Tick **Generate as related tables** for a configuration items table plus a separate relationships table.

## Tips

- If HR or Facilities settings change, generate CMDB again.
- Same settings plus the same seed give the same file.

## Use a prompt instead

Click **Generate prompt** and paste it into any AI chat tool. For long tables, ask for a script.

Open the [User Guide](docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf) for the full walkthrough.
