<div align="center">

<img src="src/renderer/src/assets/falconer-logo.svg" alt="Falconer" width="420">

**A desktop client for [Huntera](https://huntera.com.br): up to 4 characters in one window.**

[![Download for Windows](https://img.shields.io/badge/Download-Windows-2563eb?style=for-the-badge)](https://github.com/Agonys/Falconer/releases/latest/download/Falconer.exe)
[![Download for Linux](https://img.shields.io/badge/Download-Linux%20AppImage-3f3f46?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/Agonys/Falconer/releases/latest/download/Falconer.AppImage)

[All releases](https://github.com/Agonys/Falconer/releases) · [Build from source](#build-from-source) · [Contributing](CONTRIBUTING.md) · [Licence](#licence)

![Four characters hunting: two in the game's page above two Character screens](docs/images/game-and-character.webp)

</div>

Falconer is an unofficial client, made by players. It isn't affiliated with Huntera.

## What it is

Each of your characters runs in one of two modes, chosen per character and switchable at any time:

- **Regular**: the game's own page, with a few improvements inside it.
- **Minimal**: no game page. You sign in on the site and pick the character, then Falconer talks to
  the game server itself and draws its own screens. Much lighter on your computer.

## What you get

**Up to 4 characters side by side**

- 1, 2 or 4 panes, one tile per character with level and activity.
- `F1`–`F4` or `Ctrl+Tab` to switch, `Ctrl+1`–`4` for full size, drag to rearrange.
- A party list for all of them.

**Overview across characters**

- XP, profit and drops per hunt and per party.
- Drop history.
- Loot presets.

![Overview: a party's XP, profit, waste and each character's damage](docs/images/overview.webp)

![Drops: every item the characters have looted, with its value](docs/images/drops.webp)

![Loot presets: what each hunt picks up, sells or keeps](docs/images/loot-presets.webp)

**Minimal mode's screens**

- Character, inventory, depot and training.
- Adventures: hunts with analysis, bosses and boss rooms.
- Map with a skill bar you can set up: skills, conditions and presets.
- Prey, Guild, Bestiary and Bosstiary, Social.

![Four minimal characters at once: Prey, Adventures, Map and Bestiary](docs/images/four-screens.webp)

![Skill configuration: a heal set to cast when a friend's health is low](docs/images/skills.webp)

**Regular mode's improvements**, each with its own switch in Settings

- Simpler loot list, loot colours, hunt report columns.
- Resizable market, minimize buttons, remembered window positions.
- A tidier top bar, spell effect opacity, lighting off, frame rate limit.

**Notifications** for the things that happen while you're away: a system notification and a sound
when your characters head back to the city (death, out of capacity, gold nearly out, out of stamina,
a party member lost or gone, the hunt route's end and more) or a daily reward is waiting.

Each kind can be turned on or off, made quieter or louder (with a master volume over all of them),
played as a preview and given a sound of your own (ogg, mp3, wav, flac or opus, up to 5 MB).

![Settings, Notifications: each event with its volume, preview, sound upload and switch](docs/images/notifications.webp)

## It only shows, it doesn't play

Falconer is a display aid. One click of yours sends at most one game message, and there is no
automation. It sends by itself only what keeps a connection alive (signing the socket in, pings),
says Twitch is being watched while its player really plays, leaves a boss room once the boss is
defeated, and asks for what minimal mode's open Market shows (reading only).

Your logins stay on your computer, in `%APPDATA%\falconer` (Windows) or `~/.config/falconer`
(Linux).

## Install

**Windows:** download `Falconer.exe` and run it. The installer isn't signed, so Windows may ask you
to confirm.

**Linux:** download the AppImage, or install it with a menu entry and a `falconer` command (no
sudo):

```sh
curl -fsSL https://raw.githubusercontent.com/Agonys/Falconer/main/install.sh | sh
```

Add `-s -- --uninstall` after `sh` to remove it. The app updates itself.

## Build from source

You need [Node.js](https://nodejs.org) 26 and [pnpm](https://pnpm.io) 12.

```sh
git clone https://github.com/Agonys/Falconer.git
cd Falconer
pnpm install
pnpm dev          # run with hot reload
```

To build the installers into `release/`:

```sh
pnpm dist:linux   # Falconer.AppImage
pnpm dist         # Falconer.exe (on Linux this needs Wine)
```

## Contributing

Bug reports, ideas and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). How the
app is built and why is in [docs/](docs/README.md).

## Licence

Falconer is source-available, not open source, under the
[PolyForm Noncommercial License 1.0.0](LICENSE). You may fork it, change it and share it for
noncommercial use. Commercial use isn't allowed.

The licence covers this project's code, not the game's art that shows in the screenshots.
