# Distribution Template: The Cost Optimization Hub data export skips days

**Source**: 2026-12-30-coh-data-export-skips-days.md
**Words**: ~430 | **Code blocks**: 0 | **Tone**: practitioner gotcha
**Original research**: No
**Priority**: low
**Status**: Ready for review

## Hacker News

HN: skip. Niche.

## Reddit

### r/aws

**Text post:**

Title: Cost Optimization Hub data export: some days never get a file

If you build a daily history from a Data Exports export of Cost Optimization Hub recommendations, expect missing dates. The export's RefreshCadence is SYNCHRONOUS (the only option), which the API model describes as refreshing "each time the source data updates, up to three times daily". The date=YYYY-MM-DD partition follows the execution, so a UTC day with no execution has no folder.

On one of our sources, executions ran around midnight UTC, sometimes before and sometimes after, and twice in ten days about 48 hours apart. The export stayed HEALTHY and every execution was DELIVERY_SUCCESS.

What worked for us: fill day D for a source with its D-1 file only when that source already has a file for D+1. Filling every missing day from the previous one freezes days with stale data whenever a source is just late.

### r/FinOps

**Text post:**

Title: Recommendation history from AWS exports: tell "skipped" from "late"

A daily history of AWS Cost Optimization Hub recommendations, built from Data Exports, kept losing days. The export refreshes when AWS refreshes the data, not once per calendar day, so some dates never get a file, with no error anywhere.

Three options: accept the holes, copy the previous day whenever a day is missing (freezes days with stale data when a source is only late), or copy the previous day only once the next day's file proves the day was skipped. We use the third and mark every filled day so the history shows which ones are copies. It works because recommendations are a snapshot of current state; for cost or usage data, copying a day would be wrong.

## LinkedIn

Skip. Too narrow for LinkedIn.

## Contextual Notes

- Same audience as the FOCUS reservations post (2026-12-21) and the FinOps hub post. Space them out.
