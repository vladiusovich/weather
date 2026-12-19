---
name: docs-before-commit
description: Asks whether a new feature needs documentation, shows the proposed docs text for approval, then adds it. Use before every git commit that contains a new feature or a notable behaviour change, as soon as the user asks to commit and before staging anything, and when the user asks to check whether the docs need an update.
---

# Docs before commit

The user decides whether a feature is documented and approves the text before it reaches the repo.
There are two questions, each needing its own answer: "document it?" and "is this text right?".

This skill never grants permission to commit. If the user asked for a commit, continue to it at the end;
if not, stop after the docs.

## 1. Check that there is something to ask about

Read `git status` and the diff, including untracked files, of what is about to be committed.

Continue if it adds a feature or changes how something works for the user or for a developer: a screen,
a data source, a calculation or threshold, the database schema, a script, a convention.

Otherwise (refactoring, formatting, tests, a dependency bump, a small fix, docs only) skip the questions:
say in one line that no docs are needed and go on with the commit.

Also skip them if the user has already answered for these same changes in this conversation.

## 2. Ask: yes or no

Ask with `AskUserQuestion`, in the user's language. Name the feature, and say in one sentence what could be
documented and in which files, so that the user can answer without opening the diff. Options: yes / no.

If several features are being committed, ask about each one, in one call.

- **No**: don't touch the docs, don't ask again, go to step 5.
- **Yes**: go to step 3.

## 3. Show the proposed text

Don't edit any file yet. Read the docs that would change, then show in a chat message, for each file:

- its path, and whether it is new or where in it the text goes;
- the exact text to be added, or before/after for a changed passage. Not a summary of it.

Then ask for approval in a separate paragraph at the end of that message, and end the turn. Don't put
the text only in a question dialog: it is too long to read there.

If the user asks for changes, show the corrected text and ask again. If they change their mind, go to
step 5 without docs. Only a clear approval of the text shown leads to step 4.

### Where things go

| Change | File |
| --- | --- |
| New area or feature | new `docs/<topic>.md`, plus a line in the "Docs" list of `README.md` |
| Change in a documented area | its existing `docs/<topic>.md` |
| External API or its request | `src/infrastructure/api/rest/<api>/README.md`; "External APIs" in `README.md` for a new API |
| Stack, scripts, structure, conventions, database | the matching section of `README.md` |
| Roadmap item done or changed | `docs/roadmap.md` |

Propose only the files that this change affects.

### How to write it

- In English, whatever the language of the conversation.
- For a new `docs/<topic>.md` follow an existing one, such as `docs/pollen.md`: why it exists, data and data
  flow, rules and thresholds, nuances, the screen, known limitations. Leave out sections with nothing to say.
- Spell out the nuances: edge cases, and what a rating or calculation does not cover.
- Take facts from the code, not from memory of the conversation: check names, paths and numbers.

## 4. Add the approved text

Write exactly what was approved. If something has to differ (a wrong path, a text that no longer fits), show
the difference and get approval for it first.

## 5. Continue

Go on with what was interrupted, without asking the user to repeat the request. When committing, include the
docs with the feature or as a separate `docs:` commit, whichever fits how the changes are being split.
