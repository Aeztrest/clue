<div align="center">

<img src="docs/logo.png" width="240" alt="Clue logo: an amber ball of yarn on midnight blue">

# Clue

**See what your Claude agents know. Then change it.**

Every Markdown file your agents read, on one live map.

[![Tests](https://github.com/justbiar/clue/actions/workflows/test.yml/badge.svg)](https://github.com/justbiar/clue/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-f0a030.svg)](LICENSE)
![macOS 13+](https://img.shields.io/badge/macOS-13%2B-23273a.svg)
![Zero dependencies](https://img.shields.io/badge/npm_dependencies-0-23273a.svg)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-4caf7d.svg)](CONTRIBUTING.md)

[Türkçe](README.tr.md) · [Install](#install) · [Contribute](#contribute) · [Issues](https://github.com/justbiar/clue/issues)

<img src="docs/map.webp" width="100%" alt="Live map: agents, the files they read, and glowing threads while they work">

</div>

## Why

You write `CLAUDE.md`, `AGENTS.md`, rules and notes. After a few weeks there are dozens of them, and three questions get hard to answer:

- Which files does Claude load at the start of a session?
- Which ones does it open only when it needs them?
- Which ones has it never heard of?

Clue answers all three at a glance and lets you fix the answer by dragging a file. The name comes from *clew*, the ball of thread that led Theseus out of the labyrinth.

## What it does

### Shows what each agent sees

Every folder on your Desktop that contains Markdown is an agent. Drag a file between **always loaded**, **read when needed** and **hidden**. Clue writes the matching Claude Code settings for you.

<img src="docs/agent.webp" width="100%" alt="Three columns: always loaded, read when needed, hidden">

### Lights up while Claude works

The map follows your open Claude Code sessions. When an agent reads or edits a file, the thread between them glows. Pull a thread from a file to an agent to connect them, or cut it.

### Edits files where they live

Nothing is copied or imported. Links between files are clickable, moving a file updates every reference to it, and older versions stay in the history.

<img src="docs/editor.webp" width="100%" alt="Editing a CLAUDE.md file with its incoming and outgoing links">

### Keeps your chats in order

Your Claude chats and Code sessions, side by side. Pin, search, archive, move a session to another project folder, or continue a copy of it inside Clue.

<img src="docs/chats.webp" width="100%" alt="Chat list with the move to folder menu open">

### And also

- Share one rule between several agents, always in sync
- Set the order in which rules should be considered
- Ask Claude about your rules in a read-only chat, or let it edit them
- Give agents, folders and files their own icons
- Light and dark theme
- English and Turkish. Clue follows your system language, or the one you choose on the Overview page

## Install

You need macOS 13 or later, [Node.js 22+](https://nodejs.org) and [Claude Code](https://code.claude.com/docs). The app itself also needs the Xcode command line tools (`xcode-select --install`).

```bash
git clone https://github.com/justbiar/clue.git
cd clue
./mac/kur.sh
```

This builds `Clue.app` into `~/Applications` and puts a shortcut on your Desktop. The app runs from the cloned folder, so keep it. If you move it, run the script again.

Prefer the browser? No build needed:

```bash
node server.mjs
```

Then open <http://localhost:8791>.

## Privacy

- The server listens on `127.0.0.1` only. There is no account and no telemetry.
- Your files stay in place. History and settings live in `~/Library/Application Support/Clue`.
- The chat panel runs your own `claude` command, so those messages go to Anthropic like any Claude Code session.
- Chat lists come from files the Claude desktop app keeps on your Mac. Clue only reads them. Archiving "in Claude too" adds a small marker next to the transcript.
- Those formats are undocumented, so a Claude update can break the chat lists until Clue catches up.

## How it works

| You choose | Clue writes |
|---|---|
| Always loaded | an `@path` line in the folder's `.claude/rules/defter.md` |
| Read when needed | removes that line, or adds an auto-loaded file to `claudeMdExcludes` |
| Hidden | a `Read` deny rule and `claudeMdExcludes` in `.claude/settings.local.json` |
| A rule from another folder | a synced copy in `.claude/rules/defter-ortak/` |

Plain Node.js on the server, plain ES modules in the browser, a thin Swift window around them. No build step for the web part. The code map is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Contribute

Clue is young and there is plenty to build: [more languages](CONTRIBUTING.md#add-a-language), other agents such as Codex and Gemini, local models with Ollama, subagent management.

1. Pick an [open issue](https://github.com/justbiar/clue/issues). The ones labelled [`good first issue`](https://github.com/justbiar/clue/labels/good%20first%20issue) are small and self-contained.
2. Leave a comment so nobody else starts the same work.
3. Read [CONTRIBUTING.md](CONTRIBUTING.md) and open a pull request.

Bug reports and ideas count too. You do not need to know Turkish.

## License

[MIT](LICENSE). Bundles [marked](https://github.com/markedjs/marked), under [its own license](public/vendor/marked-LICENSE).

Clue is an independent project. It is not affiliated with or endorsed by Anthropic. Claude is a trademark of Anthropic.
