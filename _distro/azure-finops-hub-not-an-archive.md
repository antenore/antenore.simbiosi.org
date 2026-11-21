# Distribution Template: The Azure FinOps hub is not an archive

**Source**: 2026-12-07-azure-finops-hub-not-an-archive.md
**Words**: ~330 | **Code blocks**: 0 | **Tone**: practitioner gotchas
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. Niche FinOps tooling, not enough general interest for a link post.

## Reddit

### r/AZURE

**Text post:**

Title: FinOps hub: msexports is almost empty, read the ingestion container

If you pull cost data out of a FinOps toolkit hub, the msexports container looks like the obvious source because Cost Management writes the exports there. It is almost empty. The hub ingests the raw CSVs and deletes them, and only manifest.json stays.

The ingestion container holds per-month parquet, already deduplicated, and the per-month manifest is the record of what was loaded.

By default the hub keeps 13 months. We emptied our copy during a move from one tenant to another and reloaded from the hub. The year before was already pruned at the source, our bucket had no versioning, and that year is gone. Keep your own copy and never wipe it.

Two more things to check: the service principal secret expires on a fixed date and the import then stops without an error, and hub upgrades rename FOCUS columns (x_SkuMeterName became SkuMeter) and change decimal to real. Back up and test an import before upgrading.

### r/FinOps

**Text post:**

Title: Treat the FinOps hub as a pipeline and keep the archive yourself

Our Azure cost data goes from a FinOps hub into S3 through a Glue Python-shell job, and Athena reads it. Every problem we had finished with a green job state.

- The hub keeps 13 months by default. After a tenant move we reloaded from the hub and lost the year it had already pruned.
- The import job rewrites only months present at the source. For a source swap, move the old months aside first.
- An expired service principal secret stops the import silently. A freshness check on max(billing_period) catches it.
- After the cutover, two dependent SPICE datasets had no refresh schedule and showed old-tenant data for eight weeks. Every source change now ends with a check that each dependent dataset has a schedule.

A freshness check on the data catches all of these.

## LinkedIn

**Post:**

The Azure FinOps hub keeps 13 months of cost data by default and deletes the raw export CSVs after ingesting them. If your copy downstream is the only long-term history, it is your archive.

We learned that the hard way. During a tenant move we emptied our copy and reloaded from the hub, and the year the hub had already pruned was gone.

Other failures from the same pipeline also finished green: an expired service principal secret, dashboards without a refresh schedule after the cutover, and FOCUS columns renamed by a hub upgrade. A freshness check on the data is the alarm that works.

#FinOps #Azure #FOCUS #CloudCost

**First comment**: "[link]"

## Contextual Notes

- Bundles the "SPICE datasets with no schedule" detail, so the separate SPICE post does not need its own Azure angle.
- Do not post the same day as the Glue post; both are "green job, no data" stories.
