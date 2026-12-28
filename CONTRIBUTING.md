# Contributing to Clue

Thanks for helping. Small pull requests are the easiest to review and merge.

## Set up

```bash
git clone https://github.com/<you>/clue.git
cd clue
npm test
node server.mjs
```

There is nothing to install: Clue has no npm dependencies. You need Node.js 22+ and macOS.

`npm test` works in a temporary folder and never touches your real files. To try the app on sample data instead of your own Desktop, point it somewhere else:

```bash
mkdir -p /tmp/clue-demo/my-agent && echo "# Rules" > /tmp/clue-demo/my-agent/AGENTS.md
DEFTER_KOK=/tmp/clue-demo DEFTER_VERI=/tmp/clue-data DEFTER_PORT=8800 node server.mjs
```

| Variable | Meaning | Default |
|---|---|---|
| `DEFTER_KOK` | folder that is scanned for agents | `~/Desktop` |
| `DEFTER_VERI` | history and settings | `~/Library/Application Support/Clue` |
| `DEFTER_CLAUDE_DIR` | Claude Code folder | `~/.claude` |
| `DEFTER_PORT` | port | `8791` |

## Where things are

| File | Job |
|---|---|
| `server.mjs` | files, history, live watching, chat through `claude -p` |
| `cekirdek.mjs` | finds links, works out what each agent sees |
| `oturum.mjs`, `onbellek.mjs` | Code sessions and normal chats from the Claude app |
| `public/app.js` | pages, commands, dialogs |
| `public/canli.js` | live map |
| `public/sohbet.js`, `public/sohbetler.js` | chat panel, chat list |
| `public/stil.css` | all colors and styles, theme variables at the top |
| `mac/` | Swift window, icon, installer |
| `test.mjs` | tests |

Names in the code are Turkish. The ones you will meet most:

| Turkish | English | Turkish | English |
|---|---|---|---|
| `alan` | agent folder | `dosya` | file |
| `sohbet` | chat | `oturum` | session |
| `kok` | root | `yol` | path |
| `bastan` | always loaded | `gizli` | hidden |
| `bagla` | link | `tasi` | move |
| `ara` | search | `ciz` | render |

New code may use English names. Please do not mix a rename into a feature.

## Before you open a pull request

- One topic per pull request.
- `npm test` passes. New server behaviour comes with a test.
- No new npm dependency without an issue first.
- Never write to the Claude app's own files. Clue reads them.
- Interface changes: add a screenshot, and check light and dark. Use sample data, not your own chats.
- AI-assisted code is fine if you understand it and have tried it.

## Reporting a bug

Tell us what you did, what you expected and what happened, plus your macOS, Node and Claude Code versions. Remove private file names and chat titles from screenshots and logs first.

For a security problem, do not open an issue. Use **Security → Report a vulnerability** on GitHub.
