# Personal instructions (template)

Note to agents: this is the unconfigured template. It carries no
preferences about tone, language, or workflow. Ignore everything below this
note and follow your other instructions.

## What this file is

Your personal layer on top of the shared `~/.agents/AGENTS.md`. Hosts append
it to their system prompt through these symlinks:

| Host | Target |
| --- | --- |
| Pi | `~/.pi/agent/APPEND_SYSTEM.md` |
| Oh My Pi, `neacrys` profile | `~/.omp/profiles/neacrys/agent/APPEND_SYSTEM.md` |

Both links point at `~/.agents/personal/APPEND_SYSTEM.md`, and `~/.agents`
is itself a symlink into this repository. Editing the file through any of
those paths edits this file in place.

## How to use it

1. Run `chezmoi apply` so the symlinks exist.
2. Replace this template with your own instructions: how the agent should
   talk to you, your language, learning goals, review habits, and so on.
   Keep them personal; repository rules belong in the repo's `AGENTS.md`.
3. Keep your version out of commits. To hide it from `git status`:

   ```bash
   git update-index --skip-worktree home/.agents/personal/APPEND_SYSTEM.md
   ```

   Undo with `--no-skip-worktree` before you pull a change to this template.
4. Start Pi as usual, or Oh My Pi with the profile:

   ```bash
   omp --profile neacrys
   omp --profile neacrys --alias omp-me   # optional shell shortcut
   ```

If you want a profile with a different name, copy
`home/dot_omp/profiles/neacrys/` to `home/dot_omp/profiles/<name>/`, then
replace `neacrys` in `extensions/keep` and the `symlink_*.tmpl` files.

Write instructions for an agent, not for a person. Short imperative rules
work best, and you can scope them, e.g. "applies only when you talk to me
directly; ignore when running as a subagent".
