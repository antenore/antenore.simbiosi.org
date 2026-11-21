# Distribution Template: A Glue job can succeed and write nothing

**Source**: 2026-12-14-glue-job-succeeded-nothing-written.md
**Words**: ~300 | **Code blocks**: 0 | **Tone**: practitioner gotchas
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. Useful but short; better as a Reddit text post.

## Reddit

### r/dataengineering

**Text post:**

Title: Our Glue job reported SUCCEEDED every day for about three months and wrote nothing

A Glue job copies BigQuery billing export into S3 incrementally. With an empty delta it calls job.commit() and exits 0. The source was a manually refreshed mirror, so empty days were normal, and a broken feed looked the same as a quiet day. The data stopped growing on 23 June 2026 and we noticed in September.

Things we found while fixing it:

- A full reload failed with DISK_NO_SPACE and more workers did not help. coalesce(1) put the whole delta on one task's local disk. repartition() on billing account and export date gave a real shuffle and one file per partition.
- Taking the watermark from Athena caused duplicates. Athena truncates to milliseconds, so max(export_time) came back earlier than the real value. The job now writes its own bookmark.
- A newly added billing account keeps its original export_time, below the watermark, so an incremental load never picks up its history.
- A FAILED run leaves partial parquet in the target without moving the bookmark. Delete those files before rerunning, and keep Glue retries off until the job writes to staging first.

The alert now looks at the newest partition per billing account after every load.

### r/aws

**Text post:**

Title: Alert on data age for Glue jobs, job state misses empty loads

A Glue job that exits 0 on an empty delta reports SUCCEEDED whether the source had nothing new or the source is broken. Ours did that for about three months on a GCP billing feed.

The monitoring now checks the newest partition per billing account at 15:00 UTC, after the daily load.

Related trap from the same job: coalesce(1) before the write puts everything on one task, and the reload failed with DISK_NO_SPACE no matter how many workers we added. repartition() on the partition columns fixed it.

## LinkedIn

**Post:**

A daily Glue job reported SUCCEEDED for about three months while our GCP billing feed had stopped growing. With an empty delta the script commits and exits 0, so a broken source and a quiet day look identical.

The reload then failed on disk space because of a coalesce(1), and the incremental logic had two ways to create duplicates: a watermark read from Athena with millisecond truncation, and partial files left by failed runs.

The monitoring now alerts on the age of the data per billing account. Job state is a proxy.

#AWS #Glue #DataEngineering #FinOps

**First comment**: "[link]"

## Contextual Notes

- The persist() change went upstream to the sample project; mention it only if someone asks which sample.
- Not the same week as the Azure hub post.
