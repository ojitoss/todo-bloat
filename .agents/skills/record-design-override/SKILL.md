---
name: record-design-override
description: >-
  Record human-vs-AI architecture overrides and design-driven refactors as case studies in README.md under "Case studies: changing the AI's proposal". Use whenever the user rejects or reshapes a proposed architecture, API, state model, data flow, or code pattern before implementation, or asks for a design refactor replacing agent-written structure (wrappers, switches, strategy gates, prop drilling, parallel resolvers, etc.) with a better design — even if the user never mentions README, case studies, or this skill. Trigger once an override direction is agreed to capture it, and again after implementation is verified to write the README entry. Do not trigger for mechanical refactors (pure renames, formatting, string/label capitalization, dependency bumps) or ordinary new feature work that did not override a proposed design.
---

# Record Design Overrides

This repository's `README.md` is a public portfolio of the user's architectural judgment over AI defaults. Its case studies explain what an agent proposed, why the user rejected it, and what replaced it. Accuracy matters more than volume: a wrong motive or invented "AI proposal" undermines the whole section.

## Scope

Log a case when one of these happens:

- **Pre-implementation design override:** during discussion, planning, or OpenSpec proposal/design review, the agent proposes a structure and the user changes or rejects that approach for design reasons (e.g., preferring lookup tables over switches, removing wrapper layers, changing state ownership, simplifying data flow). Record only once a direction is agreed, not while the two sides are still debating.
- **Design-driven refactor:** the user asks to refactor existing agent-written code for structural or design reasons (imperative branching to data tables, callback bags to selectors, duplicated validation to a single source of truth).

Skip and do not write scratch notes for:

- Mechanical changes: pure renames, formatting, label capitalization, wording tweaks, extracting a constant, dependency updates.
- Ordinary feature additions or bug fixes that follow the existing architecture without overriding a proposed design.

## Two-phase workflow

Discussion and implementation often span many turns and context compaction can erase early conversation details. Use two phases so nothing is lost or written prematurely.

### Phase 1: Capture when the override is agreed

When an override is agreed (or a design refactor request starts) and work is not in plan mode:

1. Check whether `.design-override-notes.md` (repo root, gitignored) already exists. Append a dated bullet block; never overwrite entries for other pending work.
2. Capture three facts concisely:
   - **Original AI proposal:** specific types, functions, data structures, patterns, or file paths the agent proposed (or wrote). Quote or summarize faithfully. If an OpenSpec `proposal.md` or `design.md` contains the proposal, record its path and section.
   - **User's stated reason:** why the user wants it changed, in their own words or close paraphrase. Distinguish the user's stated reasoning from your own inferences; note any reason you inferred as needing confirmation.
   - **Agreed direction:** the target design both sides settled on.
3. Do not edit `README.md` yet. Mid-discussion edits or plan-mode edits risk documenting designs that never ship.

If a session continues later without scratch notes (for example, after compaction), reconstruct the proposal and reasoning from `git diff`, `git log`, and OpenSpec artifacts before assuming anything.

### Phase 2: Write the README entry after verification

Run this phase once the new design is implemented and verified (its `npm run lint`, `npm run test`, and `npm run build` have passed for implementation code, and any manual review required by `AGENTS.md` is respected). Write it before committing the code, or after committing if the user prefers; never commit it yourself unless the user explicitly confirms a commit.

1. Read `README.md`, specifically `## Case studies: changing the AI's proposal` through `## Features`, plus `.design-override-notes.md` if it exists.
2. **Avoid near-duplicates.** Compare against existing `###` cases. If the work extends an existing case's design story, update that entry's bullets (and add any now-available commit hashes to older cases only if touching that entry anyway) rather than adding a repetitive heading. Otherwise append a new `###` block at the bottom of the case studies section, immediately before `## Features`.
3. Use this exact structure:

```markdown
### <Short title naming the design shift, e.g. "Storage sync: from store-owned writes to a bridged hook">

- **AI proposal:** <What the agent proposed or originally wrote — concrete types, functions, structures, or a relative markdown link to an OpenSpec design/plan doc.>
- **Why I changed it:** <User's actual reasons in first person ("I ..." is optional inside bullets if natural, match existing style), explaining the structural problem or goal, not generic virtues.>
- **Result:** <What replaced it, naming real identifiers in backticks; include short commit hashes in backticks only if those commits already exist in git.>
```

4. Clean up: remove the consumed entry from `.design-override-notes.md` and delete the file if nothing else remains pending.
5. Tell the user the case was added (or updated) and show where. Leave `README.md` uncommitted unless they ask for a commit.

## Evidence and voice rules

- **First person, matching tone:** match the existing README entries: concrete, direct, first-person perspective of the repository owner, backticked identifiers, no emojis, no hype.
- **Never invent an AI proposal:** for pre-implementation overrides, use what the agent actually proposed in this conversation or in prior OpenSpec design docs (`git log -p` on `openspec/` can show pre-override revisions). For refactors of existing code, verify prior code with `git show`/`git log` and confirm it was agent-generated (or that the user says so). If you cannot verify what the original AI proposal was, ask the user or omit the case rather than guessing.
- **Use the user's reasons:** prefer the rationale the user actually expressed ("AI writes too many wrappers", "types stay inferable", "single source of truth", "don't probe `CREATE` twice"). If the user never stated a reason, ask briefly or phrase only what is directly observable without attributing new beliefs to them.
- **Commit hashes:** include short hashes (like `` `6b3afe2` ``) only when they already exist (`git rev-parse --short <hash>` or `git log`). Do not put "pending" placeholders in `Result`. Pre-implementation entries written before committing simply omit hashes; they can be backfilled later when touching that section.
- **Links:** relative links to repo files work well as evidence (for example `[design.md](openspec/changes/archive/2026-12-19-undo-redo/design.md)`). Keep link text short.

## Git, OpenSpec, and workflow guardrails

- **Never auto-commit or push.** Follow `AGENTS.md`: before any commit, show the proposed message and ask whether to use message only or message + body.
- **Keep README edits out of OpenSpec task commits** (those are single bundled `feat(<change>/<n>): ...` commits). Leave README changes uncommitted for a separate docs commit unless the user explicitly asks to include them.
- **Code checks belong to implementation.** Run `npm run lint`, `npm run test`, and `npm run build` for code changes per `AGENTS.md`. For standalone `README.md`-only updates/commits, skip npm checks (user preference for Markdown-only edits).
- **Do not modify `## Data-oriented design over wrappers`** or other README sections unless the user explicitly asks. Keep edits scoped to `## Case studies: changing the AI's proposal`.
