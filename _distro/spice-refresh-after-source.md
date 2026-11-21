# Distribution Template: Time SPICE refreshes after the source

**Source**: 2026-12-09-spice-refresh-after-source.md (bundled with 2026-12-11-billing-refresh-frequency-cost.md)
**Words**: ~300 | **Code blocks**: 0 | **Tone**: measured check
**Original research**: No
**Priority**: low
**Status**: Ready for review

One distribution for both QuickSight refresh posts. The billing refresh post has no separate distribution.

## Hacker News

HN: skip. QuickSight scheduling is too narrow for HN.

## Reddit

### r/aws

**Text post:**

Title: QuickSight: 23 of 31 SPICE datasets refreshed before their data landed

I checked when each scheduled SPICE dataset refreshed against when its source data arrived. 23 of 31 refreshed too early. GCP data loaded at 13:00 UTC, and every dataset reading it refreshed between 08:03 and 12:45, so every multicloud dashboard showed GCP one day old.

Dataset names did not help. Several "multicloud" datasets read GCP through two or three layers of Athena views. Following each Glue VIRTUAL_VIEW down to a table with an S3 location gave the real sources. Landing times came from Glue job runs and from list_object_versions on the versioned destination bucket.

Now there is one refresh time per source, after it finishes, all in UTC. Some schedules had been in America/New_York and would have shifted at every DST change. CUR is the awkward one: the morning delivery landed between 04:47 and 10:53 UTC over eight days.

On cost: SPICE refreshes have no per-refresh charge on Enterprise. The Athena scan behind each refresh is the bill. One day of our refreshes scanned 620 GB, about $93 a month, and an event-driven refresh on every CUR delivery would have added about $190 a month for numbers that keep moving for days anyway.

## LinkedIn

**Post:**

Job state said SUCCEEDED, the SPICE refresh said COMPLETED, and the dashboards showed GCP cost a full day old, every day. 23 of 31 scheduled datasets refreshed before the data they read had arrived.

The fix was one refresh time per source, set after the source lands, all in UTC. Finding the real source took following each dataset through two or three layers of Athena views.

Refreshing more often was not the answer either. Each refresh costs an Athena scan, and billing numbers keep moving for days while late usage and amortization settle. One refresh a day, timed after the source, is enough.

#AWS #QuickSight #FinOps

**First comment**: "[link]"

## Contextual Notes

- Bundle of the SPICE timing post and the refresh cost post. Link the SPICE post; the cost post can go in a reply if someone asks about refreshing more often.
