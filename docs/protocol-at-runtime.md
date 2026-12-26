# Protocol values at runtime

Decided 2026-12-10; the reuse below was added with FAL-52.

Minimal mode's socket needs what the game's own client has built in:

- `clientVersion`, sent in `authenticate`
- the mask key
- the incoming and outgoing message-code tables

They can change with any game deploy. **Falconer never has them built in**, and keeps no copy on
disk. A built-in copy would need a Falconer release after every game deploy, and someone watching
the game to ship it in time. A copy in memory is kept only while the site's entry script keeps its
name (the last section).

The same goes for the Map screen's stairs: which appearances change floors (automap colour 210)
is read from the game's appearances file (`/things/<n>/appearances-*.dat`, found through the
client's `"/things/<n>"` constant and its `catalog-content.json`), once per run, never kept.

## How

Read on **every entry** into the game: every minimal-mode connect, reconnect and switch to
minimal (`extractProtocolCached` in `own/OwnConnection`, main process), started at the same time as
the ticket request so neither waits for the other:

1. Fetch `https://huntera.com.br/` and read the `main-*.js` name.
2. Unless that name is the one read before (last section), walk `main-*.js` → `chunk-*.js` until
   the one with `binaryType="arraybuffer"`. Read `clientVersion`, the mask key and both tables by
   shape: the extractor in `src/core/protocol/extractProtocol.ts`.
3. Every request bypasses the HTTP cache (`cache: 'no-store'`). Nothing is saved to disk.
4. Requests go through the slot's partition (`session.fetch`): Chromium's network stack, like
   the page's own.

Tickets are single-use and short-lived, which is why the read runs beside the ticket request.

## When it fails

- **Extraction fails** (network, or the game's code changed shape) → don't connect. The tile says
  "Couldn't read the game's version" with **Try again** and **Open in regular mode**. Regular mode
  still works, because the page brings its own version. The fix for a changed shape is a Falconer
  release with a new extractor, which is rare: the game's code has to change structure, not just
  its numbers.
- **The server rejects the version** → stop and say so, with no retry loop.
- **Codes renumbered** → nothing to do: they're read every time, and handlers are keyed by type
  name.
- **A message's shape changed** → the handler's validation drops it and returns false; it is
  counted by type and logged as `message <type>: not as expected, <count> so far`. A list that
  came with entries and not one readable counts too; one odd entry is only left out.
- **Handling a message throws** → caught per handler and per listener, so the rest of the frame
  and the other characters go on. Logged as `message <type>: handling failed` with the error's
  name and stack, never its text (it may quote the message).
  Both are logged at the first, the 10th, the 100th… of a type, counted over all characters since
  the app started (`MessageProblems`). Nothing of a message's contents is logged, and nothing is
  sent to the game.

## Development

`pnpm protocol` stays as a developer tool. It prints what the live game has now (`--json` for
everything). Its output is never imported by the app. The extractor's unit test copies only the
shapes it reads from the live chunk, with made-up names and numbers: the game's own code isn't
kept in the repo, which is public.

`docs/protocol/messages.md` (tracked; written only by `pnpm message-catalog`) is what each message
holds, made from the recordings of Settings → Dev mode → Record game messages
([guides/game-messages.md](guides/game-messages.md)).

## Cross-check from regular mode

The page tap sees the page's own `authenticate`, including its `clientVersion`. If it differs
from what the extractor reads, log a warning: the extractor is wrong, and we learn it before a
minimal connect fails.

## Kept while the entry script keeps its name

Minimal mode's connect (`extractProtocolCached`) fetches only the site's page, finds the entry
script's name (`main-HASH.js`) and reuses the tables read before while that name is the same: the
name carries a hash of the code and of the chunk names it links, so a release that changes the
protocol renames it, and the scripts are walked again. A failed read isn't kept. It saves about
1 s on every connect after the first of a run. The page's tap (regular mode) still reads fresh.
