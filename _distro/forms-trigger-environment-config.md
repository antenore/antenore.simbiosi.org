# Distribution Template: A Forms trigger is environment config

**Source**: 2026-11-21-forms-trigger-environment-config.md
**Words**: ~400 | **Code blocks**: 0 | **Tone**: ALM how-to with the traps
**Original research**: No
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. Power Platform niche.

## Reddit

### r/PowerAutomate

**Text post:**

Title: Promoting a Microsoft Forms triggered flow from dev to prod: what worked

A Forms trigger hard-codes the form ID in two places, the trigger and Get response details. That ID is not portable, and it changes when you move a form to a group. With a managed solution and no maker role in prod, you can't fix it by hand after import.

What worked:

1. Two forms, one for dev and one for prod. Forms has no version control and every save is live, so testing on the prod form reaches users immediately.
2. A text environment variable for the form ID, used in both fields through Enter custom value. It only shows up in the picker after you reopen the designer from inside the solution.
3. Empty default value, so a prod import without its own value fails loudly instead of listening to the dev form.
4. The prod value goes in the deployment settings file under EnvironmentVariables (SchemaName, Value), next to the connection references.

Catch: the Forms and Teams connectors accept user sign-in only, no service principal. The connection needs a functional account with an M365 licence that owns the prod form, or is in its owning group.

### r/PowerPlatform

**Text post:**

Title: Treat the Microsoft Forms ID as environment config in ALM

If you build a Forms -> Dataverse -> Teams flow that has to move through dev and prod as a managed solution, put the form ID in a text environment variable from the first build and keep a separate form per environment. Leave the variable's default empty so a missing prod value fails at once. Two late surprises: moving a form to a group changes its ID, and the Forms and Teams connectors have no service principal option, so the prod connection needs a licensed functional account that can see the form.

## LinkedIn

**Post:**

A Microsoft Forms trigger looks static. In an ALM pipeline it is environment config.

The form ID sits in the trigger and in Get response details, and it changes when the form moves to a group. With a managed solution in prod, nobody can fix it by hand.

Two forms, one text environment variable with an empty default, and the prod value in the deployment settings file. The connections need a licensed functional account, because the Forms and Teams connectors don't support a service principal.

#PowerPlatform #PowerAutomate #ALM #MicrosoftForms

**First comment**: "[link]"

## Contextual Notes

- Only non-AWS post in this batch. Good filler between the AWS posts.
- Don't describe what the flow reports on (the post says only "access-report flow").
