# Distribution Template: Fixing Broken ACPI DSDT Tables on Linux

**Source**: 2025-06-04-fixing-broken-ACPI-DSDT-updated.md
**Words**: ~1300 | **Code blocks**: 13 | **Tone**: educational, practical
**Original research**: Yes (DSDT fixed by hand on an HP Omnibook XE3 GF in 2005, procedure brought up to date)
**Priority**: low
**Status**: Published 2026-04-14, updated 2026-12-03 (note and paragraph on enaix's Steam Deck case)

## Core Message

When Linux mismanages power, fans, battery or suspend, the cause can be the DSDT shipped in the firmware. The procedure is to dump the table from sysfs or with `acpidump`, decompile it with `iasl`, fix the errors the compiler reports, recompile, and load the corrected AML from an early cpio archive prepended to the initramfs. The 2005 fixes on the HP were mundane: a `_WAK` without a return value, an `OperationRegion` one byte too short, an `AnyAcc` field on a region that needs `ByteAcc`, unreachable code after an early `Return`.

The December 2026 update adds enaix's Steam Deck, a case with no compiler error at all. The smart battery sits behind the embedded controller and the DSDT has no `ACPI0001`/`ACPI0005` device with `_EC`, so the `sbshc` driver has nothing to bind to.

## Hacker News

Skip. The post has not changed enough for a new submission.

## Reddit

### r/linux

Skip as a standalone post. If enaix's post comes up again in a thread, a reply that adds the DSDT side is fine (text only, no link unless someone asks):

The Steam Deck case is harder to track down, because `iasl` has nothing to complain about. The table compiles clean and never declares the `ACPI0001`/`ACPI0005` device with an `_EC` method that `sbshc` looks for. In the cases I fixed by hand on an HP laptop in 2005, the compiler pointed at a `_WAK` with no return value, an `OperationRegion` one byte too short, an `AnyAcc` field on a region that needed `ByteAcc`. Fix, recompile, prepend the AML to the initramfs as an early cpio archive, reboot. With Secure Boot on, the override does not load and nothing tells you.

### r/linuxhardware

**Text post** (only if the sub has a recent suspend/fan/battery thread to answer):

**Title: Checking whether a laptop's suspend, fan or battery problem is in the DSDT**

If suspend fails after every driver update, fans stay at full speed, or the battery state is wrong, check whether the firmware's ACPI tables are the cause before blaming the driver.

```
journalctl -b | grep -i acpi
sudo cp /sys/firmware/acpi/tables/DSDT dsdt.dat
iasl -d dsdt.dat
iasl -tc dsdt.dsl
```

The last command recompiles the decompiled source and lists what the compiler rejects. Errors I fixed on an HP laptop:

- `Warning 2026 - Reserved method must return a value (_WAK)`: add a `Return(Package(0x02){0x00, 0x00})`
- `Error 1051 - Access width of Field Unit extends beyond region limit`: the `OperationRegion` was one byte too short
- `Error 1048 - Host Operation Region requires ByteAcc access`: change `AnyAcc` to `ByteAcc`

The corrected AML goes into `kernel/firmware/acpi/dsdt.aml` inside a cpio archive that must be prepended to the initramfs; how to do that differs per distribution. The kernel needs `CONFIG_ACPI_TABLE_UPGRADE`, and Secure Boot stops the override from loading without any error.

Only change register addresses in an `OperationRegion` with the chipset datasheet open. They map to real hardware.

## LinkedIn

Skip.

## Contextual Notes

- Niche but long-lived content; search traffic matters more than social for this one.
- Backlink: enaix, "How I discovered that Bill Gates monopolized ACPI in order to break Linux" (https://enaix.github.io/2025/06/03/acpi-conspiracy.html), links this guide in its "Upd 1". Linked back from the post on 2026-12-03.
- The Gates memo tangent was removed from the post in the April 2026 rewrite. Do not bring it back in social copy; enaix's post covers that argument.
