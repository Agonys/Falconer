# Contributing to Falconer

Thanks for helping. For anything bigger than a small fix, open an issue first, so we agree on it
before you spend time.

Contributions come under the same licence as the project,
[PolyForm Noncommercial 1.0.0](LICENSE): by opening a pull request you agree to that for your
change.

## Reporting a bug

Say what you did, what you expected and what happened, your system, the app's version and the mode
(regular or minimal). A log helps (`logs/recent.log` in the data folder), but read it first and
remove character names and anything else you don't want to be public.

## Rules for the app

Pull requests that break these aren't merged:

- **Display aid only.** One click of the player sends at most one game message. No automation.
- **Never more than 4 characters**, the game's limit per person.
- **Don't hard-code what the game generates** (message codes, keys, chunk names, minified names):
  read it from the live game.

## Never commit

The repository is public. Keep out of it:

- the game's code (scripts, chunks, saved frames);
- message recordings and logs;
- the game's pictures (the maintainer's README screenshots in `docs/images/` are the exception);
- character names, accounts or any other personal data.

## Making a change

1. Branch from an up-to-date `main`: `feat/…`, `fix/…` or `docs/…`.
2. Read the document for the area you change ([docs/where-to-look.md](docs/where-to-look.md)) and
   the [code style](docs/guides/code-style.md). A feature folder's `README.md` comes first.
3. Add tests for new logic ([docs/guides/testing.md](docs/guides/testing.md)) and update the docs
   your change makes wrong.
4. Run `pnpm check` (types, lint, tests, build). It must pass without warnings;
   GitHub runs it on your pull request too.
5. Try it in the app. Say in the pull request what you tried and what you couldn't.
6. Open a pull request against `main`: one feature or fix per pull request, titled
   `fix: what the player or developer gets` (no version or model). It is squash-merged
   into one commit under that title, after the maintainer's review approval.

Commit messages say what the player or developer gets: `feat: …`, `improve: …` (neither a feature
nor a fix), `fix: …`, `docs: …`, `build: …`. If an AI model wrote the change, end the subject with its name and version
(`fix: did something - Opus 5.6`; several are comma-separated); a commit written by hand names no
model. Maintainers put the ticket in every commit subject and pull request title
(`fix: [FAL-54] [app] did something`: a feat, improve or fix also names its area, `[app]`, `[minimal mode]`
or `[regular mode]`); outside contributors, who have no access to the board, leave the ticket
out. No tool signatures (`Co-Authored-By`, "Generated with …") in commit messages, pull request
titles or descriptions. Leave
the version in `package.json` as it is: the maintainer sets it when merging. `pnpm
maintainer-setup` turns on a check of these rules that asks for a ticket, so it isn't for you.
