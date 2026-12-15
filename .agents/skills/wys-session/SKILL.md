---
name: wys-session
description: Use when starting, resuming or ending a work session in any wwwaiyan repo (wwwaiyan-portfolio-v4, wwwaiyan-landing, wwwaiyan-design, wwwaiyan-portfolio-v3), when the user says "continue", "where did we leave off", "new laptop", "switching agent", or before stopping work.
---

# WYS work session: start and handoff

Work on these sites moves between laptops and between agents (Claude Code, Codex, Cursor and others). Nothing outside the repo carries over. The repo's `AGENTS.md` **Status** section is the handoff.

## The repos (clone as siblings in one folder)

| Repo | Role | State (see its AGENTS.md) |
| :--- | :--- | :--- |
| `wwwaiyan-design` | Shared design system `@wwwaiyan/design` | Used by v4 and landing |
| `wwwaiyan-portfolio-v4` | Portfolio v4, one-page scroll site | Going live on `waiyansoe.com` |
| `wwwaiyan-landing` | Personal landing page | Built, publish later |
| `wwwaiyan-portfolio-v3` | Previous portfolio | Kept as is on waiyansoe.vercel.app; do not change it |

```bash
mkdir -p ~/code/wwwaiyan && cd ~/code/wwwaiyan
for r in wwwaiyan-design wwwaiyan-portfolio-v4 wwwaiyan-landing; do
  git clone git@github.com:wwwaiyan/$r.git
  git -C $r config user.name wwwaiyan
  git -C $r config user.email hello.waiyansoe@gmail.com
  git -C $r config core.hooksPath .githooks     # turns on the commit-msg check
done
(cd wwwaiyan-portfolio-v4 && bun install) && (cd wwwaiyan-landing && bun install)
```

The sites depend on `file:../wwwaiyan-design` (or a `github:` tag), so `wwwaiyan-design` must sit next to them.

## Start of session (do these before any change)

1. Read `AGENTS.md`, especially **Status** (done, in progress, next, decisions waiting on the user).
2. Run `git status` and `git log --oneline -5`, and check `git config core.hooksPath` prints `.githooks` (if not, run the clone-loop config lines). Uncommitted work you did not make belongs to the user: never revert or overwrite it.
3. Check that the sibling `../wwwaiyan-design` exists and is on the version `package.json` expects.
4. Run the repo's checks once (commands in `AGENTS.md`), so you know the baseline before you change anything.
5. Tell the user in two or three lines where things stand and what you plan to do.

## End of session (before you stop)

1. Run the checks again (`wys-verify-site` for sites).
2. Update **Status** in `AGENTS.md`:
   - **Done:** what changed, with commit hashes
   - **In progress:** anything half done, with the file and what is left
   - **Next:** the next 1 to 3 steps
   - **Waiting on the user:** decisions or approvals
   Use absolute dates (2026-12-15), not "today".
3. If the design changed, also update Status in `wwwaiyan-design`.
4. Commit only when the user asked for commits. Otherwise leave the changes and say so.

## Git rules (enforced by `.githooks/commit-msg`)

| Rule | Value |
| :--- | :--- |
| Author and committer | `wwwaiyan <hello.waiyansoe@gmail.com>`, set per repo with `git config` (the laptop's global identity may be a work email) |
| Message subject | Starts with `feat: ` or `fix: `. No other types (`chore:`, `docs:` and the like); pick whichever of feat or fix fits best |
| Trailers | No `Co-Authored-By` lines and no AI attribution, even if your tool adds them by default |

When the hook rejects a commit, fix the cause it prints. Never use `--no-verify`. Check before your first commit with: `git config user.email`.

## Keeping the skills in sync

The `wys-*` skills are identical in all three repos. The master copy is `wwwaiyan-design/.agents/skills/`. If you edit a skill, edit it there, then copy it to the sites:

```bash
for r in wwwaiyan-portfolio-v4 wwwaiyan-landing; do rsync -a --delete ../wwwaiyan-design/.agents/skills/ ../$r/.agents/skills/; done
```

## Rules that apply in every repo

- **Get the user's OK before:** creating repos, pushing, deploying (Vercel), buying domains, or anything public.
- **No secrets in the repo.** Never disable TLS or auth.
- **No em dashes in user-facing copy.** Use commas, colons or parentheses.
- **Content facts come only from the portfolio's `constants.ts`.** Never invent metrics, employers or claims.
- **Design values live only in `wwwaiyan-design`** (skill `wys-design-system`).
- **Accessibility:** WCAG AA contrast, respect `prefers-reduced-motion`, and no horizontal overflow at 390px.
- **Lighthouse:** run it locally. Never upload reports to public storage.
