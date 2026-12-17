# Game messages

Made by `pnpm message-catalog` from 4 recordings (232223 messages, 2026-12-13 17:02 to 2026-12-13 20:14 UTC): don't edit by hand. Fields marked `?` weren't in every message; `Record<id, …>` is an object keyed by numbers. Strings are listed only when few, repeated and identifier-like. Each example is the one seen with the most fields; character names read `<player>` and what people wrote `<text, N chars>`, and long lists show their first 3. Very frequent messages are thinned out in recordings, so their counts are lower than what was sent.

The live game (client `0.3.0+e0`) has 209 server and 234 client messages: **116 server and 69 client ones seen so far.**

## Not seen yet

Open the screens and do the things that send or bring these, with recording on.

**From the server** (93): `action-bar-preset-slots`, `alerts-state`, `ammo-selection`, `analyzer-values`, `arena-prize-offer`, `bag-reveal`, `broadcast`, `capacity-overflow`, `chat-report-result`, `coin-transfer-result`, `creature-badge`, `creature-carry`, `creature-resync`, `creature-title`, `daily-boss-chat`, `daily-boss-death-state`, `daily-boss-fight`, `daily-boss-immunity`, `daily-boss-invited`, `daily-boss-refused`, `daily-boss-room`, `daily-boss-victory`, `daily-reward-claimed`, `daily-reward-offer`, `dev-run-status`, `dps-breakdown`, `epilogue`, `feature-flags`, `forge-history`, `forge-result`, `forge-state`, `gear-depot`, `guild-chat-history`, `guild-details`, `guild-invite-offer`, `guild-log`, `hazard-zones`, `header-badge`, `highscores`, `hunt-analyzer-update`, `hunt-leader-entered`, `hunt-leader-invite-cancelled`, `hunt-portal-entered`, `hunt-report`, `hunt-start-warning`, `imbuement-result`, `imbuement-shrine`, `invasion-result`, `login-queued`, `loot-destinations`, `loot-remove`, `market-history`, `mission-leader-left`, `mount-unlock-offer`, `outfit-addon-offer`, `party-costs-offered`, `party-finder-match-closed`, `party-finder-match-found`, `party-finder-refused`, `party-invite-confirm`, `party-kick-vote`, `party-kick-vote-ended`, `player-died`, `poll-offer`, `poll-result`, `private-message`, `quest-victory`, `raid-march`, `raid-queued`, `raid-score`, `raid-spoils-window`, `raid-status`, `raid-victims`, `review-prompt`, `review-result`, `rmt-delivered`, `rmt-history`, `rmt-own-offers`, `rmt-pix-order`, `rmt-result`, `rmt-sign-request`, `sandbox-catalog`, `sandbox-character-results`, `store-history`, `store-result`, `terrain-swap`, `test-window`, `ticket-history`, `ticket-result`, `transfer-begin`, `transfer-offer`, `tutorial-hint`, `tv-plate`.

**From the client** (165): `alerts-open`, `alerts-set`, `alerts-unlink`, `arena-prize-pick`, `bestiary-unlock`, `blessing-buy`, `blessings-open`, `boss-route-cancel`, `bosstiary-pattern`, `bosstiary-presets`, `buy-stamina`, `cancel-hunt`, `cancel-leave-hunt`, `chat-report`, `choose-vocation`, `claim-daily-reward`, `clear-action-bar`, `coin-transfer`, `coins-refresh`, `daily-boss-claim`, `daily-boss-create`, `daily-boss-invite`, `daily-boss-join`, `daily-boss-kick`, `daily-boss-leave`, `daily-boss-presets`, `daily-boss-privacy`, `daily-boss-ready`, `daily-boss-return`, `daily-boss-revive`, `daily-boss-rules`, `daily-boss-say`, `daily-boss-stand-up`, `daily-boss-stars`, `daily-boss-start`, `daily-boss-tier`, `delete-action-bar-preset`, `dps-breakdown-watch`, `enter-arena`, `enter-sandbox`, `forge-auto-convert`, `forge-convert`, `forge-fuse`, `forge-open`, `forge-transfer`, `guild-altar-commit`, `guild-altar-unlock`, `guild-application-respond`, `guild-application-withdraw`, `guild-apply`, `guild-chat-history-request`, `guild-claim-leadership`, `guild-create`, `guild-details-request`, `guild-disband`, `guild-donate-gold`, `guild-invite`, `guild-invite-respond`, `guild-items-reroll`, `guild-kick`, `guild-leave`, `guild-log-request`, `guild-perk-reroll`, `guild-rename-rank`, `guild-set-rank`, `guild-set-recruitment`, `guild-slot-fund`, `hello`, `highscores-request`, `hunt-analyzer-reset`, `hunt-leader-respond`, `hunt-report-request`, `hunt-sell-skip`, `hunt-team-respond`, `imbuement-apply`, `imbuement-clear`, `imbuement-open`, `import-action-bar`, `import-loot-config`, `invasion-result-request`, `leave-sandbox`, `leave-training`, `market-my-history`, `market-my-offers`, `mount-buy`, `mount-unlock-inspect`, `open-item`, `outfit-addon-inspect`, `outfit-addon-unlock`, `party-costs-cancel`, `party-costs-respond`, `party-finder-leave`, `party-finder-queue`, `party-finder-respond`, `party-invite`, `party-kick`, `party-kick-respond`, `poll-answers`, `prey-bonus-reroll`, `prey-option`, `prey-select-mode`, `private-message`, `proficiency-clear`, `quest-claim`, `quest-pick`, `quick-sell-configure`, `raid-enter`, `request-action-bar-preset`, `request-forge-history`, `request-gear-depot`, `reset-hunt-bests`, `revive`, `rmt-buy-offer`, `rmt-cancel-offer`, `rmt-create-offer`, `rmt-my-history`, `rmt-my-offers`, `rmt-submit-signed`, `rmt-withdraw`, `sandbox-clone-character`, `sandbox-give-item`, `sandbox-search-characters`, `sandbox-set-level`, `sandbox-spawn-hazard`, `sandbox-spawn-monsters`, `sandbox-wheel-full`, `save-action-bar-preset`, `say`, `select-action-bar-preset`, `select-ammo`, `set-action-bar-managed`, `set-ammo-rules`, `set-analyzer-value`, `set-auto-loot`, `set-gear-rules`, `set-hunt-exit-rules`, `set-hunt-favorites`, `set-hunt-route`, `set-hunt-sell-rules`, `set-idle-training`, `set-jewel-rules`, `set-loot-destination`, `set-offline-training-skill`, `set-sell-lock`, `set-stamina-auto-buy`, `set-title`, `sort-action-bar`, `sort-depot`, `start-hunt-route`, `start-training`, `stop-hunt-route`, `store-buy`, `store-history-request`, `submit-review`, `submit-ticket`, `ticket-history-request`, `trade-cancel`, `trade-remove-item`, `transfer-respond`, `tutorial-hint-seen`, `tutorial-weapon`, `twitch-broadcast`, `twitch-unlink`, `valuables-buy`, `wheel-reset`.

## From the server

### `account-chest-update`

Seen 11× in 1 view.

```ts
{
  gold: number;
  goldPhase: number;
  slots: number;
  piles: {
    id: string;
    item: {
      uid: number;
      itemId: number;
      count: number;
      piles: boolean;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "amulet";
      protection: { physical: number; death: number };
      charges: number;
      chargesTotal: number;
    };
  }[];
  busy: boolean;
}
```

Example:

```ts
{
  type: "account-chest-update",
  gold: 0,
  goldPhase: 0,
  slots: 5,
  piles: [
    {
      id: "193773",
      item: {
        uid: 2412151,
        itemId: 3081,
        count: 4,
        piles: true,
        name: "stone skin amulet",
        attack: 0,
        defense: 0,
        armor: 0,
        weight: 700,
        slot: "amulet",
        protection: { physical: 80, death: 80 },
        charges: 5,
        chargesTotal: 5,
      },
    },
  ],
  busy: false,
}
```

### `action-bar-presets`

Seen 16× in 5 views.

```ts
{ names: string[]; active: number }
```

Example:

```ts
{
  type: "action-bar-presets",
  names: ["Default", "vis UE + flame", "VIS"],
  active: 2,
}
```

### `action-bar-update`

Seen 20× in 5 views.

```ts
{
  slots: {
    spellId?: string;
    conditions: {
      value: number;
      percent: boolean;
      subject: "area" | "friend" | "player" | "target";
      operator: string;
      attribute: "health" | "mana" | "shield" | "targets";
      count?: number;
    }[];
    potionId?: "great-health-potion" | "great-mana-potion" | "strong-mana-potion" | "supreme-health-potion" | "ultimate-mana-potion" | "ultimate-spirit-potion";
    enabled?: boolean;
    runeId?: "avalanche-rune" | "great-fireball-rune" | "sudden-death-rune";
    excludedMonsters?: ("bug" | "ghost" | "massiveEarthElemental" | "pirateGhost")[];
    friendMode?: "named" | "party-lowest";
    friendName?: string;
  } | null[];
  managed: boolean;
  blocked: { slot: number; by: number }[];
}
```

Example:

```ts
{
  type: "action-bar-update",
  slots: [
    null,
    null,
    {
      spellId: "eternal-winter",
      conditions: [
        {
          value: 4,
          percent: false,
          subject: "area",
          operator: ">=",
          attribute: "targets",
        },
        {
          value: 30,
          percent: true,
          subject: "player",
          operator: ">=",
          attribute: "mana",
        },
      ],
    },
    /* …17 more */,
  ],
  managed: false,
  blocked: [{ slot: 16, by: 15 }],
}
```

### `action-fired`

Seen 1062× in 1 view.

```ts
{ slot: number }
```

Example:

```ts
{ type: "action-fired", slot: 12 }
```

### `ammo-rules`

Seen 16× in 5 views.

```ts
{
  rules: {
    itemId: number;
    conditions?: {
      subject: "area" | "target";
      attribute: "health" | "targets";
      operator: string;
      value: number;
      percent: boolean;
    }[];
    enabled?: boolean;
    excludedMonsters?: ("demonSkeleton" | "ghost" | "pirateGhost")[];
  }[];
}
```

Example:

```ts
{
  type: "ammo-rules",
  rules: [
    {
      itemId: 35901,
      conditions: [
        {
          subject: "area",
          attribute: "targets",
          operator: ">=",
          value: 2,
          percent: false,
        },
      ],
    },
    { itemId: 15793 },
    {
      itemId: 3448,
      enabled: false,
      conditions: [
        {
          subject: "target",
          attribute: "health",
          operator: ">=",
          value: 50,
          percent: true,
        },
      ],
    },
    /* …5 more */,
  ],
}
```

### `arena-catalog`

Seen 16× in 5 views.

```ts
{
  arenas: {
    id: "bloodsand-arena" | "executioner-arena" | "greenhorn-arena" | "obliteration-arena" | "scrapper-arena" | "warlord-arena";
    name: string;
    description: string;
    recommendedLevel: number;
    entryFee: number;
    bosses: {
      name: string;
      outfitId: number;
      elements: {
        energy?: number;
        earth?: number;
        fire?: number;
        ice?: number;
        death?: number;
        holy?: number;
        physical?: number;
        lifedrain?: number;
      };
      outfitColors?: { head: number; body: number; legs: number; feet: number };
    }[];
    prizes: {
      itemId: number;
      name: string;
      count: number;
      minLevel: number;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      imbuementSlots: number;
      imbuable?: { category: string; maxTier: number }[];
      slot: "shield" | "weapon";
      twoHanded?: boolean;
      attackSkill?: "axe" | "club" | "distance" | "sword";
      classification?: number;
      range?: number;
      magicLevelBonus?: number;
      protection?: {
        earth?: number;
        fire?: number;
        physical?: number;
        ice?: number;
        death?: number;
      };
      skillBonuses?: { distance: number };
    }[];
    completed: boolean;
  }[];
}
```

Example:

```ts
{
  type: "arena-catalog",
  arenas: [
    {
      id: "greenhorn-arena",
      name: "Greenhorn Pit",
      description: "Sand, sawdust and a crowd that came to watch you fail. The Greenhorn pit fields brawlers, beasts and…",
      recommendedLevel: 30,
      entryFee: 1000,
      bosses: [
        {
          name: "Frostfur",
          outfitId: 52,
          elements: { energy: -10, earth: 20, fire: 20 },
        },
        {
          name: "Bloodpaw",
          outfitId: 42,
          elements: { energy: -10, earth: 20, fire: 20 },
        },
        {
          name: "Bovinus",
          outfitId: 25,
          elements: { energy: 5, earth: 20, fire: 20 },
        },
        /* …7 more */,
      ],
      prizes: [
        {
          itemId: 7407,
          name: "haunted blade",
          count: 1,
          minLevel: 30,
          attack: 40,
          defense: 12,
          armor: 0,
          weight: 3100,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "sword",
          classification: 2,
        },
        {
          itemId: 7380,
          name: "headchopper",
          count: 1,
          minLevel: 30,
          attack: 42,
          defense: 20,
          armor: 0,
          weight: 4500,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "axe",
          classification: 2,
        },
        {
          itemId: 7452,
          name: "spiked squelcher",
          count: 1,
          minLevel: 30,
          attack: 41,
          defense: 21,
          armor: 0,
          weight: 6800,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "club",
          classification: 2,
        },
        /* …4 more */,
      ],
      completed: true,
    },
    {
      id: "scrapper-arena",
      name: "Scrapper Pit",
      description: "The second gate opens on seasoned killers: hedge witches, elemental spirits bound to the sand, and d…",
      recommendedLevel: 50,
      entryFee: 5000,
      bosses: [
        {
          name: "Avalanche",
          outfitId: 261,
          elements: { energy: -10, earth: 100, fire: 30, ice: 100 },
        },
        {
          name: "Kreebosh the Exile",
          outfitId: 103,
          elements: { energy: 55, death: -1 },
        },
        {
          name: "The Dark Dancer",
          outfitId: 58,
          elements: { fire: 40, death: 1 },
        },
        /* …7 more */,
      ],
      prizes: [
        {
          itemId: 7391,
          name: "thaian sword",
          count: 1,
          minLevel: 50,
          attack: 45,
          defense: 29,
          armor: 0,
          weight: 6100,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "sword",
          classification: 2,
        },
        {
          itemId: 3335,
          name: "twin axe",
          count: 1,
          minLevel: 50,
          attack: 45,
          defense: 24,
          armor: 0,
          weight: 6400,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "axe",
          classification: 2,
        },
        {
          itemId: 3279,
          name: "war hammer",
          count: 1,
          minLevel: 50,
          attack: 45,
          defense: 10,
          armor: 0,
          weight: 8500,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "club",
          classification: 1,
        },
        /* …4 more */,
      ],
      completed: false,
    },
    {
      id: "warlord-arena",
      name: "Warlord Pit",
      description: "The deepest of the old pits, and the only one the crowd goes quiet for. Executioners, glacier-bearde…",
      recommendedLevel: 80,
      entryFee: 15000,
      bosses: [
        { name: "Webster", outfitId: 263, elements: { energy: -1, ice: 100 } },
        {
          name: "Darakan the Executioner",
          outfitId: 255,
          outfitColors: { head: 78, body: 95, legs: 95, feet: 95 },
          elements: { fire: -1, ice: 1 },
        },
        {
          name: "Norgle Glacierbeard",
          outfitId: 257,
          elements: { energy: -10, ice: 100, death: -1 },
        },
        /* …7 more */,
      ],
      prizes: [
        {
          itemId: 7382,
          name: "demonrage sword",
          count: 1,
          minLevel: 60,
          attack: 47,
          defense: 22,
          armor: 0,
          weight: 15000,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "sword",
          classification: 2,
        },
        {
          itemId: 22727,
          name: "rift lance",
          count: 1,
          minLevel: 70,
          attack: 48,
          defense: 28,
          armor: 0,
          weight: 6600,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "axe",
          classification: 2,
        },
        {
          itemId: 3332,
          name: "hammer of wrath",
          count: 1,
          minLevel: 65,
          attack: 48,
          defense: 12,
          armor: 0,
          weight: 7000,
          imbuementSlots: 3,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          twoHanded: true,
          attackSkill: "club",
          classification: 2,
        },
        /* …4 more */,
      ],
      completed: false,
    },
    /* …3 more */,
  ],
}
```

### `arena-status`

Seen 15× in 5 views.

```ts
{ arena: null }
```

Example:

```ts
{ type: "arena-status", arena: null }
```

### `auto-loot-update`

Seen 16× in 5 views.

```ts
{ disabledItemIds: number[] }
```

Example:

```ts
{
  type: "auto-loot-update",
  disabledItemIds: [2920, 3114, 3267, /* …125 more */],
}
```

### `battle-settings-update`

Seen 16× in 5 views.

```ts
{
  settings: {
    kite?: boolean;
    stance: "aggressive" | "defensive";
    movement: "chase" | "keep-distance";
    keepDistance: number;
    targetStrategy: "follow-party-leader" | "nearest";
  };
}
```

Example:

```ts
{
  type: "battle-settings-update",
  settings: {
    kite: true,
    stance: "aggressive",
    movement: "keep-distance",
    keepDistance: 3,
    targetStrategy: "follow-party-leader",
  },
}
```

### `bestiary-progress`

Seen 1322× in 5 views.

```ts
{
  kills: {
    humongousFungus?: number;
    hideousFungus?: number;
    stoneDevourer?: number;
    armadile?: number;
    elf?: number;
    orc?: number;
    rat?: number;
    fury?: number;
    hero?: number;
    lich?: number;
    demon?: number;
    dwarf?: number;
    ghoul?: number;
    shark?: number;
    troll?: number;
    amazon?: number;
    efreet?: number;
    banshee?: number;
    chicken?: number;
    defiler?: number;
    rotworm?: number;
    spectre?: number;
    vampire?: number;
    warlock?: number;
    behemoth?: number;
    elfScout?: number;
    iceGolem?: number;
    lostSoul?: number;
    minotaur?: number;
    moohtant?: number;
    orcRider?: number;
    phantasm?: number;
    silencer?: number;
    skeleton?: number;
    valkyrie?: number;
    werelion?: number;
    bogRaider?: number;
    destroyer?: number;
    hellhound?: number;
    hellspawn?: number;
    leafGolem?: number;
    nightmare?: number;
    orcLeader?: number;
    orcShaman?: number;
    priestess?: number;
    whiteLion?: number;
    forestFury?: number;
    frazzlemaw?: number;
    grimReaper?: number;
    juggernaut?: number;
    mutatedBat?: number;
    orcWarlord?: number;
    orcWarrior?: number;
    bloodPriest?: number;
    diabolicImp?: number;
    elfArcanist?: number;
    necromancer?: number;
    orcSpearman?: number;
    plaguesmith?: number;
    werelioness?: number;
    blightwalker?: number;
    darkTorturer?: number;
    execowtioner?: number;
    falconKnight?: number;
    gazerSpectre?: number;
    lizardChosen?: number;
    marshStalker?: number;
    mutatedHuman?: number;
    mutatedTiger?: number;
    orcBerserker?: number;
    undeadDragon?: number;
    vampireBride?: number;
    corymVanguard?: number;
    dawnfireAsura?: number;
    deeplingGuard?: number;
    deeplingScout?: number;
    demonSkeleton?: number;
    falconPaladin?: number;
    midnightAsura?: number;
    ripperSpectre?: number;
    sonOfVerminor?: number;
    usurperArcher?: number;
    usurperKnight?: number;
    wormPriestess?: number;
    betrayedWraith?: number;
    corymCharlatan?: number;
    minotaurAmazon?: number;
    minotaurHunter?: number;
    moohtahWarrior?: number;
    usurperWarlock?: number;
    corymSkirmisher?: number;
    deeplingWarrior?: number;
    drakenWarmaster?: number;
    elderForestFury?: number;
    hauntedTreeling?: number;
    hellfireFighter?: number;
    lizardHighGuard?: number;
    skeletonWarrior?: number;
    vampireViscount?: number;
    emeraldDamselfly?: number;
    frostFlowerAsura?: number;
    handOfCursedFate?: number;
    wiltingLeafGolem?: number;
    drakenSpellweaver?: number;
    lizardLegionnaire?: number;
    lizardDragonPriest?: number;
    deeplingSpellsinger?: number;
    massiveFireElemental?: number;
    bug?: number;
    rorc?: number;
    wolf?: number;
    wyrm?: number;
    mummy?: number;
    bandit?: number;
    dragon?: number;
    scarab?: number;
    wyvern?: number;
    crawler?: number;
    cyclops?: number;
    ladybug?: number;
    waspoid?: number;
    wiggler?: number;
    assassin?: number;
    bonelord?: number;
    darkMonk?: number;
    smuggler?: number;
    tortoise?: number;
    bloodCrab?: number;
    polarBear?: number;
    swampling?: number;
    tarantula?: number;
    frostTroll?: number;
    seaSerpent?: number;
    werebadger?: number;
    winterWolf?: number;
    pirateGhost?: number;
    wildWarrior?: number;
    elderBonelord?: number;
    lizardTemplar?: number;
    pirateCorsair?: number;
    adeptOfTheCult?: number;
    lizardSentinel?: number;
    pirateMarauder?: number;
    pirateSkeleton?: number;
    insectoidWorker?: number;
    noviceOfTheCult?: number;
    pirateBuccaneer?: number;
    pirateCutthroat?: number;
    youngSeaSerpent?: number;
    acolyteOfTheCult?: number;
    thornbackTortoise?: number;
    enragedCrystalGolem?: number;
    enlightenedOfTheCult?: number;
    massiveEarthElemental?: number;
    spider?: number;
  };
  stages: {
    humongousFungus?: number;
    hideousFungus?: number;
    stoneDevourer?: number;
    armadile?: number;
    hero?: number;
    grimReaper?: number;
    ghoul?: number;
    tortoise?: number;
    falconKnight?: number;
    falconPaladin?: number;
  };
  bonusPercent: number;
  damagePercent: number;
  bossLootPercent: number;
  completed: number;
  total: number;
  killsRequired: number;
}
```

Example:

```ts
{
  type: "bestiary-progress",
  kills: {
    bug: 42,
    elf: 1693,
    orc: 4715,
    rat: 35,
    fury: 1042,
    hero: 10,
    lich: 16,
    rorc: 25,
    wolf: 7,
    wyrm: 52,
    demon: 1850,
    dwarf: 104,
    ghoul: 8644,
    mummy: 292,
    shark: 2603,
    troll: 724,
    amazon: 2504,
    bandit: 5,
    dragon: 70,
    efreet: 2,
    scarab: 1,
    wyvern: 4,
    banshee: 6,
    chicken: 47,
    crawler: 13,
    cyclops: 18,
    defiler: 5,
    ladybug: 13,
    rotworm: 1071,
    spectre: 187,
    vampire: 1036,
    warlock: 2,
    waspoid: 14,
    wiggler: 2,
    armadile: 2526,
    assassin: 5,
    behemoth: 14,
    bonelord: 73,
    darkMonk: 5,
    elfScout: 846,
    lostSoul: 20,
    minotaur: 2246,
    orcRider: 2693,
    phantasm: 30,
    silencer: 35,
    skeleton: 700,
    smuggler: 5,
    tortoise: 10908,
    valkyrie: 1507,
    werelion: 4009,
    bloodCrab: 2182,
    bogRaider: 2752,
    destroyer: 731,
    hellhound: 10,
    hellspawn: 2850,
    leafGolem: 5932,
    nightmare: 291,
    orcLeader: 1346,
    orcShaman: 1347,
    polarBear: 210,
    priestess: 243,
    swampling: 48,
    tarantula: 622,
    whiteLion: 496,
    forestFury: 4283,
    frazzlemaw: 45,
    frostTroll: 417,
    grimReaper: 12657,
    juggernaut: 15,
    mutatedBat: 2606,
    orcWarlord: 1342,
    orcWarrior: 2692,
    seaSerpent: 22,
    werebadger: 61,
    winterWolf: 210,
    bloodPriest: 233,
    diabolicImp: 3,
    elfArcanist: 847,
    necromancer: 220,
    orcSpearman: 4036,
    pirateGhost: 11,
    plaguesmith: 236,
    werelioness: 3498,
    wildWarrior: 5,
    blightwalker: 43,
    darkTorturer: 254,
    falconKnight: 14549,
    gazerSpectre: 652,
    lizardChosen: 2505,
    marshStalker: 1155,
    mutatedHuman: 3048,
    mutatedTiger: 2612,
    orcBerserker: 1345,
    undeadDragon: 5,
    vampireBride: 707,
    dawnfireAsura: 4303,
    deeplingGuard: 2583,
    deeplingScout: 2596,
    demonSkeleton: 655,
    elderBonelord: 22,
    falconPaladin: 14549,
    hideousFungus: 2525,
    lizardTemplar: 1,
    midnightAsura: 2834,
    pirateCorsair: 9,
    ripperSpectre: 2102,
    sonOfVerminor: 10,
    stoneDevourer: 2482,
    usurperArcher: 152,
    usurperKnight: 154,
    adeptOfTheCult: 1563,
    betrayedWraith: 33,
    lizardSentinel: 1,
    pirateMarauder: 89,
    pirateSkeleton: 20,
    usurperWarlock: 102,
    deeplingWarrior: 2586,
    drakenWarmaster: 383,
    elderForestFury: 1373,
    hauntedTreeling: 4236,
    hellfireFighter: 602,
    humongousFungus: 2544,
    insectoidWorker: 13,
    lizardHighGuard: 749,
    noviceOfTheCult: 6288,
    pirateBuccaneer: 17,
    pirateCutthroat: 51,
    skeletonWarrior: 715,
    vampireViscount: 430,
    youngSeaSerpent: 7,
    acolyteOfTheCult: 3132,
    emeraldDamselfly: 1165,
    frostFlowerAsura: 1466,
    handOfCursedFate: 31,
    wiltingLeafGolem: 4007,
    drakenSpellweaver: 383,
    lizardLegionnaire: 985,
    thornbackTortoise: 4362,
    lizardDragonPriest: 747,
    deeplingSpellsinger: 2587,
    enragedCrystalGolem: 4875,
    enlightenedOfTheCult: 1555,
    massiveFireElemental: 36,
    massiveEarthElemental: 3,
  },
  stages: { ghoul: 1, tortoise: 1, grimReaper: 1 },
  bonusPercent: 39,
  damagePercent: 0,
  bossLootPercent: 0,
  completed: 36,
  total: 270,
  killsRequired: 2500,
}
```

### `blessings-status`

Seen 16× in 5 views.

```ts
{
  owned: ("embrace-of-tibia" | "fire-of-the-suns" | "spark-of-the-phoenix" | "spiritual-shielding" | "wisdom-of-solitude")[];
  cost: number;
  enhancedCost: number;
  enhancedOpen: boolean;
  freeUntilLevel: number;
  lossReductionPercent: number;
  equipmentLossPercent: number;
}
```

Example:

```ts
{
  type: "blessings-status",
  owned: [
    "wisdom-of-solitude",
    "spark-of-the-phoenix",
    "fire-of-the-suns",
    /* …2 more */,
  ],
  cost: 47200,
  enhancedCost: 61360,
  enhancedOpen: false,
  freeUntilLevel: 80,
  lossReductionPercent: 40,
  equipmentLossPercent: 0,
}
```

### `boss-route`

Seen 15× in 5 views.

```ts
{ route: null }
```

Example:

```ts
{ type: "boss-route", route: null }
```

### `bosstiary`

Seen 2× in 1 view.

```ts
{
  points: number;
  killsTotal: number;
  bosses: {
    id: string;
    name: string;
    outfitId: number;
    rarity: number;
    kills: number;
    stars: number;
    nextStarAt: number;
    classification: number;
    daily: boolean;
    boosted: boolean;
    pattern: number;
    outfitColors?: { head: number; body: number; legs: number; feet: number };
    outfitAddons?: number;
  }[];
}
```

Example:

```ts
{
  type: "bosstiary",
  points: 1,
  killsTotal: 1,
  bosses: [
    {
      id: "abyssador",
      name: "Abyssador",
      outfitId: 495,
      rarity: 2,
      kills: 0,
      stars: 0,
      nextStarAt: 5,
      classification: 2,
      daily: true,
      boosted: false,
      pattern: 0,
    },
    {
      id: "alptramun",
      name: "Alptramun",
      outfitId: 1143,
      rarity: 3,
      kills: 0,
      stars: 0,
      nextStarAt: 5,
      classification: 3,
      daily: true,
      boosted: false,
      pattern: 0,
    },
    {
      id: "ascendingFerumbras",
      name: "Ascending Ferumbras",
      outfitId: 844,
      rarity: 3,
      kills: 0,
      stars: 0,
      nextStarAt: 5,
      classification: 4,
      daily: true,
      boosted: false,
      pattern: 0,
    },
    /* …34 more */,
  ],
}
```

### `chat-message`

Seen 949× in 5 views.

```ts
{
  channel: "advertising" | "global" | "lfg";
  author: string;
  authorLevel: number | null;
  authorVocation: string | null;
  text: string;
  authorColor?: string;
  textEn?: string;
  notice?: boolean;
  rareBossDrop?: {
    player: string;
    boss: string;
    item: string;
    itemId: number;
    count: number;
    stats: {
      attack: number;
      elementalDamage?: number;
      elementalType?: "earth" | "energy" | "fire" | "ice";
      defense: number;
      armor: number;
      weight: number;
      imbuementSlots: number;
      imbuable?: { category: string; maxTier: number }[];
      slot: "amulet" | "armor" | "boots" | "helmet" | "legs" | "shield" | "weapon";
      twoHanded?: boolean;
      attackSkill?: "club" | "distance" | "sword";
      skillBonuses?: {
        club?: number;
        distance?: number;
        sword?: number;
        shielding?: number;
        axe?: number;
      };
      classification?: number;
      magicLevelBonus?: number;
      protection?: {
        energy?: number;
        earth?: number;
        fire?: number;
        physical?: number;
        ice?: number;
        death?: number;
      };
      range?: number;
      speedBonus?: number;
    };
  };
}
```

Example:

```ts
{
  type: "chat-message",
  channel: "global",
  author: "<player>",
  authorLevel: null,
  authorVocation: null,
  text: "<text, 56 chars>",
  authorColor: "purple",
  textEn: "<player> looted Gnome Shield from The Duke of the Depths!",
  notice: true,
  rareBossDrop: {
    player: "<player>",
    boss: "The Duke of the Depths",
    item: "Gnome Shield",
    itemId: 27650,
    count: 1,
    stats: {
      attack: 0,
      defense: 50,
      armor: 0,
      weight: 6000,
      imbuementSlots: 1,
      imbuable: [
        { category: "protection-death", maxTier: 3 },
        { category: "protection-earth", maxTier: 3 },
        { category: "protection-fire", maxTier: 3 },
        /* …4 more */,
      ],
      slot: "shield",
      skillBonuses: { shielding: 2 },
      protection: { physical: 6, ice: -2, energy: 8 },
    },
  },
}
```

### `chat-policy`

Seen 16× in 5 views.

```ts
{
  policy: {
    channels: {
      global: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      lfg: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      advertising: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      twitch: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      local: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      party: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      guild: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
      private: {
        closed: boolean;
        premiumOnly: boolean;
        minLevel: number;
        minAccountHours: number;
        cooldownS: number;
        flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
      };
    };
    flood: { lines: number; windowS: number; muteBaseS: number; muteCapS: number };
    filter: { words: unknown[]; blockLinks: boolean; countsAsFlood: boolean };
  };
}
```

Example:

```ts
{
  type: "chat-policy",
  policy: {
    channels: {
      global: {
        closed: false,
        premiumOnly: false,
        minLevel: 20,
        minAccountHours: 0,
        cooldownS: 60,
        flood: { lines: 10, windowS: 10, muteBaseS: 60, muteCapS: 120 },
      },
      lfg: {
        closed: false,
        premiumOnly: false,
        minLevel: 0,
        minAccountHours: 0,
        cooldownS: 0,
        flood: { lines: 5, windowS: 10, muteBaseS: 30, muteCapS: 900 },
      },
      advertising: {
        closed: false,
        premiumOnly: false,
        minLevel: 0,
        minAccountHours: 0,
        cooldownS: 120,
        flood: { lines: 5, windowS: 10, muteBaseS: 30, muteCapS: 900 },
      },
      twitch: {
        closed: false,
        premiumOnly: false,
        minLevel: 0,
        minAccountHours: 0,
        cooldownS: 0,
        flood: { lines: 5, windowS: 10, muteBaseS: 30, muteCapS: 900 },
      },
      local: {
        closed: false,
        premiumOnly: false,
        minLevel: 20,
        minAccountHours: 0,
        cooldownS: 1,
        flood: { lines: 10, windowS: 10, muteBaseS: 60, muteCapS: 120 },
      },
      party: {
        closed: false,
        premiumOnly: false,
        minLevel: 0,
        minAccountHours: 0,
        cooldownS: 0,
        flood: { lines: 0, windowS: 10, muteBaseS: 30, muteCapS: 900 },
      },
      guild: {
        closed: false,
        premiumOnly: false,
        minLevel: 0,
        minAccountHours: 0,
        cooldownS: 0,
        flood: { lines: 0, windowS: 10, muteBaseS: 30, muteCapS: 900 },
      },
      private: {
        closed: false,
        premiumOnly: false,
        minLevel: 0,
        minAccountHours: 0,
        cooldownS: 0,
        flood: { lines: 0, windowS: 10, muteBaseS: 30, muteCapS: 900 },
      },
    },
    flood: { lines: 10, windowS: 10, muteBaseS: 60, muteCapS: 120 },
    filter: { words: [], blockLinks: true, countsAsFlood: true },
  },
}
```

### `coins`

Seen 16× in 5 views.

```ts
{ balance: number }
```

Example:

```ts
{ type: "coins", balance: 0 }
```

### `creature-appear`

Seen 2451× in 5 views.

```ts
{
  creature: {
    id: number;
    kind: "monster" | "player";
    name: string;
    position: { x: number; y: number; z: number };
    direction: "east" | "north" | "south" | "west";
    healthPercent: number;
    outfitId: number;
    speed: number;
    outfitColors?: { body: number; feet: number; head: number; legs: number };
    mountId?: number;
    level?: number;
    vocation?: "druid" | "knight" | "paladin" | "sorcerer";
    outfitAddons?: number;
    title?: string;
    fiendish?: boolean;
  };
}
```

Example:

```ts
{
  type: "creature-appear",
  creature: {
    id: 130,
    kind: "player",
    name: "<player>",
    position: { x: 1050, y: 1053, z: 7 },
    direction: "south",
    healthPercent: 100,
    outfitId: 129,
    outfitColors: { body: 114, feet: 0, head: 0, legs: 75 },
    outfitAddons: 3,
    mountId: 392,
    speed: 918,
    level: 912,
    vocation: "paladin",
    title: "founder",
  },
}
```

### `creature-critical`

Seen 635× in 5 views.

```ts
{ id: number; kind?: "momentum" | "transcendence" }
```

Example:

```ts
{ type: "creature-critical", id: 6825, kind: "transcendence" }
```

### `creature-disappear`

Seen 2134× in 5 views.

```ts
{ id: number }
```

Example:

```ts
{ type: "creature-disappear", id: 890854 }
```

### `creature-health`

Seen 27636× in 5 views.

```ts
{ id: number; healthPercent: number }
```

Example:

```ts
{ type: "creature-health", id: 6825, healthPercent: 91 }
```

### `creature-hit`

Seen 19159× in 5 views.

```ts
{
  attackerId: number;
  targetId: number;
  value: number;
  effect: string;
  critical?: boolean;
  blockType?: "armor" | "shield";
}
```

Example:

```ts
{
  type: "creature-hit",
  attackerId: 748765,
  targetId: 890900,
  value: 175,
  effect: "magic-ice",
  critical: true,
}
```

### `creature-move`

Seen 31894× in 5 views.

```ts
{
  id: number;
  from: { x: number; y: number; z: number };
  to: { x: number; y: number; z: number };
  durationMs: number;
}
```

Example:

```ts
{
  type: "creature-move",
  id: 748812,
  from: { x: 1057, y: 1017, z: 10 },
  to: { x: 1056, y: 1017, z: 10 },
  durationMs: 100,
}
```

### `creature-outfit`

Seen 100× in 5 views.

```ts
{
  id: number;
  outfitId: number;
  colors: { body: number; feet: number; head: number; legs: number };
  addons: number;
  mountId: number | null;
}
```

Example:

```ts
{
  type: "creature-outfit",
  id: 748655,
  outfitId: 128,
  colors: { body: 0, feet: 0, head: 0, legs: 0 },
  addons: 0,
  mountId: 387,
}
```

### `creature-restore`

Seen 8134× in 5 views.

```ts
{ id: number; vital: "health" | "mana"; value: number; leech?: boolean }
```

Example:

```ts
{
  type: "creature-restore",
  id: 748812,
  vital: "mana",
  value: 1,
  leech: true,
}
```

### `creature-say`

Seen 7400× in 5 views.

```ts
{
  id: number;
  kind: "spell";
  text: string;
  itemId?: number;
  spellId?: string;
}
```

Example:

```ts
{
  type: "creature-say",
  id: 6825,
  kind: "spell",
  text: "<text, 9 chars>",
  itemId: 3161,
}
```

### `creature-turn`

Seen 3868× in 5 views.

```ts
{ id: number; direction: "east" | "north" | "south" | "west" }
```

Example:

```ts
{ type: "creature-turn", id: 890854, direction: "east" }
```

### `cyclopedia-catalog`

Seen 13× in 4 views.

```ts
{
  items: {
    itemId: number;
    name: string;
    category: number;
    attack: number;
    defense: number;
    armor: number;
    weight?: number;
    imbuementSlots: number;
    imbuable?: { category: string; maxTier: number }[];
    slot: string | null;
    twoHanded?: boolean;
    attackSkill?: "axe" | "club" | "distance" | "sword";
    classification?: number;
    proficiency?: { cls: "axe" | "club" | "distance" | "sword" | "wand"; gate: number };
    shopBuys?: boolean;
    charges?: number;
    range?: number;
    skillBonuses?: {
      axe?: number;
      club?: number;
      distance?: number;
      sword?: number;
      shielding?: number;
      fist?: number;
    };
    durationMs?: number;
    speedBonus?: number;
    magicLevelBonus?: number;
    protection?: {
      earth?: number;
      manadrain?: number;
      ice?: number;
      death?: number;
      fire?: number;
      physical?: number;
      energy?: number;
      holy?: number;
      lifedrain?: number;
    };
    elementalDamage?: number;
    elementalType?: "death" | "earth" | "energy" | "fire" | "ice";
    lifeLeech?: number;
    criticalChance?: number;
    criticalExtra?: number;
    regeneration?: { health: number; mana: number };
    manaLeech?: number;
  }[];
  monsters: {
    id: string;
    name: string;
    bestiaryClass: string;
    outfitId: number;
    outfitColors?: { head: number; body: number; legs: number; feet: number };
    maxHealth: number;
    experience: number;
    speed: number;
    attack: { min: number; max: number; intervalMs: number };
    elements?: {
      physical?: number;
      energy?: number;
      earth?: number;
      ice?: number;
      holy?: number;
      death?: number;
      fire?: number;
      lifedrain?: number;
    };
    loot: {
      itemId: number;
      rarity: "common" | "rare" | "semi-rare" | "uncommon" | "very-rare";
      max?: number;
    }[];
    killsRequired: number;
  }[];
  summons: { id: string; name: string }[];
  bosses: { id: string; name: string }[];
}
```

Example:

```ts
{
  type: "cyclopedia-catalog",
  items: [
    {
      itemId: 7414,
      name: "abyss hammer",
      category: 18,
      attack: 47,
      defense: 21,
      armor: 0,
      weight: 5500,
      imbuementSlots: 3,
      imbuable: [
        { category: "elemental-damage", maxTier: 3 },
        { category: "life-leech", maxTier: 3 },
        { category: "mana-leech", maxTier: 3 },
        /* …2 more */,
      ],
      slot: "weapon",
      twoHanded: true,
      attackSkill: "club",
      classification: 2,
      proficiency: { cls: "club", gate: 60 },
      shopBuys: true,
    },
    {
      itemId: 16206,
      name: "Abyssador's lash",
      category: 24,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 190,
      imbuementSlots: 0,
      slot: null,
    },
    {
      itemId: 10296,
      name: "acorn",
      category: 24,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 50,
      imbuementSlots: 0,
      slot: null,
      shopBuys: true,
    },
    /* …1335 more */,
  ],
  monsters: [
    {
      id: "acolyteOfTheCult",
      name: "Acolyte of the Cult",
      bestiaryClass: "Human",
      outfitId: 194,
      outfitColors: { head: 95, body: 100, legs: 100, feet: 19 },
      maxHealth: 390,
      experience: 300,
      speed: 255,
      attack: { min: 80, max: 100, intervalMs: 2000 },
      elements: { physical: -10, energy: -10, earth: 20, ice: 20, holy: 20, death: -5 },
      loot: [
        { itemId: 3031, rarity: "common", max: 40 },
        { itemId: 3032, rarity: "rare" },
        { itemId: 3052, rarity: "rare" },
        /* …9 more */,
      ],
      killsRequired: 2500,
    },
    {
      id: "adeptOfTheCult",
      name: "Adept of the Cult",
      bestiaryClass: "Human",
      outfitId: 194,
      outfitColors: { head: 95, body: 94, legs: 94, feet: 19 },
      maxHealth: 430,
      experience: 400,
      speed: 243,
      attack: { min: 72, max: 90, intervalMs: 2000 },
      elements: { energy: -5, earth: 40, ice: 20, holy: 30, death: -5 },
      loot: [
        { itemId: 3030, rarity: "rare" },
        { itemId: 3031, rarity: "common", max: 60 },
        { itemId: 3053, rarity: "rare" },
        /* …12 more */,
      ],
      killsRequired: 2500,
    },
    {
      id: "adultGoanna",
      name: "Adult Goanna",
      bestiaryClass: "Reptile",
      outfitId: 1195,
      maxHealth: 8300,
      experience: 5827,
      speed: 482,
      attack: { min: 320, max: 400, intervalMs: 2000 },
      elements: { energy: -10, earth: 25 },
      loot: [
        { itemId: 3035, rarity: "common", max: 3 },
        { itemId: 16143, rarity: "common", max: 8 },
        { itemId: 774, rarity: "uncommon", max: 30 },
        /* …27 more */,
      ],
      killsRequired: 2500,
    },
    /* …267 more */,
  ],
  summons: [
    { id: "weakSpot", name: "A Weak Spot" },
    { id: "brotherWorm", name: "Brother Worm" },
    { id: "cobra", name: "Cobra" },
    /* …41 more */,
  ],
  bosses: [
    { id: "abyssador", name: "Abyssador" },
    { id: "achad", name: "Achad" },
    { id: "alptramun", name: "Alptramun" },
    /* …98 more */,
  ],
}
```

### `daily-boss-rewards`

Seen 16× in 5 views.

```ts
{ entries: unknown[] }
```

Example:

```ts
{ type: "daily-boss-rewards", entries: [] }
```

### `daily-boss-rooms`

Seen 357× in 2 views.

```ts
{
  bossId: string;
  rooms: {
    roomId: string;
    bossId: string;
    isPublic: boolean;
    hostId: number;
    members: {
      characterId: number;
      name: string;
      level: number;
      vocation: "druid" | "knight" | "paladin" | "sorcerer";
      ready: boolean;
      runPreset: string | null;
      fightPreset: string | null;
      bossPresets?: {
        paleWorm?: { run: string; fight: string };
        timira?: { run: string | null; fight: string };
        plagueroot?: { run: string; fight: string };
      };
      bossStars?: {
        theCountOfTheCore?: number;
        scarlettEtzel?: number;
        timira?: number;
        oberon?: number;
        jaul?: number;
        drume?: number;
        facelessBane?: number;
        plagueroot?: number;
        malofurMangrinder?: number;
        maxxenius?: number;
        alptramun?: number;
        izcandarTheBanished?: number;
        deathstrike?: number;
        gnomevil?: number;
        abyssador?: number;
        theBaronFromBelow?: number;
        theDukeOfTheDepths?: number;
        urmahlullu?: number;
        fearFeaster?: number;
        dreadMaiden?: number;
        unwelcome?: number;
        paleWorm?: number;
        theLordOfTheLice?: number;
        plagirath?: number;
        zamulosh?: number;
        mazoran?: number;
        theShatterer?: number;
      };
      cursed?: "paleWorm"[];
    }[];
    tier?: number;
    itinerary?: string[];
  }[];
}
```

Example:

```ts
{
  type: "daily-boss-rooms",
  bossId: "pits-levers",
  rooms: [
    {
      roomId: "pits-levers-45922-pvcfnr",
      bossId: "pits-levers",
      isPublic: true,
      hostId: 99442,
      members: [
        {
          characterId: 99442,
          name: "<player>",
          level: 282,
          vocation: "knight",
          ready: true,
          runPreset: null,
          fightPreset: null,
        },
        {
          characterId: 99466,
          name: "<player>",
          level: 290,
          vocation: "sorcerer",
          ready: true,
          runPreset: null,
          fightPreset: null,
        },
        {
          characterId: 99444,
          name: "<player>",
          level: 279,
          vocation: "druid",
          ready: true,
          runPreset: null,
          fightPreset: null,
        },
        /* …6 more */,
      ],
    },
  ],
}
```

### `daily-boss-status`

Seen 26× in 3 views.

```ts
{
  boosted: {
    bossId: "oberon";
    endsInMs: number;
    lootBonusPercent: number;
    killBonus: number;
  };
  bossPoints: number;
  bosses: {
    bossId: string;
    outfitId: number;
    outfitColors?: { head: number; body: number; legs: number; feet: number };
    minLevel: number;
    kills: number;
    killsRequired: number;
    species?: { name: string; kills: number }[];
    locked: "bosses" | "cooldown" | "key" | "kills" | null;
    stars: number;
    classification: number;
    pattern: number;
    loot: {
      itemId: number;
      name: string;
      rarity: "common" | "rare" | "semi-rare" | "uncommon" | "very-rare";
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      imbuementSlots: number;
      slot: string | null;
      attackSkill?: "axe" | "club" | "distance" | "sword";
      classification?: number;
      range?: number;
      elementalDamage?: number;
      elementalType?: "earth" | "energy" | "fire" | "ice";
      imbuable?: { category: string; maxTier: number }[];
      twoHanded?: boolean;
      protection?: {
        earth?: number;
        energy?: number;
        ice?: number;
        fire?: number;
        physical?: number;
        death?: number;
        holy?: number;
        lifedrain?: number;
      };
      charges?: number;
      magicLevelBonus?: number;
      skillBonuses?: {
        club?: number;
        axe?: number;
        distance?: number;
        shielding?: number;
        sword?: number;
      };
      durationMs?: number;
      speedBonus?: number;
      lifeLeech?: number;
      criticalChance?: number;
      criticalExtra?: number;
      regeneration?: { health: number; mana: number };
    }[];
    availableInMs: number | null;
    outfitAddons?: number;
    key?: {
      itemId: number;
      name: string;
      held: number;
      access: boolean;
      trophy: string;
    };
    bossesMissing?: string[];
  }[];
}
```

Example:

```ts
{
  type: "daily-boss-status",
  boosted: {
    bossId: "oberon",
    endsInMs: 35841064,
    lootBonusPercent: 100,
    killBonus: 3,
  },
  bossPoints: 1,
  bosses: [
    {
      bossId: "facelessBane",
      outfitId: 1119,
      outfitColors: { head: 0, body: 2, legs: 95, feet: 97 },
      minLevel: 250,
      kills: 0,
      killsRequired: 2500,
      species: [
        { name: "Ripper Spectre", kills: 2103 },
        { name: "Gazer Spectre", kills: 652 },
        { name: "Burster Spectre", kills: 0 },
      ],
      locked: "kills",
      stars: 0,
      classification: 2,
      pattern: 0,
      loot: [
        {
          itemId: 22516,
          name: "silver token",
          rarity: "uncommon",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 1,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 3035,
          name: "platinum coin",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 10,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 3267,
          name: "dagger",
          rarity: "common",
          attack: 8,
          defense: 6,
          armor: 0,
          weight: 950,
          imbuementSlots: 0,
          slot: "weapon",
          attackSkill: "sword",
          classification: 1,
        },
        /* …34 more */,
      ],
      availableInMs: null,
    },
    {
      bossId: "jaul",
      outfitId: 444,
      minLevel: 150,
      kills: 2541,
      killsRequired: 2500,
      species: [
        { name: "Deepling Scout", kills: 2541 },
        { name: "Deepling Warrior", kills: 2586 },
        { name: "Deepling Spellsinger", kills: 2587 },
        /* …1 more */,
      ],
      locked: "cooldown",
      stars: 0,
      classification: 3,
      pattern: 0,
      loot: [
        {
          itemId: 22516,
          name: "silver token",
          rarity: "uncommon",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 1,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 13991,
          name: "deepling axe",
          rarity: "rare",
          attack: 49,
          defense: 29,
          armor: 0,
          weight: 9100,
          imbuementSlots: 0,
          slot: "weapon",
          attackSkill: "axe",
          classification: 2,
        },
        {
          itemId: 14001,
          name: "ornate mace",
          rarity: "rare",
          attack: 49,
          defense: 24,
          armor: 0,
          weight: 14900,
          imbuementSlots: 2,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          attackSkill: "club",
          classification: 2,
        },
        /* …6 more */,
      ],
      availableInMs: 35841063,
    },
    {
      bossId: "plagueroot",
      outfitId: 1121,
      minLevel: 250,
      kills: 0,
      killsRequired: 2500,
      species: [
        { name: "Insane Siren", kills: 0 },
        { name: "<player>-Broken Harbinger", kills: 0 },
      ],
      locked: "kills",
      stars: 0,
      classification: 3,
      pattern: 0,
      loot: [
        {
          itemId: 22516,
          name: "silver token",
          rarity: "uncommon",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 1,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 3035,
          name: "platinum coin",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 10,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 5892,
          name: "huge chunk of crude iron",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 5000,
          imbuementSlots: 0,
          slot: null,
        },
        /* …53 more */,
      ],
      availableInMs: null,
    },
    /* …34 more */,
  ],
}
```

### `death-film`

Seen 1× in 1 view.

```ts
{
  diedAt: number;
  seed: {
    type: "creature-appear" | "instance-enter";
    instanceId?: string;
    scenarioId?: string;
    ambience?: string;
    terrainId?: string;
    groundItems?: {
      position: { x: number; y: number; z: number };
      item: { uid: number; appearanceId: number };
    }[];
    creature?: {
      id: number;
      kind: "monster" | "player";
      name: string;
      position: { x: number; y: number; z: number };
      direction: "east" | "north" | "south" | "west";
      healthPercent: number;
      outfitId: number;
      outfitColors: { body: number; feet: number; head: number; legs: number };
      mountId?: number;
      speed: number;
      level?: number;
      vocation?: string;
    };
  }[];
  seedAt: number;
  startAt: number;
  endAt: number;
  events: {
    at: number;
    message: {
      type: string;
      statuses?: { id: "haste" | "protector"; remainingMs: number }[];
      health?: number;
      maxHealth?: number;
      mana?: number;
      maxMana?: number;
      healthRegen?: number;
      manaRegen?: number;
      manaShield?: number;
      manaShieldMax?: number;
      manaShieldMs?: number;
      level?: number;
      speed?: number;
      speedBonus?: number;
      speedSpellBonus?: number;
      magicLevel?: number;
      experience?: number;
      experienceNeeded?: number;
      skills?: {
        fist: number;
        club: number;
        sword: number;
        axe: number;
        distance: number;
        shielding: number;
        fishing: number;
      };
      skillProgress?: {
        fist: number;
        club: number;
        sword: number;
        axe: number;
        distance: number;
        shielding: number;
        fishing: number;
      };
      skillProgressNeeded?: {
        fist: number;
        club: number;
        sword: number;
        axe: number;
        distance: number;
        shielding: number;
        fishing: number;
      };
      skillBonuses?: {};
      magicLevelBonus?: number;
      magicProgress?: number;
      magicProgressNeeded?: number;
      capacity?: number;
      levelBonusPercent?: number;
      scrollBonusPercent?: number;
      xpScrollMs?: number;
      guildBonusPercent?: number;
      premiumBonusPercent?: number;
      victoryBonusPercent?: number;
      victoryBlessingEndsAt?: null;
      victoryLootPercent?: number;
      vocation?: "knight";
      combat?: {
        armor: number;
        defense: number;
        attackMin: number;
        attackMax: number;
        weaponAttack: number;
        attackSkill: "sword";
        criticalChance: number;
        criticalExtra: number;
        lifeLeech: number;
        manaLeech: number;
        bestiaryDamage: number;
        onslaughtChance: number;
        ruseChance: number;
        momentumChance: number;
        transcendenceChance: number;
        tierDamagePercent: number;
        protection: { physical: number };
      };
      cooldowns?: {
        attack: number;
        heal: number;
        support: number;
        item: number;
        spells: {
          protector: number;
          haste: number;
          "whirlwind-throw": number;
          "wound-cleansing": number;
          groundshaker: number;
          "front-sweep": number;
          "fierce-berserk": number;
          berserk: number;
          "brutal-strike": number;
          challenge: number;
          annihilation: number;
          "intense-wound-cleansing": number;
        };
      };
      staminaMs?: number;
      staminaDraining?: boolean;
      staminaBonusMs?: number;
      forgeDust?: number;
      forgeDustCap?: number;
      wheelStages?: { green: number; red: number; purple: number; blue: number };
      huntSessionRemainingMs?: string;
      staminaRefillCost?: number;
      staminaRefillGainMs?: number;
      staminaRefillsLeft?: number;
      staminaAutoBuy?: "off";
      slots?: {
        spellId?: string;
        conditions: {
          value: number;
          percent: boolean;
          subject: "area" | "player" | "target";
          operator: string;
          attribute: "health" | "mana" | "targets";
        }[];
        potionId?: "great-health-potion" | "strong-mana-potion" | "ultimate-health-potion";
        enabled?: boolean;
      } | null[];
      managed?: boolean;
      blocked?: unknown[];
      settings?: {
        stance: "defensive";
        movement: "chase";
        keepDistance: number;
        targetStrategy: "nearest";
      };
      leaderId?: number;
      members?: {
        id: number;
        name: string;
        level: number;
        healthPercent: number;
        manaPercent: number;
        vocation: "druid" | "knight" | "paladin" | "sorcerer";
        staminaMinutes: number;
        dps: number;
        damageTotal: number;
        hps: number;
        healTotal: number;
        followsLeader?: boolean;
      }[];
      sharedCosts?: {
        active: boolean;
        offerPending: boolean;
        inHunt: boolean;
        spent: unknown[];
      };
      targetId?: number | null;
      changes?: {
        container: "backpack" | "equipment" | "satchel";
        slot?: "ammo" | "amulet" | "ring";
        item: {
          uid: number;
          itemId: number;
          count: number;
          name: string;
          attack: number;
          defense: number;
          armor: number;
          weight: number;
          slot?: "ammo" | "amulet" | "armor" | "ring" | "weapon";
          equippedItemId?: number;
          protection?: { physical: number };
          duration?: { remainingMs: number; totalMs: number };
          regeneration?: { health: number; mana: number };
          cumulative?: boolean;
          range?: number;
          attackSkill?: string;
          classification?: number;
          imbuementSlots?: number;
          imbuable?: { category: …; maxTier: … }[];
        } | null;
        index?: number;
      }[];
      slotCount?: number;
      satchelCount?: number;
      gold?: number;
      id?: number;
      position?: { x: number; y: number; z: number };
      appearanceId?: number;
      attackerId?: number;
      value?: number;
      effect?: "blood" | "energy" | "magic" | "magic-energy" | "magic-holy" | "magic-ice" | "mana" | "poison";
      critical?: boolean;
      healthPercent?: number;
      kind?: "bolt" | "diamondarrow" | "energy" | "etherealspear" | "smallholy" | "smallice" | "spear" | "spell";
      text?: string;
      spellId?: string;
      from?: { x: number; y: number; z: number };
      to?: { x: number; y: number; z: number };
      durationMs?: number;
      monster?: boolean;
      vital?: "health" | "mana";
      itemId?: number;
      direction?: "east" | "north" | "south" | "west";
      leech?: boolean;
      uid?: number;
      playerId?: number;
      item?: { uid: number; appearanceId: number };
      creature?: {
        id: number;
        kind: "monster";
        name: string;
        position: { x: number; y: number; z: number };
        direction: "east" | "south" | "west";
        healthPercent: number;
        outfitId: number;
        outfitColors: { head: number; body: number; legs: number; feet: number };
        speed: number;
      };
      delayMs?: number;
    };
  }[];
  finalFrame: {
    type: "creature-appear" | "instance-enter";
    instanceId?: string;
    scenarioId?: string;
    ambience?: string;
    terrainId?: string;
    groundItems?: {
      position: { x: number; y: number; z: number };
      item: { uid: number; appearanceId: number };
    }[];
    creature?: {
      id: number;
      kind: "monster" | "player";
      name: string;
      position: { x: number; y: number; z: number };
      direction: "east" | "north" | "south" | "west";
      healthPercent: number;
      outfitId: number;
      outfitColors: { body: number; feet: number; head: number; legs: number };
      mountId?: number;
      speed: number;
      level?: number;
      vocation?: string;
    };
  }[];
  killer: string;
  playerId: number;
}
```

Example:

```ts
{
  type: "death-film",
  diedAt: 1796846159264,
  seed: [
    {
      type: "instance-enter",
      instanceId: "falcon-bastion-hunt-9195",
      scenarioId: "falcon-bastion-hunt",
      ambience: "surface",
      terrainId: "otbm:falcon-bastion-hunt.otbm:8e31db4c469a",
      groundItems: [
        {
          position: { x: 1095, y: 1051, z: 3 },
          item: { uid: 8146913, appearanceId: 28861 },
        },
        {
          position: { x: 1094, y: 1050, z: 3 },
          item: { uid: 8147129, appearanceId: 28621 },
        },
        {
          position: { x: 1094, y: 1052, z: 3 },
          item: { uid: 8147209, appearanceId: 28861 },
        },
        /* …5 more */,
      ],
    },
    {
      type: "creature-appear",
      creature: {
        id: 2355314,
        kind: "player",
        name: "<player>",
        position: { x: 1103, y: 1053, z: 2 },
        direction: "west",
        healthPercent: 93,
        outfitId: 131,
        outfitColors: { body: 0, feet: 0, head: 0, legs: 0 },
        mountId: 387,
        speed: 781,
        level: 193,
        vocation: "knight",
      },
    },
    {
      type: "creature-appear",
      creature: {
        id: 1024133,
        kind: "player",
        name: "<player>",
        position: { x: 1103, y: 1056, z: 2 },
        direction: "west",
        healthPercent: 100,
        outfitId: 128,
        outfitColors: { body: 88, feet: 114, head: 114, legs: 114 },
        mountId: 387,
        speed: 817,
        level: 211,
        vocation: "paladin",
      },
    },
    /* …90 more */,
  ],
  seedAt: 1796846128383,
  startAt: 1796846128383,
  endAt: 1796846159264,
  events: [
    {
      at: 1796846128383,
      message: {
        type: "player-stats",
        statuses: [
          { id: "haste", remainingMs: 13563 },
          { id: "protector", remainingMs: 3563 },
        ],
        health: 2960,
        maxHealth: 3185,
        mana: 708,
        maxMana: 1065,
        healthRegen: 15,
        manaRegen: 5,
        manaShield: 0,
        manaShieldMax: 0,
        manaShieldMs: 0,
        level: 193,
        speed: 781,
        speedBonus: 15,
        speedSpellBonus: 116,
        magicLevel: 10,
        experience: 890671,
        experienceNeeded: 1833700,
        skills: {
          fist: 10,
          club: 10,
          sword: 86,
          axe: 10,
          distance: 10,
          shielding: 91,
          fishing: 10,
        },
        skillProgress: {
          fist: 0,
          club: 0,
          sword: 29261,
          axe: 0,
          distance: 0,
          shielding: 69349,
          fishing: 0,
        },
        skillProgressNeeded: {
          fist: 50,
          club: 50,
          sword: 69954,
          axe: 50,
          distance: 30,
          shielding: 225324,
          fishing: 20,
        },
        skillBonuses: {},
        magicLevelBonus: 0,
        magicProgress: 76394768,
        magicProgressNeeded: 94478400,
        capacity: 402315,
        levelBonusPercent: 0,
        scrollBonusPercent: 0,
        xpScrollMs: 0,
        guildBonusPercent: 3.5,
        premiumBonusPercent: 0,
        victoryBonusPercent: 0,
        victoryBlessingEndsAt: null,
        victoryLootPercent: 0,
        vocation: "knight",
        combat: {
          armor: 35,
          defense: 59,
          attackMin: 90,
          attackMax: 127,
          weaponAttack: 48,
          attackSkill: "sword",
          criticalChance: 1,
          criticalExtra: 7,
          lifeLeech: 0,
          manaLeech: 0.25,
          bestiaryDamage: 0,
          onslaughtChance: 0,
          ruseChance: 0,
          momentumChance: 0,
          transcendenceChance: 0,
          tierDamagePercent: 0,
          protection: { physical: 16.9 },
        },
        cooldowns: {
          attack: 413,
          heal: 763,
          support: 0,
          item: 463,
          spells: {
            protector: 0,
            haste: 0,
            "whirlwind-throw": 0,
            "wound-cleansing": 763,
            groundshaker: 6413,
            "front-sweep": 0,
            "fierce-berserk": 0,
            berserk: 0,
            "brutal-strike": 0,
            challenge: 0,
            annihilation: 0,
            "intense-wound-cleansing": 0,
          },
        },
        staminaMs: 20903765,
        staminaDraining: true,
        staminaBonusMs: 0,
        forgeDust: 216,
        forgeDustCap: 220,
        wheelStages: { green: 0, red: 0, purple: 0, blue: 0 },
        huntSessionRemainingMs: "[redacted, 8 chars]",
        staminaRefillCost: 2725750,
        staminaRefillGainMs: 14400000,
        staminaRefillsLeft: 6,
        staminaAutoBuy: "off",
      },
    },
    {
      at: 1796846128383,
      message: {
        type: "action-bar-update",
        slots: [
          { spellId: "challenge", conditions: [] },
          {
            spellId: "intense-wound-cleansing",
            conditions: [
              {
                value: 25,
                percent: true,
                subject: "player",
                operator: "<=",
                attribute: "health",
              },
            ],
          },
          {
            spellId: "wound-cleansing",
            conditions: [
              {
                value: 95,
                percent: true,
                subject: "player",
                operator: "<=",
                attribute: "health",
              },
            ],
          },
          /* …17 more */,
        ],
        managed: false,
        blocked: [],
      },
    },
    {
      at: 1796846128383,
      message: {
        type: "battle-settings-update",
        settings: {
          stance: "defensive",
          movement: "chase",
          keepDistance: 2,
          targetStrategy: "nearest",
        },
      },
    },
    /* …3852 more */,
  ],
  finalFrame: [
    {
      type: "instance-enter",
      instanceId: "falcon-bastion-hunt-9195",
      scenarioId: "falcon-bastion-hunt",
      ambience: "surface",
      terrainId: "otbm:falcon-bastion-hunt.otbm:8e31db4c469a",
      groundItems: [
        {
          position: { x: 1102, y: 1052, z: 2 },
          item: { uid: 8147959, appearanceId: 28861 },
        },
        {
          position: { x: 1102, y: 1052, z: 2 },
          item: { uid: 8148099, appearanceId: 28861 },
        },
        {
          position: { x: 1102, y: 1054, z: 2 },
          item: { uid: 8148128, appearanceId: 28861 },
        },
        /* …6 more */,
      ],
    },
    {
      type: "creature-appear",
      creature: {
        id: 1024133,
        kind: "player",
        name: "<player>",
        position: { x: 1107, y: 1046, z: 3 },
        direction: "south",
        healthPercent: 100,
        outfitId: 128,
        outfitColors: { body: 88, feet: 114, head: 114, legs: 114 },
        mountId: 387,
        speed: 817,
        level: 211,
        vocation: "paladin",
      },
    },
    {
      type: "creature-appear",
      creature: {
        id: 1024145,
        kind: "player",
        name: "<player>",
        position: { x: 1108, y: 1046, z: 3 },
        direction: "west",
        healthPercent: 100,
        outfitId: 130,
        outfitColors: { body: 82, feet: 114, head: 114, legs: 114 },
        mountId: 387,
        speed: 934,
        level: 196,
        vocation: "druid",
      },
    },
    /* …86 more */,
  ],
  killer: "<player> Knight",
  playerId: 2355314,
}
```

### `death-film-offer`

Seen 16× in 5 views.

```ts
{
  diedAt: number;
  watched: boolean;
  killer: string;
  penalty: {
    freeBless: boolean;
    lostItems: unknown[];
    lostLevels: number;
    blessingsSpent: number;
    lostExperience: number;
  };
  hasFilm: boolean;
}
```

Example:

```ts
{
  type: "death-film-offer",
  diedAt: 1796842930009,
  watched: true,
  killer: "Eye of the Seven",
  penalty: {
    freeBless: false,
    lostItems: [],
    lostLevels: 2,
    blessingsSpent: 5,
    lostExperience: 2723763,
  },
  hasFilm: true,
}
```

### `death-history`

Seen 11× in 2 views.

```ts
{
  entries: {
    hits: { at: number; amount: number; source: string }[];
    where?: string;
    diedAt: number;
    killer: string;
    blessings: ("embrace-of-tibia" | "fire-of-the-suns" | "spark-of-the-phoenix" | "spiritual-shielding" | "wisdom-of-solitude")[];
    freeBless: boolean;
    lostItems: unknown[];
    levelAfter: number;
    magicAfter: number;
    skillsLost: {
      after: number;
      skill: "distance" | "shielding" | "sword";
      before: number;
    }[];
    levelBefore: number;
    magicBefore: number;
    experienceAfter: number;
    experienceBefore: number;
  }[];
  hasFilm: boolean;
}
```

Example:

```ts
{
  type: "death-history",
  entries: [
    {
      hits: [
        { at: 1796846157258, amount: 301, source: "<player> Paladin" },
        { at: 1796846157258, amount: 396, source: "<player> Knight" },
        { at: 1796846157258, amount: 204, source: "<player> Paladin" },
        /* …17 more */,
      ],
      where: "<player> Bastion",
      diedAt: 1796846159264,
      killer: "<player> Knight",
      blessings: [
        "wisdom-of-solitude",
        "spark-of-the-phoenix",
        "fire-of-the-suns",
        /* …2 more */,
      ],
      freeBless: false,
      lostItems: [],
      levelAfter: 192,
      magicAfter: 10,
      skillsLost: [],
      levelBefore: 193,
      magicBefore: 10,
      experienceAfter: 114425053,
      experienceBefore: 117070740,
    },
    {
      hits: [
        { at: 1796844023656, amount: 242, source: "<player> Paladin" },
        { at: 1796844023656, amount: 47, source: "<player> Paladin" },
        { at: 1796844023656, amount: 330, source: "<player> Paladin" },
        /* …17 more */,
      ],
      where: "<player> Bastion",
      diedAt: 1796844025659,
      killer: "<player> Paladin",
      blessings: [
        "wisdom-of-solitude",
        "spark-of-the-phoenix",
        "fire-of-the-suns",
        /* …2 more */,
      ],
      freeBless: false,
      lostItems: [],
      levelAfter: 193,
      magicAfter: 10,
      skillsLost: [],
      levelBefore: 194,
      magicBefore: 10,
      experienceAfter: 116901826,
      experienceBefore: 119586363,
    },
    {
      hits: [
        { at: 1796737877193, amount: 1272, source: "Jaul" },
        { at: 1796737878358, amount: 322, source: "Jaul" },
        { at: 1796737882194, amount: 864, source: "Jaul" },
        /* …17 more */,
      ],
      diedAt: 1796737902544,
      killer: "Jaul",
      blessings: [
        "wisdom-of-solitude",
        "spark-of-the-phoenix",
        "fire-of-the-suns",
        /* …2 more */,
      ],
      freeBless: false,
      lostItems: [],
      levelAfter: 167,
      magicAfter: 10,
      skillsLost: [],
      levelBefore: 168,
      magicBefore: 10,
      experienceAfter: 75607129,
      experienceBefore: 77398566,
    },
    /* …6 more */,
  ],
  hasFilm: true,
}
```

### `depot-update`

Seen 11× in 1 view.

```ts
{
  slots: {
    uid: number;
    itemId: number;
    count: number;
    cumulative?: boolean;
    name: string;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    speedBonus?: number;
    slot?: "ammo" | "boots" | "weapon";
    classification?: number;
    imbuementSlots?: number;
    imbuable?: {
      category: "critical-hit" | "elemental-damage" | "life-leech" | "mana-leech" | "skill-sword" | "speed";
      maxTier: number;
    }[];
    twoHanded?: boolean;
    attackSkill?: "sword";
  } | null[];
  sortCategories: unknown[];
  sortReadyInMs: number;
}
```

Example:

```ts
{
  type: "depot-update",
  slots: [
    {
      uid: 1976961,
      itemId: 21194,
      count: 9,
      cumulative: true,
      name: "slime heart",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 180,
    },
    {
      uid: 1976962,
      itemId: 9647,
      count: 2,
      cumulative: true,
      name: "demonic skeletal hand",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 132,
    },
    {
      uid: 1976973,
      itemId: 18994,
      count: 21,
      cumulative: true,
      name: "elven hoof",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 229,
    },
    /* …37 more */,
  ],
  sortCategories: [],
  sortReadyInMs: 0,
}
```

### `experience-gain`

Seen 3969× in 5 views.

```ts
{ playerId: number; value: number }
```

Example:

```ts
{ type: "experience-gain", playerId: 748655, value: 1885 }
```

### `forge-dust-gained`

Seen 8× in 4 views.

```ts
{ amount: number }
```

Example:

```ts
{ type: "forge-dust-gained", amount: 4 }
```

### `gear-rules`

Seen 16× in 5 views.

```ts
{
  rules: {
    helmet: unknown[];
    weapon: {
      itemId: number;
      conditions?: {
        subject: string;
        attribute: string;
        operator: string;
        value: number;
        percent: boolean;
      }[];
    }[];
    armor: unknown[];
    legs: unknown[];
    boots: { itemId: number; places?: "boss:jaul"[] }[];
    shield: unknown[];
  };
}
```

Example:

```ts
{
  type: "gear-rules",
  rules: {
    helmet: [],
    weapon: [
      {
        itemId: 22867,
        conditions: [
          {
            subject: "area",
            attribute: "targets",
            operator: "=",
            value: 1,
            percent: false,
          },
        ],
      },
      { itemId: 27455 },
    ],
    armor: [],
    legs: [],
    boots: [{ itemId: 6529, places: ["boss:jaul"] }, { itemId: 16112 }],
    shield: [],
  },
}
```

### `ground-item-appear`

Seen 1639× in 5 views.

```ts
{
  position: { x: number; y: number; z: number };
  item: { uid: number; appearanceId: number };
}
```

Example:

```ts
{
  type: "ground-item-appear",
  position: { x: 1055, y: 1020, z: 10 },
  item: { uid: 6646802, appearanceId: 15872 },
}
```

### `ground-item-disappear`

Seen 1628× in 5 views.

```ts
{ uid: number }
```

Example:

```ts
{ type: "ground-item-disappear", uid: 6645926 }
```

### `guild-directory`

Seen 2× in 1 view.

```ts
{
  page: number;
  openOnly: boolean;
  pageCount: number;
  entries: {
    rank: number;
    name: string;
    points: number;
    memberCount: number;
    memberCap: number;
    leaderName: string;
    recruiting: boolean;
  }[];
}
```

Example:

```ts
{
  type: "guild-directory",
  page: 0,
  openOnly: false,
  pageCount: 20,
  entries: [
    {
      rank: 1,
      name: "<text, 7 chars>",
      points: 1718,
      memberCount: 30,
      memberCap: 30,
      leaderName: "<player>",
      recruiting: false,
    },
    {
      rank: 2,
      name: "<text, 7 chars>",
      points: 1710,
      memberCount: 33,
      memberCap: 33,
      leaderName: "<player>",
      recruiting: false,
    },
    {
      rank: 3,
      name: "<text, 10 chars>",
      points: 1710,
      memberCount: 25,
      memberCap: 25,
      leaderName: "<player>",
      recruiting: false,
    },
    /* …7 more */,
  ],
}
```

### `guild-expeditions`

Seen 300× in 4 views.

```ts
{
  expeditions: {
    periodKey: string;
    endsAtMs: number;
    entries: {
      objectiveId: "kill:minotaurs" | "kill:restless-dead" | "kill:woodland-folk";
      familyId: "minotaurs" | "restless-dead" | "woodland-folk";
      label: string;
      tier: number;
      quota: number;
      progress: number;
      milestonesPaid: number;
    }[];
  };
}
```

Example:

```ts
{
  type: "guild-expeditions",
  expeditions: {
    periodKey: "2026-12-13",
    endsAtMs: 1797217200000,
    entries: [
      {
        objectiveId: "kill:minotaurs",
        familyId: "minotaurs",
        label: "Minotaurs",
        tier: 1,
        quota: 1200,
        progress: 1200,
        milestonesPaid: 3,
      },
      {
        objectiveId: "kill:restless-dead",
        familyId: "restless-dead",
        label: "Restless Dead",
        tier: 1,
        quota: 1200,
        progress: 1200,
        milestonesPaid: 3,
      },
      {
        objectiveId: "kill:woodland-folk",
        familyId: "woodland-folk",
        label: "Woodland Folk",
        tier: 1,
        quota: 1200,
        progress: 1200,
        milestonesPaid: 3,
      },
    ],
  },
}
```

### `guild-info`

Seen 202× in 5 views.

```ts
{
  guild: {
    id: "de785aeb-f7a6-4eb3-b085-31364056ea13";
    name: string;
    motd: string;
    emblemId: number;
    emblemColorA: number;
    emblemColorB: number;
    memberCap: number;
    points: number;
    slotGold: number;
    rankTitles: string[];
    yourRankLevel: number;
    members: {
      name: string;
      rankLevel: number;
      online: boolean;
      level: number;
      vocation: "druid" | "knight" | "paladin" | "sorcerer";
      joinedAtMs: number;
      expeditionContribution: number;
      donatedGold: number;
      bankContribution: number;
      lastSeenAt?: number;
    }[];
    expeditions: {
      periodKey: string;
      endsAtMs: number;
      entries: {
        objectiveId: "kill:minotaurs" | "kill:restless-dead" | "kill:woodland-folk";
        familyId: "minotaurs" | "restless-dead" | "woodland-folk";
        label: string;
        tier: number;
        quota: number;
        progress: number;
        milestonesPaid: number;
      }[];
    };
    recruitment: {
      open: boolean;
      minLevel: number;
      vocations: unknown[];
      note: string;
      autoAccept: boolean;
    };
    offerings: {
      dayKey: string;
      endsAtMs: number;
      altars: {
        slot: number;
        items: unknown[];
        drawKey: string;
        rerolls: number;
        itemRerolls: number[];
        rerollsToday: number;
        itemRerollsToday: number[];
        active: null;
        offeredPerkId: "bulwark" | "fury" | "siphon";
        offeredItems: { itemId: number; goal: number }[];
      }[];
      unlocked: number;
    };
    bank: { gold: number; items: { itemId: number; amount: number }[] };
    altar: {
      stock: {
        itemId: number;
        name: string;
        band: "common" | "semi-rare" | "uncommon";
        owned: number;
      }[];
      holdings: {
        itemId: number;
        name: string;
        band: "common" | "rare" | "semi-rare" | "uncommon";
        amount: number;
        owned: number;
        askedBy: number[];
      }[];
      activationPrice: number;
      unlocked: number;
      unlockPrice: number;
      altars: {
        slot: number;
        items: {
          itemId: number;
          name: string;
          band: "rare" | "semi-rare" | "uncommon";
          goal: number;
          progress: number;
          bank: number;
          owned: number;
          rerollPrice: number;
        }[];
        offeredPerkId: "bulwark" | "fury" | "siphon";
        offeredValue: number;
        rerollPrice: number;
        activeValue: null;
      }[];
    };
    applications?: unknown[];
  };
}
```

Example:

```ts
{
  type: "guild-info",
  guild: {
    id: "de785aeb-f7a6-4eb3-b085-31364056ea13",
    name: "<text, 13 chars>",
    motd: "<text, 0 chars>",
    emblemId: 0,
    emblemColorA: 0,
    emblemColorB: 0,
    memberCap: 9,
    points: 120,
    slotGold: 1500000,
    rankTitles: ["<text, 3 chars>", "<text, 6 chars>", "<text, 9 chars>"],
    yourRankLevel: 2,
    members: [
      {
        name: "<text, 6 chars>",
        rankLevel: 2,
        online: true,
        level: 264,
        vocation: "paladin",
        joinedAtMs: 1796563528914,
        expeditionContribution: 5800,
        donatedGold: 364500,
        bankContribution: 10029,
      },
      {
        name: "<text, 8 chars>",
        rankLevel: 0,
        online: true,
        level: 253,
        vocation: "sorcerer",
        joinedAtMs: 1796563593604,
        expeditionContribution: 5853,
        donatedGold: 312500,
        bankContribution: 8037,
      },
      {
        name: "<text, 4 chars>",
        rankLevel: 0,
        online: true,
        level: 254,
        vocation: "druid",
        joinedAtMs: 1796563590582,
        expeditionContribution: 5913,
        donatedGold: 444500,
        bankContribution: 7798,
      },
      /* …5 more */,
    ],
    expeditions: {
      periodKey: "2026-12-13",
      endsAtMs: 1797217200000,
      entries: [
        {
          objectiveId: "kill:minotaurs",
          familyId: "minotaurs",
          label: "Minotaurs",
          tier: 1,
          quota: 1200,
          progress: 1200,
          milestonesPaid: 3,
        },
        {
          objectiveId: "kill:restless-dead",
          familyId: "restless-dead",
          label: "Restless Dead",
          tier: 1,
          quota: 1200,
          progress: 1200,
          milestonesPaid: 3,
        },
        {
          objectiveId: "kill:woodland-folk",
          familyId: "woodland-folk",
          label: "Woodland Folk",
          tier: 1,
          quota: 1200,
          progress: 1200,
          milestonesPaid: 3,
        },
      ],
    },
    recruitment: {
      open: false,
      minLevel: 1,
      vocations: [],
      note: "<text, 0 chars>",
      autoAccept: false,
    },
    applications: [],
    offerings: {
      dayKey: "2026-12-13",
      endsAtMs: 1797217200000,
      altars: [
        {
          slot: 0,
          items: [],
          drawKey: "0",
          rerolls: 0,
          itemRerolls: [0, 0, 0],
          rerollsToday: 0,
          itemRerollsToday: [0, 0, 0],
          active: null,
          offeredPerkId: "siphon",
          offeredItems: [
            { itemId: 24938, goal: 500 },
            { itemId: 10299, goal: 510 },
            { itemId: 34160, goal: 410 },
          ],
        },
        {
          slot: 1,
          items: [],
          drawKey: "0",
          rerolls: 0,
          itemRerolls: [0, 0, 0],
          rerollsToday: 0,
          itemRerollsToday: [0, 0, 0],
          active: null,
          offeredPerkId: "bulwark",
          offeredItems: [
            { itemId: 14010, goal: 630 },
            { itemId: 11673, goal: 140 },
            { itemId: 10276, goal: 1000 },
          ],
        },
        {
          slot: 2,
          items: [],
          drawKey: "0",
          rerolls: 0,
          itemRerolls: [0, 0, 0],
          rerollsToday: 0,
          itemRerollsToday: [0, 0, 0],
          active: null,
          offeredPerkId: "fury",
          offeredItems: [
            { itemId: 28566, goal: 430 },
            { itemId: 28567, goal: 430 },
            { itemId: 10280, goal: 25 },
          ],
        },
      ],
      unlocked: 1,
    },
    bank: {
      gold: 0,
      items: [
        { itemId: 647, amount: 3 },
        { itemId: 3492, amount: 316 },
        { itemId: 5876, amount: 94 },
        /* …61 more */,
      ],
    },
    altar: {
      stock: [
        { itemId: 16138, name: "<text, 18 chars>", band: "uncommon", owned: 50 },
        { itemId: 6499, name: "<text, 15 chars>", band: "common", owned: 34 },
        { itemId: 12600, name: "<text, 4 chars>", band: "uncommon", owned: 27 },
        /* …13 more */,
      ],
      holdings: [
        {
          itemId: 6098,
          name: "<text, 9 chars>",
          band: "rare",
          amount: 1,
          owned: 0,
          askedBy: [],
        },
        {
          itemId: 28822,
          name: "<text, 20 chars>",
          band: "semi-rare",
          amount: 332,
          owned: 0,
          askedBy: [],
        },
        {
          itemId: 28823,
          name: "<text, 12 chars>",
          band: "semi-rare",
          amount: 304,
          owned: 0,
          askedBy: [],
        },
        /* …61 more */,
      ],
      activationPrice: 3600000,
      unlocked: 1,
      unlockPrice: 100000000,
      altars: [
        {
          slot: 0,
          items: [
            {
              itemId: 24938,
              name: "<text, 13 chars>",
              band: "uncommon",
              goal: 500,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
            {
              itemId: 10299,
              name: "<text, 10 chars>",
              band: "uncommon",
              goal: 510,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
            {
              itemId: 34160,
              name: "<text, 10 chars>",
              band: "uncommon",
              goal: 410,
              progress: 0,
              bank: 23,
              owned: 0,
              rerollPrice: 0,
            },
          ],
          offeredPerkId: "siphon",
          offeredValue: 1,
          rerollPrice: 0,
          activeValue: null,
        },
        {
          slot: 1,
          items: [
            {
              itemId: 14010,
              name: "<text, 26 chars>",
              band: "uncommon",
              goal: 630,
              progress: 0,
              bank: 12,
              owned: 0,
              rerollPrice: 0,
            },
            {
              itemId: 11673,
              name: "<text, 19 chars>",
              band: "semi-rare",
              goal: 140,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
            {
              itemId: 10276,
              name: "<text, 23 chars>",
              band: "uncommon",
              goal: 1000,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
          ],
          offeredPerkId: "bulwark",
          offeredValue: 2,
          rerollPrice: 0,
          activeValue: null,
        },
        {
          slot: 2,
          items: [
            {
              itemId: 28566,
              name: "<text, 15 chars>",
              band: "uncommon",
              goal: 430,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
            {
              itemId: 28567,
              name: "<text, 5 chars>",
              band: "uncommon",
              goal: 430,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
            {
              itemId: 10280,
              name: "<text, 9 chars>",
              band: "rare",
              goal: 25,
              progress: 0,
              bank: 0,
              owned: 0,
              rerollPrice: 0,
            },
          ],
          offeredPerkId: "fury",
          offeredValue: 2,
          rerollPrice: 0,
          activeValue: null,
        },
      ],
    },
  },
}
```

### `guild-member-status`

Seen 6× in 3 views.

```ts
{ name: string; online: boolean; level: number; lastSeenAt?: number }
```

Example:

```ts
{
  type: "guild-member-status",
  name: "<text, 8 chars>",
  online: false,
  level: 256,
  lastSeenAt: 1797190559765,
}
```

### `guild-my-applications`

Seen 1× in 1 view.

```ts
{ entries: unknown[] }
```

Example:

```ts
{ type: "guild-my-applications", entries: [] }
```

### `hunt-analyzer-session`

Seen 34× in 5 views.

```ts
{ startedAt: number; durationMs: number }
```

Example:

```ts
{
  type: "hunt-analyzer-session",
  startedAt: 1797181366383,
  durationMs: 0,
}
```

### `hunt-catalog`

Seen 22× in 5 views.

```ts
{
  hunts: {
    id: string;
    name: string;
    description: string;
    monsters: {
      name: string;
      outfitId: number;
      bestiaryId: string;
      elements?: {
        earth?: number;
        ice?: number;
        holy?: number;
        death?: number;
        fire?: number;
        energy?: number;
        lifedrain?: number;
        physical?: number;
      };
      outfitColors?: { head: number; body: number; legs: number; feet: number };
    }[];
    tiers: {
      name: string;
      monsterCount: number;
      monsterIndexes: number[];
      loot: {
        index: number;
        rarity: "common" | "rare" | "semi-rare" | "uncommon" | "very-rare";
      }[];
    }[];
    loot: {
      itemId: number;
      name: string;
      rarity: "common" | "rare" | "semi-rare" | "uncommon" | "very-rare";
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      imbuementSlots: number;
      slot: string | null;
      protection?: {
        earth?: number;
        manadrain?: number;
        fire?: number;
        physical?: number;
        energy?: number;
        ice?: number;
        holy?: number;
        death?: number;
        lifedrain?: number;
      };
      charges?: number;
      attackSkill?: "axe" | "club" | "distance" | "sword";
      classification?: number;
      range?: number;
      imbuable?: { category: string; maxTier: number }[];
      durationMs?: number;
      regeneration?: { health: number; mana: number };
      twoHanded?: boolean;
      speedBonus?: number;
      skillBonuses?: {
        fist?: number;
        club?: number;
        sword?: number;
        distance?: number;
        axe?: number;
        shielding?: number;
      };
      elementalDamage?: number;
      elementalType?: "earth" | "fire" | "ice";
      magicLevelBonus?: number;
    }[];
    bests?: {
      solo?: { balancePerHour: number; experiencePerHour: number };
      party?: { balancePerHour: number; experiencePerHour: number };
    };
    portrait?: number;
  }[];
}
```

Example:

```ts
{
  type: "hunt-catalog",
  hunts: [
    {
      id: "rat-hunt",
      name: "Rat Cellars",
      description: "Damp cellars full of rats. The classic first hunt.",
      monsters: [
        {
          name: "Rat",
          outfitId: 21,
          bestiaryId: "rat",
          elements: { earth: 20, ice: -10, holy: 20, death: -10 },
        },
      ],
      tiers: [
        {
          name: "Cautious",
          monsterCount: 2,
          monsterIndexes: [0],
          loot: [{ index: 0, rarity: "common" }, { index: 1, rarity: "common" }],
        },
        {
          name: "Bold",
          monsterCount: 5,
          monsterIndexes: [0],
          loot: [{ index: 0, rarity: "common" }, { index: 1, rarity: "common" }],
        },
        {
          name: "Reckless",
          monsterCount: 8,
          monsterIndexes: [0],
          loot: [{ index: 0, rarity: "common" }, { index: 1, rarity: "common" }],
        },
      ],
      loot: [
        {
          itemId: 3031,
          name: "gold coin",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 10,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 3607,
          name: "cheese",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 400,
          imbuementSlots: 0,
          slot: null,
        },
      ],
    },
    {
      id: "spider-hunt",
      name: "Spider Nest",
      description: "Spiders in numbers, fast and poor in loot.",
      monsters: [
        {
          name: "Spider",
          outfitId: 30,
          bestiaryId: "spider",
          elements: { fire: -20 },
        },
      ],
      tiers: [
        {
          name: "Cautious",
          monsterCount: 2,
          monsterIndexes: [0],
          loot: [{ index: 0, rarity: "common" }, { index: 1, rarity: "rare" }],
        },
        {
          name: "Bold",
          monsterCount: 5,
          monsterIndexes: [0],
          loot: [{ index: 0, rarity: "common" }, { index: 1, rarity: "rare" }],
        },
        {
          name: "Reckless",
          monsterCount: 8,
          monsterIndexes: [0],
          loot: [{ index: 0, rarity: "common" }, { index: 1, rarity: "rare" }],
        },
      ],
      loot: [
        {
          itemId: 3031,
          name: "gold coin",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 10,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 8031,
          name: "spider fangs",
          rarity: "rare",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 50,
          imbuementSlots: 0,
          slot: null,
        },
      ],
    },
    {
      id: "troll-hunt",
      name: "Troll Hills",
      description: "Slow, dim trolls that hoard whatever they grab.",
      monsters: [
        {
          name: "Troll",
          outfitId: 15,
          bestiaryId: "troll",
          elements: { energy: 20, earth: -10, holy: 10, death: -10 },
        },
      ],
      tiers: [
        {
          name: "Cautious",
          monsterCount: 2,
          monsterIndexes: [0],
          loot: [
            { index: 0, rarity: "uncommon" },
            { index: 1, rarity: "common" },
            { index: 2, rarity: "very-rare" },
            /* …9 more */,
          ],
        },
        {
          name: "Bold",
          monsterCount: 5,
          monsterIndexes: [0],
          loot: [
            { index: 0, rarity: "uncommon" },
            { index: 1, rarity: "common" },
            { index: 2, rarity: "very-rare" },
            /* …9 more */,
          ],
        },
        {
          name: "Reckless",
          monsterCount: 8,
          monsterIndexes: [0],
          loot: [
            { index: 0, rarity: "uncommon" },
            { index: 1, rarity: "common" },
            { index: 2, rarity: "very-rare" },
            /* …9 more */,
          ],
        },
      ],
      loot: [
        {
          itemId: 3003,
          name: "rope",
          rarity: "uncommon",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 1800,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 3031,
          name: "gold coin",
          rarity: "common",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 10,
          imbuementSlots: 0,
          slot: null,
        },
        {
          itemId: 3054,
          name: "silver amulet",
          rarity: "very-rare",
          attack: 0,
          defense: 0,
          armor: 0,
          weight: 500,
          imbuementSlots: 0,
          slot: "amulet",
          protection: { earth: 10 },
          charges: 200,
        },
        /* …9 more */,
      ],
      bests: { solo: { balancePerHour: 3389, experiencePerHour: 38370 } },
    },
    /* …108 more */,
  ],
}
```

### `hunt-exit-rules`

Seen 16× in 5 views.

```ts
{
  rules: {
    outOfGold: boolean;
    outOfCapacity: boolean;
    partyMemberLeaves: boolean;
    bossGiveUpOnLeave: boolean;
    bossGiveUpOnDeath: boolean;
    goldFloor: null;
  };
}
```

Example:

```ts
{
  type: "hunt-exit-rules",
  rules: {
    outOfGold: true,
    outOfCapacity: true,
    partyMemberLeaves: true,
    bossGiveUpOnLeave: false,
    bossGiveUpOnDeath: false,
    goldFloor: null,
  },
}
```

### `hunt-favorites`

Seen 16× in 5 views.

```ts
{
  huntIds: ("asura-hunt" | "demon-hunt" | "draken-walls-hunt" | "falcon-bastion-hunt" | "falcon-hunt" | "grim-reaper-hunt" | "werelion-hunt")[];
}
```

Example:

```ts
{
  type: "hunt-favorites",
  huntIds: ["draken-walls-hunt", "asura-hunt", "demon-hunt", /* …4 more */],
}
```

### `hunt-leave-pending`

Seen 24× in 5 views.

```ts
{ remainingMs: number }
```

Example:

```ts
{ type: "hunt-leave-pending", remainingMs: 5000 }
```

### `hunt-pending`

Seen 63× in 5 views.

```ts
{
  hunt: { huntId: "falcon-bastion-hunt" | "warzone-1-hunt"; tier: number } | null;
  arenaId?: null;
}
```

Example:

```ts
{
  type: "hunt-pending",
  hunt: { huntId: "warzone-1-hunt", tier: 2 },
  arenaId: null,
}
```

### `hunt-quick-sell-state`

Seen 32× in 5 views.

```ts
{
  remainingMs: number;
  previewMs: number;
  previewTrigger: "timer";
  timerMs: number;
}
```

Example:

```ts
{
  type: "hunt-quick-sell-state",
  remainingMs: 3599998,
  previewMs: 0,
  previewTrigger: "timer",
  timerMs: 0,
}
```

### `hunt-route`

Seen 16× in 5 views.

```ts
{ stops: unknown[]; active: null }
```

Example:

```ts
{ type: "hunt-route", stops: [], active: null }
```

### `hunt-route-run`

Seen 16× in 5 views.

```ts
{ run: null }
```

Example:

```ts
{ type: "hunt-route-run", run: null }
```

### `hunt-sell-rules`

Seen 16× in 5 views.

```ts
{ rules: { onCapacityFull: boolean; everyHalfHour: boolean } }
```

Example:

```ts
{
  type: "hunt-sell-rules",
  rules: { onCapacityFull: true, everyHalfHour: false },
}
```

### `hunt-team-invite-cancelled`

Seen 28× in 4 views.

```ts
{}
```

Example:

```ts
{ type: "hunt-team-invite-cancelled" }
```

### `hunt-team-invited`

Seen 208× in 4 views.

```ts
{
  leaderName: string;
  huntId: "falcon-bastion-hunt" | "warzone-1-hunt" | "werelion-hunt";
  tier: number;
  members: {
    name: string;
    level: number;
    vocation: "druid" | "knight" | "paladin" | "sorcerer";
    accepted: boolean;
    arrived: boolean;
    leader: boolean;
  }[];
  canAnswer: boolean;
  youAccepted: boolean;
  youLead: boolean;
  changing?: boolean;
}
```

Example:

```ts
{
  type: "hunt-team-invited",
  leaderName: "<player>",
  huntId: "werelion-hunt",
  tier: 0,
  members: [
    {
      name: "<player>",
      level: 252,
      vocation: "knight",
      accepted: true,
      arrived: false,
      leader: true,
    },
    {
      name: "<player>",
      level: 264,
      vocation: "paladin",
      accepted: false,
      arrived: false,
      leader: false,
    },
    {
      name: "<player>",
      level: 253,
      vocation: "sorcerer",
      accepted: false,
      arrived: false,
      leader: false,
    },
    /* …1 more */,
  ],
  canAnswer: true,
  youAccepted: false,
  youLead: false,
  changing: true,
}
```

### `idle-training`

Seen 16× in 5 views.

```ts
{ enabled: boolean; offlineSkill: string | null }
```

Example:

```ts
{ type: "idle-training", enabled: true, offlineSkill: "distance" }
```

### `ignore-list`

Seen 18× in 5 views.

```ts
{ names: string[] }
```

Example:

```ts
{ type: "ignore-list", names: ["<player>"] }
```

### `imbuement-materials`

Seen 16× in 5 views.

```ts
{ items: number[] }
```

Example:

```ts
{
  type: "imbuement-materials",
  items: [9636, 5920, 5954, /* …66 more */],
}
```

### `instance-enter`

Seen 67× in 5 views.

```ts
{
  instanceId: "city-global" | "falcon-bastion-hunt-4418" | "falcon-bastion-hunt-4445" | "warzone-1-hunt-2748" | "warzone-1-hunt-3139" | "warzone-1-hunt-3926" | "warzone-1-hunt-4094" | "werelion-hunt-2687";
  scenarioId: "falcon-bastion-hunt" | "main-city" | "warzone-1-hunt" | "werelion-hunt";
  ambience: "surface";
  terrainId: string;
  groundItems: {
    position: { x: number; y: number; z: number };
    item: { uid: number; appearanceId: number };
  }[];
}
```

Example:

```ts
{
  type: "instance-enter",
  instanceId: "warzone-1-hunt-4094",
  scenarioId: "warzone-1-hunt",
  ambience: "surface",
  terrainId: "otbm:warzone-1.otbm:8b375e24beea",
  groundItems: [
    {
      position: { x: 1071, y: 1092, z: 10 },
      item: { uid: 7019766, appearanceId: 15865 },
    },
    {
      position: { x: 1070, y: 1092, z: 10 },
      item: { uid: 7019803, appearanceId: 15865 },
    },
    {
      position: { x: 1070, y: 1093, z: 10 },
      item: { uid: 7019834, appearanceId: 16083 },
    },
    /* …17 more */,
  ],
}
```

### `inventory-delta`

Seen 2449× in 5 views.

```ts
{
  changes: {
    container: "backpack" | "equipment" | "satchel";
    slot?: "ammo" | "amulet" | "ring" | "weapon";
    item: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot?: "ammo" | "amulet" | "armor" | "boots" | "legs" | "ring" | "weapon";
      equippedItemId?: number;
      regeneration?: { health: number; mana: number };
      duration?: { remainingMs: number; totalMs: number };
      cumulative?: boolean;
      twoHanded?: boolean;
      attackSkill?: "axe" | "club" | "distance";
      classification?: number;
      range?: number;
      ammoType?: "arrow" | "bolt";
      imbuementSlots?: number;
      imbuable?: { category: string; maxTier: number }[];
      sellLocked?: boolean;
      protection?: { physical?: number; death?: number; earth?: number; fire?: number };
      charges?: number;
      chargesTotal?: number;
      speedBonus?: number;
      piles?: boolean;
      magicLevelBonus?: number;
    } | null;
    index?: number;
  }[];
  slotCount: number;
  satchelCount: number;
  gold: number;
}
```

Example:

```ts
{
  type: "inventory-delta",
  changes: [
    {
      container: "backpack",
      index: 0,
      item: {
        uid: 2041262,
        itemId: 3053,
        count: 2,
        piles: true,
        name: "time ring",
        attack: 0,
        defense: 0,
        armor: 0,
        weight: 90,
        speedBonus: 30,
        slot: "ring",
        equippedItemId: 3090,
        duration: { remainingMs: 600000, totalMs: 600000 },
      },
    },
    {
      container: "backpack",
      index: 1,
      item: {
        uid: 2378836,
        itemId: 3033,
        count: 1,
        cumulative: true,
        name: "small amethyst",
        attack: 0,
        defense: 0,
        armor: 0,
        weight: 10,
      },
    },
    {
      container: "backpack",
      index: 2,
      item: {
        uid: 2380079,
        itemId: 3032,
        count: 1,
        cumulative: true,
        name: "small emerald",
        attack: 0,
        defense: 0,
        armor: 0,
        weight: 10,
      },
    },
    /* …14 more */,
  ],
  slotCount: 20,
  satchelCount: 15,
  gold: 3395657,
}
```

### `item-requirements`

Seen 16× in 5 views.

```ts
{
  items: {
    itemId: number;
    level?: number;
    vocations?: ("druid" | "knight" | "paladin" | "sorcerer")[];
  }[];
}
```

Example:

```ts
{
  type: "item-requirements",
  items: [
    { itemId: 661, level: 50 },
    { itemId: 662, level: 60 },
    { itemId: 663, level: 35, vocations: ["knight"] },
    /* …742 more */,
  ],
}
```

### `item-values`

Seen 164× in 5 views.

```ts
{ auction: number[][]; npc?: number[][] }
```

Example:

```ts
{
  type: "item-values",
  npc: [[266, 15], [236, 35], [239, 68], /* …1075 more */],
  auction: [[647, 500], [649, 450], [675, 2750], /* …1010 more */],
}
```

### `jewel-rules`

Seen 16× in 5 views.

```ts
{
  rules: {
    ring: {
      itemId: number;
      places?: "boss:jaul"[];
      conditions?: {
        subject: "area" | "player";
        attribute: "mana" | "targets";
        operator: string;
        value: number;
        percent: boolean;
      }[];
    }[];
    amulet: {
      itemId: number;
      enabled?: boolean;
      conditions?: {
        subject: "area" | "player";
        attribute: "attackers" | "health";
        operator: string;
        value: number;
        percent: boolean;
      }[];
      places?: ("boss" | "boss:jaul")[];
    }[];
  };
}
```

Example:

```ts
{
  type: "jewel-rules",
  rules: {
    ring: [
      { itemId: 3048, places: ["boss:jaul"] },
      {
        itemId: 3098,
        conditions: [
          {
            subject: "player",
            attribute: "mana",
            operator: "<=",
            value: 60,
            percent: true,
          },
        ],
      },
      {
        itemId: 3052,
        conditions: [
          {
            subject: "player",
            attribute: "mana",
            operator: "<=",
            value: 85,
            percent: true,
          },
        ],
      },
      /* …2 more */,
    ],
    amulet: [
      {
        itemId: 3081,
        conditions: [
          {
            subject: "area",
            attribute: "attackers",
            operator: ">=",
            value: 1,
            percent: false,
          },
        ],
        places: ["boss:jaul"],
      },
      { itemId: 16113, places: ["boss:jaul"] },
      { itemId: 23542 },
      /* …2 more */,
    ],
  },
}
```

### `loot-add`

Seen 128× in 4 views.

```ts
{
  item: {
    uid: number;
    itemId: number;
    count: number;
    piles?: boolean;
    name: string;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    slot?: string;
    protection?: { earth: number; fire: number };
    charges?: number;
    chargesTotal?: number;
    twoHanded?: boolean;
    attackSkill?: string;
    classification?: number;
    cumulative?: boolean;
  };
}
```

Example:

```ts
{
  type: "loot-add",
  item: {
    uid: 2769117,
    itemId: 814,
    count: 1,
    piles: true,
    name: "terra amulet",
    attack: 0,
    defense: 0,
    armor: 0,
    weight: 500,
    slot: "amulet",
    protection: { earth: 20, fire: -10 },
    charges: 200,
    chargesTotal: 200,
  },
}
```

### `loot-drop`

Seen 2757× in 5 views.

```ts
{
  item: {
    uid: number;
    itemId: number;
    count: number;
    cumulative?: boolean;
    name: string;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    twoHanded?: boolean;
    slot?: "amulet" | "armor" | "boots" | "legs" | "ring" | "shield" | "weapon";
    attackSkill?: "axe" | "club" | "distance";
    classification?: number;
    imbuementSlots?: number;
    imbuable?: { category: string; maxTier: number }[];
    piles?: boolean;
    equippedItemId?: number;
    duration?: { remainingMs: number; totalMs: number };
    protection?: { physical?: number; death?: number; earth?: number; fire?: number };
    charges?: number;
    chargesTotal?: number;
    range?: number;
    magicLevelBonus?: number;
  };
}
```

Example:

```ts
{
  type: "loot-drop",
  item: {
    uid: 3422082,
    itemId: 3428,
    count: 1,
    name: "tower shield",
    attack: 0,
    defense: 42,
    armor: 0,
    weight: 8200,
    slot: "shield",
    classification: 2,
    imbuementSlots: 1,
    imbuable: [
      { category: "protection-death", maxTier: 3 },
      { category: "protection-earth", maxTier: 3 },
      { category: "protection-fire", maxTier: 3 },
      /* …4 more */,
    ],
  },
}
```

### `loot-update`

Seen 67× in 5 views.

```ts
{ slots: unknown[] }
```

Example:

```ts
{ type: "loot-update", slots: [] }
```

### `market-browse-result`

Seen 22× in 1 view.

```ts
{
  itemId: number | null;
  sellOffers: {
    id: string;
    kind: "sell";
    itemId: number | null;
    amount: number;
    piecePrice: number;
    endsAt: number;
    mine: boolean;
    who: string;
    tier?: number;
  }[];
  buyOffers: {
    id: string;
    kind: "buy";
    itemId: number | null;
    amount: number;
    piecePrice: number;
    endsAt: number;
    mine: boolean;
    who: string;
  }[];
}
```

Example:

```ts
{
  type: "market-browse-result",
  itemId: null,
  sellOffers: [
    {
      id: "97abd9e9-3c0a-4776-a0df-5640464695a2",
      kind: "sell",
      itemId: null,
      amount: 649,
      piecePrice: 649498,
      endsAt: 1799772428602,
      mine: false,
      who: "<player>",
    },
    {
      id: "de4caa8b-8cab-4066-afe3-9289e9d90c84",
      kind: "sell",
      itemId: null,
      amount: 168,
      piecePrice: 649499,
      endsAt: 1799547017684,
      mine: false,
      who: "<player>",
    },
    {
      id: "238d4f68-6b0f-4075-852d-070be0a4a3f8",
      kind: "sell",
      itemId: null,
      amount: 300,
      piecePrice: 669998,
      endsAt: 1799585655881,
      mine: false,
      who: "<player>",
    },
    /* …8 more */,
  ],
  buyOffers: [
    {
      id: "9c22080a-f0a6-4def-816c-cedb1c2e09d4",
      kind: "buy",
      itemId: null,
      amount: 71,
      piecePrice: 607157,
      endsAt: 1799767679519,
      mine: false,
      who: "<player>",
    },
    {
      id: "ac3f2c13-f50f-447c-a088-e73a89a37973",
      kind: "buy",
      itemId: null,
      amount: 200,
      piecePrice: 606000,
      endsAt: 1799767128350,
      mine: false,
      who: "<player>",
    },
    {
      id: "5f149738-fc32-42d4-b1cb-ee6db5a6f03e",
      kind: "buy",
      itemId: null,
      amount: 135,
      piecePrice: 605011,
      endsAt: 1799766635993,
      mine: false,
      who: "<player>",
    },
    /* …336 more */,
  ],
}
```

### `market-enter`

Seen 8× in 1 view.

```ts
{
  ownedCounts: Record<id, number>;
  sellOfferKeys: string[];
  buyOfferKeys: string[];
  myOfferCount: number;
  offerLimit: number;
  feePercent: number;
  feeMinimum: number;
}
```

Example:

```ts
{
  type: "market-enter",
  ownedCounts: { "812": 1, "813": 2, "814": 1, /* …48 more */ },
  sellOfferKeys: ["10196:0", "21194:0", "21200:0", /* …1032 more */],
  buyOfferKeys: ["16108:0", "39401:0", "9633:0", /* …418 more */],
  myOfferCount: 0,
  offerLimit: 20,
  feePercent: 2,
  feeMinimum: 20,
}
```

### `market-items`

Seen 19× in 5 views.

```ts
{
  items: {
    itemId: number;
    name: string;
    category: number;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    imbuementSlots: number;
    imbuable?: { category: string; maxTier: number }[];
    slot: string | null;
    twoHanded?: boolean;
    attackSkill?: "axe" | "club" | "distance" | "sword";
    classification?: number;
    charges?: number;
    range?: number;
    skillBonuses?: {
      axe?: number;
      club?: number;
      distance?: number;
      sword?: number;
      shielding?: number;
      fist?: number;
    };
    durationMs?: number;
    speedBonus?: number;
    magicLevelBonus?: number;
    protection?: {
      earth?: number;
      manadrain?: number;
      ice?: number;
      death?: number;
      fire?: number;
      physical?: number;
      energy?: number;
      holy?: number;
      lifedrain?: number;
    };
    elementalDamage?: number;
    elementalType?: "death" | "earth" | "energy" | "fire" | "ice";
    lifeLeech?: number;
    criticalChance?: number;
    criticalExtra?: number;
    regeneration?: { health: number; mana: number };
    manaLeech?: number;
  }[];
}
```

Example:

```ts
{
  type: "market-items",
  items: [
    {
      itemId: 7414,
      name: "abyss hammer",
      category: 18,
      attack: 47,
      defense: 21,
      armor: 0,
      weight: 5500,
      imbuementSlots: 3,
      imbuable: [
        { category: "elemental-damage", maxTier: 3 },
        { category: "life-leech", maxTier: 3 },
        { category: "mana-leech", maxTier: 3 },
        /* …2 more */,
      ],
      slot: "weapon",
      twoHanded: true,
      attackSkill: "club",
      classification: 2,
    },
    {
      itemId: 16206,
      name: "Abyssador's lash",
      category: 24,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 190,
      imbuementSlots: 0,
      slot: null,
    },
    {
      itemId: 10296,
      name: "acorn",
      category: 24,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 50,
      imbuementSlots: 0,
      slot: null,
    },
    /* …1256 more */,
  ],
}
```

### `market-own-offers`

Seen 5× in 1 view.

```ts
{
  offers: {
    id: string;
    kind: "buy" | "sell";
    itemId: number;
    amount: number;
    piecePrice: number;
    endsAt: number;
    mine: boolean;
    who: string;
  }[];
}
```

Example:

```ts
{
  type: "market-own-offers",
  offers: [
    {
      id: "3956df74-01a2-49e1-8853-15605f29f0c0",
      kind: "buy",
      itemId: 16139,
      amount: 1,
      piecePrice: 1,
      endsAt: 1799773420763,
      mine: true,
      who: "<player>",
    },
    {
      id: "843a32db-1095-447a-8c87-aee689ba1064",
      kind: "sell",
      itemId: 16139,
      amount: 1,
      piecePrice: 1,
      endsAt: 1799773426182,
      mine: true,
      who: "<player>",
    },
  ],
}
```

### `market-owned`

Seen 7× in 1 view.

```ts
{ ownedCounts: Record<id, number>; ownedTiers: {} }
```

Example:

```ts
{
  type: "market-owned",
  ownedCounts: { "812": 1, "813": 2, "814": 1, /* …48 more */ },
  ownedTiers: {},
}
```

### `market-result`

Seen 6× in 1 view.

```ts
{
  action: "accept" | "cancel" | "create";
  ok: boolean;
  message: string;
  template?: string;
  params?: { amount: number; item: string; fee?: number; gold?: number };
}
```

Example:

```ts
{
  type: "market-result",
  action: "create",
  ok: true,
  message: "Your buy offer for 1× humongous chunk is on the market (20 gold fee).",
  template: "Your buy offer for {amount}× {item} is on the market ({fee} gold fee).",
  params: { amount: 1, item: "humongous chunk", fee: 20 },
}
```

### `motd`

Seen 16× in 5 views.

```ts
{
  title: string;
  text: string;
  titleEn: string;
  textEn: string;
  updatedAtMs: number;
}
```

Example:

```ts
{
  type: "motd",
  title: "PATCH NOTES 06/12/2026",
  text: "🛒 Char Bazaar — NOVO\n• O Char Bazaar chegou ao HUNTERA!\n• Agora é possível leiloar personagens dire…",
  titleEn: "PATCH NOTES 12/06/2026",
  textEn: "🛒 Char Bazaar — NEW\n• The Char Bazaar has arrived in HUNTERA!\n• Characters can now be auctioned dir…",
  updatedAtMs: 1796573534783,
}
```

### `party-costs-cancelled`

Seen 7× in 4 views.

```ts
{ reason: "party-changed" }
```

Example:

```ts
{ type: "party-costs-cancelled", reason: "party-changed" }
```

### `party-costs-settled`

Seen 27× in 5 views.

```ts
{
  rows: {
    id: number;
    name: string;
    spent: number;
    share: number;
    paid: number;
    received: number;
  }[];
  total: number;
  shortfall: number;
}
```

Example:

```ts
{
  type: "party-costs-settled",
  rows: [
    {
      id: 748655,
      name: "<player>",
      spent: 3788,
      share: 1509,
      paid: 0,
      received: 2278,
    },
    {
      id: 6825,
      name: "<player>",
      spent: 510,
      share: 1509,
      paid: 999,
      received: 0,
    },
    {
      id: 748812,
      name: "<player>",
      spent: 653,
      share: 1509,
      paid: 856,
      received: 0,
    },
    /* …1 more */,
  ],
  total: 6037,
  shortfall: 0,
}
```

### `party-finder-config`

Seen 16× in 5 views.

```ts
{
  hunts: unknown[];
  sizes: unknown[];
  costs: "split";
  perfectOnly: boolean;
}
```

Example:

```ts
{
  type: "party-finder-config",
  hunts: [],
  sizes: [],
  costs: "split",
  perfectOnly: false,
}
```

### `party-finder-state`

Seen 15× in 5 views.

```ts
{ queue: null }
```

Example:

```ts
{ type: "party-finder-state", queue: null }
```

### `party-invited`

Seen 2× in 1 view.

```ts
{
  fromId: number;
  fromName: string;
  members: {
    name: string;
    level: number;
    vocation: "druid" | "knight" | "paladin";
  }[];
}
```

Example:

```ts
{
  type: "party-invited",
  fromId: 748655,
  fromName: "<player>",
  members: [
    { name: "<player>", level: 252, vocation: "knight" },
    { name: "<player>", level: 264, vocation: "paladin" },
    { name: "<player>", level: 254, vocation: "druid" },
  ],
}
```

### `party-update`

Seen 2507× in 5 views.

```ts
{
  leaderId: number;
  members: {
    id: number;
    name: string;
    level: number;
    healthPercent: number;
    manaPercent: number;
    vocation: "druid" | "knight" | "paladin" | "sorcerer";
    staminaMinutes: number;
    dps?: number;
    damageTotal?: number;
    hps?: number;
    healTotal?: number;
    followsLeader?: boolean;
  }[];
  sharedCosts?: {
    active: boolean;
    offerPending: boolean;
    inHunt: boolean;
    spent: { id: number; gold: number }[];
    offerKind?: "on";
  };
}
```

Example:

```ts
{
  type: "party-update",
  leaderId: 748655,
  members: [
    {
      id: 748655,
      name: "<player>",
      level: 252,
      healthPercent: 99,
      manaPercent: 74,
      vocation: "knight",
      staminaMinutes: 629,
      dps: 354,
      damageTotal: 62308,
      hps: 217,
      healTotal: 38265,
    },
    {
      id: 6825,
      name: "<player>",
      level: 264,
      healthPercent: 100,
      manaPercent: 86,
      vocation: "paladin",
      staminaMinutes: 639,
      followsLeader: true,
      dps: 744,
      damageTotal: 131021,
      hps: 23,
      healTotal: 3966,
    },
    {
      id: 748812,
      name: "<player>",
      level: 253,
      healthPercent: 100,
      manaPercent: 91,
      vocation: "sorcerer",
      staminaMinutes: 629,
      followsLeader: true,
      dps: 599,
      damageTotal: 105485,
      hps: 0,
      healTotal: 0,
    },
    /* …1 more */,
  ],
  sharedCosts: {
    active: true,
    offerPending: false,
    inHunt: true,
    spent: [
      { id: 748655, gold: 0 },
      { id: 6825, gold: 52 },
      { id: 748812, gold: 55 },
      /* …1 more */,
    ],
  },
}
```

### `player-inventory`

Seen 19× in 5 views.

```ts
{
  slots: {
    uid: number;
    itemId: number;
    count: number;
    cumulative?: boolean;
    name: string;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    twoHanded?: boolean;
    slot?: "amulet" | "armor" | "boots" | "legs" | "ring" | "shield" | "weapon";
    attackSkill?: "axe" | "club" | "distance" | "sword";
    classification?: number;
    imbuementSlots?: number;
    imbuable?: { category: string; maxTier: number }[];
    protection?: {
      earth?: number;
      fire?: number;
      physical?: number;
      death?: number;
      ice?: number;
      energy?: number;
    };
    range?: number;
    magicLevelBonus?: number;
    piles?: boolean;
    equippedItemId?: number;
    duration?: { remainingMs: number; totalMs: number };
    charges?: number;
    chargesTotal?: number;
    speedBonus?: number;
  } | null[];
  satchel: {
    uid: number;
    itemId: number;
    count: number;
    piles?: boolean;
    name: string;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    speedBonus?: number;
    slot?: "amulet" | "armor" | "boots" | "ring" | "weapon";
    equippedItemId?: number;
    duration?: { remainingMs: number; totalMs: number };
    protection?: {
      physical?: number;
      fire?: number;
      earth?: number;
      energy?: number;
      ice?: number;
      holy?: number;
      death?: number;
    };
    charges?: number;
    chargesTotal?: number;
    regeneration?: { health: number; mana: number };
    range?: number;
    twoHanded?: boolean;
    skillBonuses?: { distance: number };
    attackSkill?: "distance";
    ammoType?: "arrow" | "bolt";
    classification?: number;
    imbuementSlots?: number;
    imbuable?: { category: string; maxTier: number }[];
    cumulative?: boolean;
    imbuements?: {
      slot: number;
      id: "vampirism-1";
      name: string;
      category: "life-leech";
      tier: number;
      description: string;
      remainingMs: number;
      totalMs: number;
    }[];
    sellLocked?: boolean;
  } | null[];
  equipment: {
    helmet: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "helmet";
      magicLevelBonus?: number;
      classification: number;
      imbuementSlots: number;
      imbuable: {
        category: "mana-leech" | "skill-axe" | "skill-club" | "skill-distance" | "skill-magic" | "skill-shielding" | "skill-sword";
        maxTier: number;
      }[];
      protection?: { physical: number };
      sellLocked?: boolean;
    };
    amulet: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "amulet";
      sellLocked?: boolean;
      protection?: { physical: number };
      charges?: number;
      chargesTotal?: number;
    };
    weapon: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      range?: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "weapon";
      magicLevelBonus?: number;
      classification: number;
      twoHanded?: boolean;
      attackSkill?: "distance" | "sword";
      ammoType?: "arrow" | "bolt";
      imbuementSlots?: number;
      imbuable?: {
        category: "critical-hit" | "elemental-damage" | "life-leech" | "mana-leech" | "skill-distance" | "skill-sword";
        maxTier: number;
      }[];
      sellLocked?: boolean;
    };
    armor: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "armor";
      classification: number;
      imbuementSlots: number;
      imbuable: {
        category: "life-leech" | "protection-death" | "protection-earth" | "protection-energy" | "protection-fire" | "protection-holy" | "protection-ice";
        maxTier: number;
      }[];
      skillBonuses?: { distance: number };
      sellLocked?: boolean;
      speedBonus?: number;
      protection?: { physical: number };
    };
    shield: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "shield";
      magicLevelBonus?: number;
      protection?: { earth?: number; fire?: number; physical?: number };
      sellLocked?: boolean;
      skillBonuses?: { shielding: number };
    } | null;
    ring: {
      uid: number;
      itemId: number;
      count: number;
      piles?: boolean;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "ring";
      equippedItemId: number;
      regeneration?: { health: number; mana: number };
      duration: { remainingMs: number; totalMs: number };
      speedBonus?: number;
    } | null;
    legs: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      speedBonus?: number;
      slot: "legs";
      classification: number;
      skillBonuses?: { distance: number };
      protection?: { physical: number };
      tier?: number;
    };
    boots: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      speedBonus?: number;
      slot: "boots";
      classification: number;
      imbuementSlots: number;
      imbuable: { category: "speed"; maxTier: number }[];
      protection?: { death: number };
    };
    ammo: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "ammo";
      duration?: { remainingMs: number; totalMs: number };
    };
    backpack: {
      uid: number;
      itemId: number;
      count: number;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      slot: "backpack";
      imbuementSlots: number;
      imbuable: { category: "capacity"; maxTier: number }[];
    };
  };
  gold: number;
}
```

Example:

```ts
{
  type: "player-inventory",
  slots: [
    {
      uid: 1998328,
      itemId: 3081,
      count: 10,
      piles: true,
      name: "stone skin amulet",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 700,
      slot: "amulet",
      protection: { physical: 80, death: 80 },
      charges: 5,
      chargesTotal: 5,
    },
    {
      uid: 2773773,
      itemId: 16125,
      count: 8,
      cumulative: true,
      name: "cyan crystal fragment",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 15,
    },
    {
      uid: 2774715,
      itemId: 16138,
      count: 22,
      cumulative: true,
      name: "crystalline spikes",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 340,
    },
    /* …43 more */,
  ],
  satchel: [
    {
      uid: 23376,
      itemId: 3052,
      count: 85,
      piles: true,
      name: "life ring",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 80,
      slot: "ring",
      equippedItemId: 3089,
      regeneration: { health: 1.5, mana: 4 },
      duration: { remainingMs: 1200000, totalMs: 1200000 },
    },
    {
      uid: 23377,
      itemId: 3081,
      count: 5,
      piles: true,
      name: "stone skin amulet",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 700,
      slot: "amulet",
      protection: { physical: 80, death: 80 },
      charges: 5,
      chargesTotal: 5,
    },
    {
      uid: 23380,
      itemId: 3048,
      count: 9,
      piles: true,
      name: "might ring",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 100,
      slot: "ring",
      protection: {
        physical: 20,
        fire: 20,
        earth: 20,
        energy: 20,
        ice: 20,
        holy: 20,
        death: 20,
      },
      charges: 20,
      chargesTotal: 20,
    },
    /* …17 more */,
  ],
  equipment: {
    helmet: {
      uid: 23330,
      itemId: 10385,
      count: 1,
      name: "Zaoan helmet",
      attack: 0,
      defense: 0,
      armor: 9,
      weight: 6600,
      slot: "helmet",
      protection: { physical: 5 },
      sellLocked: true,
      classification: 2,
      imbuementSlots: 1,
      imbuable: [
        { category: "mana-leech", maxTier: 3 },
        { category: "skill-axe", maxTier: 3 },
        { category: "skill-sword", maxTier: 3 },
        /* …3 more */,
      ],
    },
    amulet: {
      uid: 23326,
      itemId: 3055,
      count: 1,
      name: "platinum amulet",
      attack: 0,
      defense: 0,
      armor: 2,
      weight: 600,
      slot: "amulet",
      sellLocked: true,
    },
    weapon: {
      uid: 23332,
      itemId: 27455,
      count: 1,
      name: "bow of destruction",
      attack: 6,
      range: 6,
      defense: 0,
      armor: 0,
      weight: 5500,
      twoHanded: true,
      slot: "weapon",
      attackSkill: "distance",
      ammoType: "arrow",
      classification: 2,
      imbuementSlots: 3,
      imbuable: [
        { category: "elemental-damage", maxTier: 3 },
        { category: "life-leech", maxTier: 3 },
        { category: "mana-leech", maxTier: 3 },
        /* …2 more */,
      ],
    },
    armor: {
      uid: 23327,
      itemId: 8063,
      count: 1,
      name: "paladin armor",
      attack: 0,
      defense: 0,
      armor: 12,
      weight: 6500,
      slot: "armor",
      skillBonuses: { distance: 2 },
      sellLocked: true,
      classification: 2,
      imbuementSlots: 1,
      imbuable: [
        { category: "life-leech", maxTier: 3 },
        { category: "protection-death", maxTier: 3 },
        { category: "protection-earth", maxTier: 3 },
        /* …4 more */,
      ],
    },
    shield: null,
    ring: {
      uid: 2695083,
      itemId: 3053,
      count: 1,
      piles: true,
      name: "time ring",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 90,
      speedBonus: 30,
      slot: "ring",
      equippedItemId: 3090,
      duration: { remainingMs: 600000, totalMs: 600000 },
    },
    legs: {
      uid: 23331,
      itemId: 16111,
      count: 1,
      name: "prismatic legs",
      attack: 0,
      defense: 0,
      armor: 8,
      weight: 7100,
      slot: "legs",
      skillBonuses: { distance: 2 },
      protection: { physical: 3 },
      classification: 2,
      tier: 1,
    },
    boots: {
      uid: 23329,
      itemId: 16112,
      count: 1,
      name: "prismatic boots",
      attack: 0,
      defense: 0,
      armor: 3,
      weight: 1800,
      speedBonus: 15,
      slot: "boots",
      protection: { death: 3 },
      classification: 2,
      imbuementSlots: 1,
      imbuable: [{ category: "speed", maxTier: 3 }],
    },
    ammo: {
      uid: 23325,
      itemId: 9034,
      count: 1,
      name: "dracoyle statue",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 1500,
      slot: "ammo",
      duration: { remainingMs: 313114686, totalMs: 604800000 },
    },
    backpack: {
      uid: 23328,
      itemId: 3253,
      count: 1,
      name: "backpack of holding",
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 1500,
      slot: "backpack",
      imbuementSlots: 1,
      imbuable: [{ category: "capacity", maxTier: 3 }],
    },
  },
  gold: 11234115,
}
```

### `player-mounts`

Seen 25× in 5 views.

```ts
{ mountIds: number[] }
```

Example:

```ts
{ type: "player-mounts", mountIds: [387] }
```

### `player-outfits`

Seen 16× in 5 views.

```ts
{
  outfitIds: number[];
  addonUnlocks: { outfitId: number; addons: number }[];
}
```

Example:

```ts
{
  type: "player-outfits",
  outfitIds: [541, 542, 289, /* …1 more */],
  addonUnlocks: [{ outfitId: 289, addons: 1 }],
}
```

### `player-stats`

Seen 1655× in 5 views.

```ts
{
  statuses: {
    id: "haste" | "magic-shield" | "protector" | "strong-haste" | "transcendence" | "twitch-follow" | "twitch-loot" | "twitch-stamina";
    remainingMs: number;
  }[];
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  healthRegen: number;
  manaRegen: number;
  manaShield: number;
  manaShieldMax: number;
  manaShieldMs: number;
  level: number;
  speed: number;
  speedBonus: number;
  speedSpellBonus: number;
  magicLevel: number;
  experience: number;
  experienceNeeded: number;
  skills: {
    fist: number;
    club: number;
    sword: number;
    axe: number;
    distance: number;
    shielding: number;
    fishing: number;
  };
  skillProgress: {
    fist: number;
    club: number;
    sword: number;
    axe: number;
    distance: number;
    shielding: number;
    fishing: number;
  };
  skillProgressNeeded: {
    fist: number;
    club: number;
    sword: number;
    axe: number;
    distance: number;
    shielding: number;
    fishing: number;
  };
  skillBonuses: { distance?: number; shielding?: number };
  magicLevelBonus: number;
  magicProgress: number;
  magicProgressNeeded: number;
  capacity: number;
  levelBonusPercent: number;
  scrollBonusPercent: number;
  xpScrollMs: number;
  guildBonusPercent: number;
  forgeDust: number;
  forgeDustCap: number;
  wheelStages: { green: number; red: number; purple: number; blue: number };
  premiumBonusPercent: number;
  victoryBonusPercent: number;
  victoryBlessingEndsAt: null;
  victoryLootPercent: number;
  vocation: "druid" | "knight" | "paladin" | "sorcerer";
  combat: {
    armor: number;
    defense: number;
    attackMin: number;
    attackMax: number;
    weaponAttack: number;
    attackSkill: "distance" | "fist" | "sword";
    criticalChance: number;
    criticalExtra: number;
    lifeLeech: number;
    manaLeech: number;
    bestiaryDamage: number;
    onslaughtChance: number;
    ruseChance: number;
    momentumChance: number;
    transcendenceChance: number;
    tierDamagePercent: number;
    protection: {
      fire?: number;
      ice?: number;
      energy?: number;
      earth?: number;
      death?: number;
      holy?: number;
      lifedrain?: number;
      manadrain?: number;
      physical?: number;
    };
  };
  cooldowns: {
    attack: number;
    heal: number;
    support: number;
    item: number;
    spells: {
      "magic-shield"?: number;
      "strong-haste"?: number;
      "avalanche-rune"?: number;
      "rage-of-the-skies"?: number;
      "energy-wave"?: number;
      "ultimate-energy-strike"?: number;
      "strong-energy-strike"?: number;
      "great-energy-beam"?: number;
      "intense-healing"?: number;
      haste?: number;
      sharpshooter?: number;
      "divine-caldera"?: number;
      "strong-ethereal-spear"?: number;
      "divine-healing"?: number;
      "divine-missile"?: number;
      "ethereal-spear"?: number;
      salvation?: number;
      "sudden-death-rune"?: number;
      "divine-dazzle"?: number;
      "eternal-winter"?: number;
      "heal-friend"?: number;
      "ultimate-ice-strike"?: number;
      "strong-ice-strike"?: number;
      "ice-wave"?: number;
      "strong-ice-wave"?: number;
      "ice-strike"?: number;
      "mass-healing"?: number;
      "wound-cleansing"?: number;
      protector?: number;
      "whirlwind-throw"?: number;
      challenge?: number;
      groundshaker?: number;
      "front-sweep"?: number;
      "fierce-berserk"?: number;
      berserk?: number;
      "brutal-strike"?: number;
      annihilation?: number;
      "chivalrous-challenge"?: number;
    };
  };
  staminaMs: number;
  staminaDraining: boolean;
  staminaBonusMs: number;
  huntSessionRemainingMs: string | null;
  staminaRefillCost: number;
  staminaRefillGainMs: number;
  staminaRefillsLeft: number;
  staminaAutoBuy: "off";
}
```

Example:

```ts
{
  type: "player-stats",
  statuses: [
    { id: "haste", remainingMs: 31677 },
    { id: "transcendence", remainingMs: 7000 },
    { id: "twitch-loot", remainingMs: 0 },
    /* …2 more */,
  ],
  health: 2775,
  maxHealth: 2775,
  mana: 3163,
  maxMana: 4242,
  healthRegen: 15,
  manaRegen: 40,
  manaShield: 0,
  manaShieldMax: 0,
  manaShieldMs: 0,
  level: 267,
  speed: 899,
  speedBonus: 15,
  speedSpellBonus: 129,
  magicLevel: 31,
  experience: 3447959,
  experienceNeeded: 3524600,
  skills: {
    fist: 10,
    club: 10,
    sword: 10,
    axe: 10,
    distance: 105,
    shielding: 10,
    fishing: 10,
  },
  skillProgress: {
    fist: 40,
    club: 0,
    sword: 0,
    axe: 0,
    distance: 76963,
    shielding: 0,
    fishing: 0,
  },
  skillProgressNeeded: {
    fist: 50,
    club: 50,
    sword: 50,
    axe: 50,
    distance: 256700,
    shielding: 100,
    fishing: 20,
  },
  skillBonuses: { distance: 4 },
  magicLevelBonus: 0,
  magicProgress: 36176703,
  magicProgressNeeded: 54211208,
  capacity: 529561,
  levelBonusPercent: 0,
  scrollBonusPercent: 0,
  xpScrollMs: 0,
  guildBonusPercent: 4,
  forgeDust: 188,
  forgeDustCap: 260,
  wheelStages: { green: 0, red: 0, purple: 0, blue: 0 },
  premiumBonusPercent: 0,
  victoryBonusPercent: 0,
  victoryBlessingEndsAt: null,
  victoryLootPercent: 0,
  vocation: "paladin",
  combat: {
    armor: 34,
    defense: 0,
    attackMin: 430,
    attackMax: 621,
    weaponAttack: 83,
    attackSkill: "distance",
    criticalChance: 1,
    criticalExtra: 7,
    lifeLeech: 0.75,
    manaLeech: 0,
    bestiaryDamage: 0,
    onslaughtChance: 0,
    ruseChance: 0,
    momentumChance: 0,
    transcendenceChance: 0.13,
    tierDamagePercent: 0,
    protection: {
      fire: 1,
      ice: 1,
      energy: 1,
      earth: 1,
      death: 4,
      holy: 1,
      lifedrain: 1,
      manadrain: 1,
      physical: 9.7,
    },
  },
  cooldowns: {
    attack: 1227,
    heal: 0,
    support: 677,
    item: 0,
    spells: {
      haste: 677,
      "avalanche-rune": 0,
      sharpshooter: 0,
      "divine-caldera": 0,
      "strong-ethereal-spear": 3227,
      "divine-healing": 0,
      "divine-missile": 1227,
      "ethereal-spear": 0,
      salvation: 0,
      "sudden-death-rune": 0,
      "divine-dazzle": 0,
    },
  },
  staminaMs: 34305351,
  staminaDraining: true,
  staminaBonusMs: 144462,
  huntSessionRemainingMs: "[redacted, 8 chars]",
  staminaRefillCost: 1923622,
  staminaRefillGainMs: 8894649,
  staminaRefillsLeft: 6,
  staminaAutoBuy: "off",
}
```

### `player-target`

Seen 1441× in 5 views.

```ts
{ targetId: number | null }
```

Example:

```ts
{ type: "player-target", targetId: 890862 }
```

### `player-vitals`

Seen 7547× in 5 views.

```ts
{
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  manaShield: number;
  manaShieldMax: number;
  manaShieldMs: number;
  statuses: {
    id: "haste" | "magic-shield" | "protector" | "strong-haste" | "transcendence" | "twitch-follow" | "twitch-loot" | "twitch-stamina";
    remainingMs: number;
  }[];
  cooldowns?: {
    attack: number;
    heal: number;
    support: number;
    item: number;
    spells: {
      haste?: number;
      "avalanche-rune"?: number;
      sharpshooter?: number;
      "divine-caldera"?: number;
      "strong-ethereal-spear"?: number;
      "divine-healing"?: number;
      "divine-missile"?: number;
      "ethereal-spear"?: number;
      salvation?: number;
      "sudden-death-rune"?: number;
      "divine-dazzle"?: number;
      "wound-cleansing"?: number;
      protector?: number;
      "whirlwind-throw"?: number;
      challenge?: number;
      groundshaker?: number;
      "front-sweep"?: number;
      "fierce-berserk"?: number;
      berserk?: number;
      "brutal-strike"?: number;
      annihilation?: number;
      "chivalrous-challenge"?: number;
      "magic-shield"?: number;
      "strong-haste"?: number;
      "eternal-winter"?: number;
      "heal-friend"?: number;
      "ultimate-ice-strike"?: number;
      "strong-ice-strike"?: number;
      "ice-wave"?: number;
      "strong-ice-wave"?: number;
      "ice-strike"?: number;
      "mass-healing"?: number;
      "intense-healing"?: number;
      "rage-of-the-skies"?: number;
      "energy-wave"?: number;
      "ultimate-energy-strike"?: number;
      "strong-energy-strike"?: number;
      "great-energy-beam"?: number;
    };
  };
  magicProgress?: number;
  magicProgressNeeded?: number;
  experience?: number;
  experienceNeeded?: number;
}
```

Example:

```ts
{
  type: "player-vitals",
  health: 2684,
  maxHealth: 2765,
  mana: 2953,
  maxMana: 4227,
  manaShield: 0,
  manaShieldMax: 0,
  manaShieldMs: 0,
  cooldowns: {
    attack: 1786,
    heal: 986,
    support: 0,
    item: 0,
    spells: {
      haste: 0,
      "avalanche-rune": 0,
      sharpshooter: 0,
      "divine-caldera": 1786,
      "strong-ethereal-spear": 7786,
      "divine-healing": 986,
      "divine-missile": 0,
      "ethereal-spear": 0,
      salvation: 0,
      "sudden-death-rune": 0,
      "divine-dazzle": 2486,
    },
  },
  magicProgress: 34055953,
  magicProgressNeeded: 54211208,
  statuses: [
    { id: "haste", remainingMs: 17486 },
    { id: "transcendence", remainingMs: 2900 },
    { id: "twitch-loot", remainingMs: 0 },
    /* …2 more */,
  ],
}
```

### `players-online`

Seen 2431× in 5 views.

```ts
{ count: number }
```

Example:

```ts
{ type: "players-online", count: 16726 }
```

### `pong`

Seen 1245× in 5 views.

```ts
{ t: number }
```

Example:

```ts
{ type: "pong", t: 461739.6000000015 }
```

### `prey-result`

Seen 24× in 3 views.

```ts
{ slot: number; ok: boolean }
```

Example:

```ts
{ type: "prey-result", slot: 0, ok: true }
```

### `prey-state`

Seen 230× in 5 views.

```ts
{
  slots: {
    state: "active" | "locked" | "selection";
    candidates: {
      name: string;
      outfitId: number;
      outfitColors?: { head: number; body: number; legs: number; feet: number };
    }[];
    monster?: { name: string; outfitId: number };
    bonus?: {
      type: "damage" | "experience" | "loot";
      stars: number;
      percent: number;
    };
    remainingMs?: number;
    totalMs?: number;
    option: "none";
    freeRerollAt?: number;
    unlock?: "premium" | "store";
  }[];
  wildcards: number;
  wildcardMax: number;
  rerollPrice: number;
  bonusRerollCost: number;
  selectCost: number;
  premium: boolean;
}
```

Example:

```ts
{
  type: "prey-state",
  slots: [
    {
      state: "selection",
      candidates: [
        {
          name: "Acolyte of the Cult",
          outfitId: 194,
          outfitColors: { head: 95, body: 100, legs: 100, feet: 19 },
        },
        {
          name: "Burning Book",
          outfitId: 1061,
          outfitColors: { head: 79, body: 113, legs: 78, feet: 112 },
        },
        {
          name: "Hunter",
          outfitId: 129,
          outfitColors: { head: 95, body: 116, legs: 120, feet: 115 },
        },
        /* …6 more */,
      ],
      bonus: { type: "loot", stars: 5, percent: 25 },
      option: "none",
      freeRerollAt: 1797244934358,
    },
    { state: "locked", unlock: "premium", candidates: [], option: "none" },
    { state: "locked", unlock: "store", candidates: [], option: "none" },
  ],
  wildcards: 0,
  wildcardMax: 1000,
  rerollPrice: 50600,
  bonusRerollCost: 1,
  selectCost: 5,
  premium: false,
}
```

### `proficiency-state`

Seen 1322× in 5 views.

```ts
{
  weapons: {
    itemId: number;
    name: string;
    cls: "axe" | "club" | "distance" | "sword" | "wand";
    gate: number;
    xp: number;
    perks: number[];
    classification: number;
    unlocked: number;
  }[];
  partial?: boolean;
}
```

Example:

```ts
{
  type: "proficiency-state",
  weapons: [
    {
      itemId: 3350,
      name: "bow",
      cls: "distance",
      gate: 0,
      xp: 2500,
      perks: [-1, -1, -1],
      classification: 0,
      unlocked: 0,
    },
    {
      itemId: 3277,
      name: "spear",
      cls: "distance",
      gate: 0,
      xp: 120,
      perks: [-1, -1, -1, /* …2 more */],
      classification: 0,
      unlocked: 0,
    },
    {
      itemId: 3349,
      name: "crossbow",
      cls: "distance",
      gate: 0,
      xp: 71361,
      perks: [-1, -1, -1],
      classification: 1,
      unlocked: 0,
    },
    /* …11 more */,
  ],
}
```

### `projectile-move`

Seen 5125× in 5 views.

```ts
{
  kind: string;
  attackerId: number;
  targetId: number;
  from: { x: number; y: number; z: number };
  to: { x: number; y: number; z: number };
  durationMs: number;
}
```

Example:

```ts
{
  type: "projectile-move",
  kind: "smallice",
  attackerId: 6825,
  targetId: 890854,
  from: { x: 1058, y: 1020, z: 10 },
  to: { x: 1055, y: 1019, z: 10 },
  durationMs: 180,
}
```

### `quest-status`

Seen 27× in 3 views.

```ts
{
  quests: {
    questId: "annihilator" | "ferumbras" | "inquisition" | "pits" | "soulwar" | "wrath" | "yalahar";
    name: string;
    outfitId: number;
    minLevel: number;
    locked: null;
    availableInMs: null;
    missions: {
      kind: "kills" | "quest" | "run";
      runId?: string;
      name: string;
      locked?: "mission" | null;
      availableInMs?: null;
      done: boolean;
      description?: { en: string; pt: string };
      id?: string;
      kills?: number;
      count?: number;
      shut?: boolean;
      species?: {
        monster: string;
        name: string;
        outfitId: number;
        huntId: string | null;
        huntName: string | null;
        outfitColors?: { head: number; body: number; legs: number; feet: number };
        bossId?: string;
      }[];
      quest?: "pits";
    }[];
    completed: boolean;
    prizeItemId: number | null;
    prizePending: boolean;
    prizes: {
      itemId: number;
      name: string;
      count: number;
      minLevel: number;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      imbuementSlots: number;
      imbuable?: { category: string; maxTier: number }[];
      slot: "armor" | "helmet" | "legs" | "shield" | "weapon" | null;
      classification?: number;
      attackSkill?: "axe" | "club" | "distance" | "sword";
      protection?: {
        death?: number;
        physical?: number;
        fire?: number;
        holy?: number;
        ice?: number;
      };
      skillBonuses?: { distance?: number; shielding?: number; sword?: number };
      magicLevelBonus?: number;
      twoHanded?: boolean;
      range?: number;
    }[];
    extras?: {
      itemId: number;
      name: string;
      count: number;
      minLevel: number;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
      imbuementSlots: number;
      slot: "ammo" | "backpack" | "boots" | null;
      regeneration?: { health: number; mana: number };
      durationMs?: number;
      imbuable?: { category: "capacity"; maxTier: number }[];
    }[];
  }[];
}
```

Example:

```ts
{
  type: "quest-status",
  quests: [
    {
      questId: "annihilator",
      name: "The Annihilator",
      outfitId: 35,
      minLevel: 100,
      locked: null,
      availableInMs: null,
      missions: [
        {
          kind: "run",
          runId: "annihilator",
          name: "Mission 1",
          locked: null,
          availableInMs: null,
          done: true,
          description: {
            en: "Join your team and show what you are made of.",
            pt: "Junte-se ao seu time e mostre que é capaz.",
          },
        },
      ],
      completed: true,
      prizeItemId: 3288,
      prizePending: false,
      prizes: [
        {
          itemId: 3388,
          name: "demon armor",
          count: 1,
          minLevel: 0,
          attack: 0,
          defense: 0,
          armor: 16,
          weight: 8000,
          imbuementSlots: 2,
          imbuable: [
            { category: "life-leech", maxTier: 3 },
            { category: "protection-death", maxTier: 3 },
            { category: "protection-earth", maxTier: 3 },
            /* …4 more */,
          ],
          slot: "armor",
          classification: 2,
        },
        {
          itemId: 3288,
          name: "magic sword",
          count: 1,
          minLevel: 80,
          attack: 48,
          defense: 35,
          armor: 0,
          weight: 4200,
          imbuementSlots: 2,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          attackSkill: "sword",
          classification: 2,
        },
        {
          itemId: 3319,
          name: "stonecutter axe",
          count: 1,
          minLevel: 90,
          attack: 50,
          defense: 30,
          armor: 0,
          weight: 9900,
          imbuementSlots: 1,
          imbuable: [
            { category: "elemental-damage", maxTier: 3 },
            { category: "life-leech", maxTier: 3 },
            { category: "mana-leech", maxTier: 3 },
            /* …2 more */,
          ],
          slot: "weapon",
          attackSkill: "axe",
          classification: 2,
        },
        /* …1 more */,
      ],
    },
    {
      questId: "yalahar",
      name: "In Service of Yalahar",
      outfitId: 309,
      minLevel: 80,
      locked: null,
      availableInMs: null,
      missions: [
        {
          kind: "kills",
          id: "yalahar-humans",
          name: "Mission 1",
          kills: 2778,
          count: 2500,
          done: true,
          shut: false,
          description: {
            en: "The scientists have suffered a strange mutation. Explore the laboratories and look for clues to what…",
            pt: "Os cientistas acabaram sofrendo uma estranha mutação. Explore os laboratórios e procure pistas que p…",
          },
          species: [
            {
              monster: "mutatedHuman",
              name: "Mutated Human",
              outfitId: 323,
              huntId: "mutated-human-hunt",
              huntName: "Plagued Quarter",
            },
          ],
        },
        {
          kind: "kills",
          id: "yalahar-tigers",
          name: "Mission 2",
          kills: 2559,
          count: 2500,
          done: true,
          shut: false,
          description: {
            en: "Searching the laboratories, you found that the scientists were experimenting on animals. What the tr…",
            pt: "Vasculhando os laboratórios, você descobriu que os cientistas realizavam experimentos em animais. Ai…",
          },
          species: [
            {
              monster: "mutatedTiger",
              name: "Mutated Tiger",
              outfitId: 318,
              huntId: "mutated-cave-hunt",
              huntName: "Mutated Cave",
            },
          ],
        },
        {
          kind: "kills",
          id: "yalahar-raiders",
          name: "Mission 3",
          kills: 2752,
          count: 2500,
          done: true,
          shut: false,
          description: {
            en: "The mutation has spread far beyond anything expected and is completely out of control. Some humans h…",
            pt: "A mutação se espalhou muito além do esperado e saiu completamente de controle. Alguns humanos foram …",
          },
          species: [
            {
              monster: "bogRaider",
              name: "Bog Raider",
              outfitId: 299,
              huntId: "bog-raider-hunt",
              huntName: "Yalahar Bog",
            },
          ],
        },
        /* …1 more */,
      ],
      completed: false,
      prizeItemId: null,
      prizePending: false,
      prizes: [
        {
          itemId: 8862,
          name: "yalahari armor",
          count: 1,
          minLevel: 80,
          attack: 0,
          defense: 0,
          armor: 16,
          weight: 7000,
          imbuementSlots: 0,
          slot: "armor",
          protection: { death: 3 },
          classification: 2,
        },
        {
          itemId: 8863,
          name: "yalahari leg piece",
          count: 1,
          minLevel: 80,
          attack: 0,
          defense: 0,
          armor: 8,
          weight: 6500,
          imbuementSlots: 0,
          slot: "legs",
          skillBonuses: { distance: 2 },
          protection: { death: 5 },
          classification: 2,
        },
        {
          itemId: 8864,
          name: "yalahari mask",
          count: 1,
          minLevel: 80,
          attack: 0,
          defense: 0,
          armor: 5,
          weight: 3500,
          imbuementSlots: 1,
          imbuable: [
            { category: "mana-leech", maxTier: 3 },
            { category: "skill-magic", maxTier: 3 },
          ],
          slot: "helmet",
          magicLevelBonus: 2,
          classification: 2,
        },
      ],
    },
    {
      questId: "wrath",
      name: "The Wrath of the Emperor",
      outfitId: 344,
      minLevel: 80,
      locked: null,
      availableInMs: null,
      missions: [
        {
          kind: "kills",
          id: "wrath-lizards",
          name: "Mission 1",
          kills: 4903,
          count: 5000,
          done: false,
          shut: false,
          species: [
            {
              monster: "lizardSentinel",
              name: "Lizard Sentinel",
              outfitId: 114,
              huntId: "lizard-steppe-hunt",
              huntName: "Lizard Steppe",
            },
            {
              monster: "lizardTemplar",
              name: "Lizard Templar",
              outfitId: 113,
              huntId: "lizard-steppe-hunt",
              huntName: "Lizard Steppe",
            },
            {
              monster: "lizardSnakecharmer",
              name: "Lizard Snakecharmer",
              outfitId: 115,
              huntId: "lizard-steppe-hunt",
              huntName: "Lizard Steppe",
            },
            /* …5 more */,
          ],
        },
        {
          kind: "run",
          runId: "wrath-1",
          name: "Mission 2",
          locked: "mission",
          availableInMs: null,
          done: false,
        },
        {
          kind: "run",
          runId: "wrath-2",
          name: "Mission 3",
          locked: "mission",
          availableInMs: null,
          done: false,
        },
        /* …2 more */,
      ],
      completed: false,
      prizeItemId: null,
      prizePending: false,
      prizes: [
        {
          itemId: 11689,
          name: "elite draken helmet",
          count: 1,
          minLevel: 100,
          attack: 0,
          defense: 0,
          armor: 9,
          weight: 4300,
          imbuementSlots: 1,
          imbuable: [
            { category: "mana-leech", maxTier: 3 },
            { category: "skill-axe", maxTier: 3 },
            { category: "skill-sword", maxTier: 3 },
            /* …3 more */,
          ],
          slot: "helmet",
          skillBonuses: { distance: 1 },
          protection: { death: 3 },
          classification: 2,
        },
        {
          itemId: 11686,
          name: "royal draken mail",
          count: 1,
          minLevel: 100,
          attack: 0,
          defense: 0,
          armor: 16,
          weight: 13000,
          imbuementSlots: 0,
          slot: "armor",
          skillBonuses: { shielding: 3 },
          protection: { physical: 5 },
          classification: 2,
        },
        {
          itemId: 11687,
          name: "royal scale robe",
          count: 1,
          minLevel: 100,
          attack: 0,
          defense: 0,
          armor: 12,
          weight: 4500,
          imbuementSlots: 0,
          slot: "armor",
          magicLevelBonus: 2,
          protection: { fire: 5 },
          classification: 2,
        },
      ],
    },
    /* …4 more */,
  ],
}
```

### `quick-sell-update`

Seen 16× in 5 views.

```ts
{
  itemIds: number[];
  routes: ((number | "depot" | "guild")[])[];
  guildItemIds: number[];
}
```

Example:

```ts
{
  type: "quick-sell-update",
  itemIds: [3552, 3003, 3336, /* …530 more */],
  routes: [[5878, "guild"], [17823, "depot"], [11484, "depot"], /* …82 more */],
  guildItemIds: [647, 946, 3492, /* …248 more */],
}
```

### `rmt-browse-result`

Seen 2× in 1 view.

```ts
{
  itemId: string;
  offers: {
    id: string;
    itemId: number | null;
    amount: number;
    prices: { brl?: number; coins?: number; usd?: number };
    endsAt: number;
    mine: boolean;
    who: string;
  }[];
}
```

Example:

```ts
{
  type: "rmt-browse-result",
  itemId: "all",
  offers: [
    {
      id: "8bcdfaa2-db19-408a-adc9-307e0df26e0a",
      itemId: null,
      amount: 10000100,
      prices: { brl: 450 },
      endsAt: 1797734109046,
      mine: false,
      who: "<player>",
    },
    {
      id: "c667169a-7bf6-4c3a-bb93-ac6c5ba02138",
      itemId: null,
      amount: 10000100,
      prices: { brl: 450 },
      endsAt: 1797734119233,
      mine: false,
      who: "<player>",
    },
    {
      id: "c9929f98-a2f4-4d39-a2cd-88ee97b94292",
      itemId: null,
      amount: 10000100,
      prices: { brl: 450 },
      endsAt: 1797734127129,
      mine: false,
      who: "<player>",
    },
    /* …297 more */,
  ],
}
```

### `rmt-enter`

Seen 1× in 1 view.

```ts
{
  ownedCounts: Record<id, number>;
  offerItemIds: number[];
  myOfferCount: number;
  offerLimit: number;
  feePercent: number;
  postingFeeCoins: number;
  postingNoticeDue: boolean;
  lanes: string[];
  coins: number;
  coinCentavosPer100: number;
  coinCentsPer100: number;
  moneyReady: boolean;
  stablecoinReady: boolean;
  historyAt: number;
}
```

Example:

```ts
{
  type: "rmt-enter",
  ownedCounts: { "813": 1, "3032": 1, "3033": 1, /* …41 more */ },
  offerItemIds: [14000, 22530, 8023, /* …178 more */],
  myOfferCount: 0,
  offerLimit: 20,
  feePercent: 5,
  postingFeeCoins: 10,
  postingNoticeDue: true,
  lanes: ["coins", "brl", "usd"],
  coins: 0,
  coinCentavosPer100: 1000,
  coinCentsPer100: 199,
  moneyReady: false,
  stablecoinReady: false,
  historyAt: 0,
}
```

### `scenario-terrain`

Seen 31× in 5 views.

```ts
{
  terrainId: string;
  tiles: {
    position: { x: number; y: number; z: number };
    ground: { uid: number; appearanceId: number } | null;
    items: { uid: number; appearanceId: number }[];
    blocked: boolean;
  }[];
}
```

Example:

```ts
{
  type: "scenario-terrain",
  terrainId: "otbm:thais.otbm:769c4551e28c",
  tiles: [
    {
      position: { x: 977, y: 984, z: 6 },
      ground: { uid: 3692679, appearanceId: 4515 },
      items: [
        { uid: 3692680, appearanceId: 4454 },
        { uid: 3692681, appearanceId: 6217 },
      ],
      blocked: false,
    },
    {
      position: { x: 977, y: 985, z: 6 },
      ground: { uid: 3692682, appearanceId: 4515 },
      items: [
        { uid: 3692683, appearanceId: 4450 },
        { uid: 3692684, appearanceId: 6218 },
      ],
      blocked: false,
    },
    {
      position: { x: 977, y: 986, z: 6 },
      ground: { uid: 3692685, appearanceId: 4515 },
      items: [{ uid: 3692686, appearanceId: 6218 }],
      blocked: false,
    },
    /* …40482 more */,
  ],
}
```

### `shop-offers`

Seen 1× in 1 view.

```ts
{
  shopName: string;
  quickSellItemIds: number[];
  offers: {
    itemId: number;
    name: string;
    buyPrice: number | null;
    sellPrice: number | null;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    imbuementSlots: number;
    slot: string | null;
    charges?: number;
    elementalDamage?: number;
    elementalType?: "earth" | "energy" | "fire" | "ice";
    range?: number;
    twoHanded?: boolean;
    attackSkill?: "axe" | "club" | "distance" | "sword";
    protection?: {
      earth?: number;
      holy?: number;
      ice?: number;
      fire?: number;
      death?: number;
      lifedrain?: number;
      manadrain?: number;
      energy?: number;
      physical?: number;
    };
    imbuable?: { category: string; maxTier: number }[];
    classification?: number;
    skillBonuses?: {
      club?: number;
      sword?: number;
      shielding?: number;
      axe?: number;
      fist?: number;
      distance?: number;
    };
    durationMs?: number;
    speedBonus?: number;
    magicLevelBonus?: number;
    regeneration?: { health: number; mana: number };
  }[];
}
```

Example:

```ts
{
  type: "shop-offers",
  shopName: "City Shop",
  quickSellItemIds: [3412, 3336, 3277, /* …397 more */],
  offers: [
    {
      itemId: 266,
      name: "health potion",
      buyPrice: null,
      sellPrice: 15,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 270,
      imbuementSlots: 0,
      slot: null,
    },
    {
      itemId: 236,
      name: "strong health potion",
      buyPrice: null,
      sellPrice: 35,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 290,
      imbuementSlots: 0,
      slot: null,
    },
    {
      itemId: 239,
      name: "great health potion",
      buyPrice: null,
      sellPrice: 68,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 310,
      imbuementSlots: 0,
      slot: null,
    },
    /* …1097 more */,
  ],
}
```

### `store-featured`

Seen 1× in 1 view.

```ts
{
  dayKey: string;
  endsAt: number;
  picks: {
    offerId: string;
    discountPercent: number;
    price: number;
    listPrice: number;
  }[];
}
```

Example:

```ts
{
  type: "store-featured",
  dayKey: "2026-12-13",
  endsAt: 1797217200000,
  picks: [
    {
      offerId: "outfit-beastmaster",
      discountPercent: 50,
      price: 435,
      listPrice: 870,
    },
    {
      offerId: "outfit-philosopher",
      discountPercent: 30,
      price: 525,
      listPrice: 750,
    },
    {
      offerId: "outfit-arena-champion",
      discountPercent: 30,
      price: 609,
      listPrice: 870,
    },
    /* …3 more */,
  ],
}
```

### `store-offers`

Seen 1× in 1 view.

```ts
{
  categories: { id: string; name: string; blurb: string }[];
  offers: {
    id: string;
    categoryId: string;
    name: string;
    price: number;
    packGroup?: "starter-pack-adept" | "starter-pack-basic" | "starter-pack-master";
    packVariant?: string;
    bundle?: {
      premiumDays: number;
      preyWildcards: number;
      items: { itemId: number; count: number; label: string }[];
    };
    description: string;
    featured?: boolean;
    badge?: string;
    itemId?: number;
    count?: number;
    trains?: "axe" | "club" | "distance" | "magic" | "shielding" | "sword";
    maxQuantity?: number;
    preyWildcards?: number;
    preySlot?: boolean;
    blessingIds?: ("blood-of-the-mountain" | "embrace-of-tibia" | "fire-of-the-suns" | "heart-of-the-mountain" | "spark-of-the-phoenix" | "spiritual-shielding" | "wisdom-of-solitude")[];
    nameChangeCredits?: number;
    premiumDays?: number;
    outfitIds?: number[];
    mountId?: number;
  }[];
}
```

Example:

```ts
{
  type: "store-offers",
  categories: [
    {
      id: "featured",
      name: "Featured",
      blurb: "Three outfits and three mounts, renewed daily. In each group: one at 50% off and two at 30% off.",
    },
    {
      id: "starter",
      name: "Starter Packs",
      blurb: "A month of premium, an exercise weapon of your choice, prey wildcards and experience scrolls — bundl…",
    },
    {
      id: "premium",
      name: "Premium Time",
      blurb: "Premium days for your whole account — +20% experience on every kill, the second prey slot, the premi…",
    },
    /* …7 more */,
  ],
  offers: [
    {
      id: "starter-pack-basic-sword",
      categoryId: "starter",
      name: "Starter Pack",
      price: 370,
      packGroup: "starter-pack-basic",
      packVariant: "Sword",
      bundle: {
        premiumDays: 30,
        preyWildcards: 20,
        items: [
          {
            itemId: 28552,
            count: 1,
            label: "An exercise weapon of your choice (500 charges)",
          },
          { itemId: 14758, count: 1, label: "Experience Scroll" },
        ],
      },
      description: "Everything a new character needs for its first month: 30 days of premium time, an exercise weapon of…",
    },
    {
      id: "starter-pack-basic-axe",
      categoryId: "starter",
      name: "Starter Pack",
      price: 370,
      packGroup: "starter-pack-basic",
      packVariant: "Axe",
      bundle: {
        premiumDays: 30,
        preyWildcards: 20,
        items: [
          {
            itemId: 28553,
            count: 1,
            label: "An exercise weapon of your choice (500 charges)",
          },
          { itemId: 14758, count: 1, label: "Experience Scroll" },
        ],
      },
      description: "Everything a new character needs for its first month: 30 days of premium time, an exercise weapon of…",
    },
    {
      id: "starter-pack-basic-club",
      categoryId: "starter",
      name: "Starter Pack",
      price: 370,
      packGroup: "starter-pack-basic",
      packVariant: "Club",
      bundle: {
        premiumDays: 30,
        preyWildcards: 20,
        items: [
          {
            itemId: 28554,
            count: 1,
            label: "An exercise weapon of your choice (500 charges)",
          },
          { itemId: 14758, count: 1, label: "Experience Scroll" },
        ],
      },
      description: "Everything a new character needs for its first month: 30 days of premium time, an exercise weapon of…",
    },
    /* …249 more */,
  ],
}
```

### `system-message`

Seen 190× in 5 views.

```ts
{
  text: string;
  template?: string;
  params?: {
    from?: string | number;
    name?: string;
    count?: number;
    amount?: number;
    item?: string;
    hunt?: string;
    items?: string;
    gold?: number;
    to?: number;
    fate?: string;
    replacementLeft?: string;
    skill?: string;
    level?: number;
    replacementLast?: string;
    monster?: string;
    cap?: number;
    boss?: string;
    stage?: number;
    percent?: number;
  };
}
```

Example:

```ts
{
  type: "system-message",
  text: "Your life ring crumbled to dust. You put on another (88 left).",
  template: "Your {item} {fate}. {replacementLeft}",
  params: {
    item: "life ring",
    fate: "crumbled to dust",
    replacementLeft: "You put on another (88 left).",
  },
}
```

### `titles-state`

Seen 16× in 5 views.

```ts
{ unlocked: unknown[]; selected: null }
```

Example:

```ts
{ type: "titles-state", unlocked: [], selected: null }
```

### `trade-closed`

Seen 2× in 2 views.

```ts
{ reason: string }
```

Example:

```ts
{ type: "trade-closed", reason: "completed" }
```

### `trade-requested`

Seen 1× in 1 view.

```ts
{ fromId: number; fromName: string }
```

Example:

```ts
{ type: "trade-requested", fromId: 748812, fromName: "<player>" }
```

### `trade-session`

Seen 26× in 2 views.

```ts
{
  partnerId: number;
  partnerName: string;
  mine: {
    items: {
      uid: number;
      itemId: number;
      count: number;
      cumulative: boolean;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
    }[];
    gold: number;
    ready: boolean;
    confirmed: boolean;
  };
  theirs: {
    items: {
      uid: number;
      itemId: number;
      count: number;
      cumulative: boolean;
      name: string;
      attack: number;
      defense: number;
      armor: number;
      weight: number;
    }[];
    gold: number;
    ready: boolean;
    confirmed: boolean;
  };
}
```

Example:

```ts
{
  type: "trade-session",
  partnerId: 748765,
  partnerName: "<player>",
  mine: { items: [], gold: 0, ready: false, confirmed: false },
  theirs: {
    items: [
      {
        uid: 2074628,
        itemId: 11447,
        count: 5,
        cumulative: true,
        name: "battle stone",
        attack: 0,
        defense: 0,
        armor: 0,
        weight: 150,
      },
    ],
    gold: 0,
    ready: false,
    confirmed: false,
  },
}
```

### `training-update`

Seen 15× in 5 views.

```ts
{ active: boolean }
```

Example:

```ts
{ type: "training-update", active: false }
```

### `tutorial-update`

Seen 16× in 5 views.

```ts
{ step: "done" }
```

Example:

```ts
{ type: "tutorial-update", step: "done" }
```

### `twitch-state`

Seen 20× in 4 views.

```ts
{
  available: boolean;
  linked: boolean;
  channel: "hunteratv";
  login?: string;
  displayName?: string;
  revoked?: boolean;
  broadcast?: boolean;
  following?: boolean;
}
```

Example:

```ts
{
  type: "twitch-state",
  available: true,
  linked: true,
  login: "<account>",
  displayName: "<account>",
  revoked: false,
  broadcast: true,
  following: true,
  channel: "hunteratv",
}
```

### `valuables-offers`

Seen 1× in 1 view.

```ts
{
  shopName: string;
  offers: {
    itemId: number;
    name: string;
    buyPrice: number;
    sellPrice: null;
    attack: number;
    defense: number;
    armor: number;
    weight: number;
    imbuementSlots: number;
    slot: "amulet" | "armor" | "boots" | "helmet" | "legs" | "shield" | "weapon" | null;
    magicLevelBonus?: number;
    protection?: {
      physical?: number;
      earth?: number;
      ice?: number;
      energy?: number;
      fire?: number;
      death?: number;
    };
    durationMs?: number;
    currency: { itemId: number; name: string };
    extraCosts?: { itemId: number; name: string; count: number }[];
    skillBonuses?: {
      club?: number;
      axe?: number;
      sword?: number;
      distance?: number;
      shielding?: number;
    };
    imbuable?: { category: string; maxTier: number }[];
    classification?: number;
    speedBonus?: number;
    attackSkill?: "axe" | "club" | "distance" | "sword";
    range?: number;
    twoHanded?: boolean;
  }[];
  wallet: { itemId: number; count: number }[];
}
```

Example:

```ts
{
  type: "valuables-offers",
  shopName: "Valuables",
  offers: [
    {
      itemId: 30403,
      name: "enchanted theurgic amulet",
      buyPrice: 2,
      sellPrice: null,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 500,
      imbuementSlots: 0,
      slot: "amulet",
      magicLevelBonus: 3,
      protection: { physical: 3, earth: 14 },
      durationMs: 7200000,
      currency: { itemId: 22516, name: "silver token" },
      extraCosts: [{ itemId: 30401, name: "amulet of theurgy", count: 1 }],
    },
    {
      itemId: 39233,
      name: "enchanted turtle amulet",
      buyPrice: 2,
      sellPrice: null,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 480,
      imbuementSlots: 0,
      slot: "amulet",
      skillBonuses: { club: 3, axe: 3, sword: 3 },
      protection: { physical: 7, ice: 15 },
      durationMs: 7200000,
      currency: { itemId: 22516, name: "silver token" },
      extraCosts: [{ itemId: 39235, name: "turtle amulet", count: 1 }],
    },
    {
      itemId: 30344,
      name: "enchanted pendulet",
      buyPrice: 2,
      sellPrice: null,
      attack: 0,
      defense: 0,
      armor: 0,
      weight: 650,
      imbuementSlots: 0,
      slot: "amulet",
      skillBonuses: { distance: 3 },
      protection: { physical: 5, energy: 18 },
      durationMs: 7200000,
      currency: { itemId: 22516, name: "silver token" },
      extraCosts: [{ itemId: 29429, name: "pendulet", count: 1 }],
    },
    /* …42 more */,
  ],
  wallet: [
    { itemId: 22516, count: 0 },
    { itemId: 22083, count: 0 },
    { itemId: 28824, count: 0 },
    /* …7 more */,
  ],
}
```

### `vip-list`

Seen 36× in 5 views.

```ts
{
  entries: {
    name: string;
    online: boolean;
    level?: number;
    vocation?: "druid" | "knight" | "paladin" | "sorcerer";
    lastSeenAt?: number;
  }[];
}
```

Example:

```ts
{
  type: "vip-list",
  entries: [
    {
      name: "<player>",
      online: false,
      level: 212,
      lastSeenAt: 1797043910082,
      vocation: "sorcerer",
    },
    { name: "<player>", online: true, level: 256, vocation: "sorcerer" },
    { name: "<player>", online: true, level: 257, vocation: "druid" },
    /* …3 more */,
  ],
}
```

### `vip-status`

Seen 45× in 5 views.

```ts
{
  name: string;
  online: boolean;
  level: number;
  vocation: "druid" | "knight" | "paladin" | "sorcerer";
  lastSeenAt?: number;
}
```

Example:

```ts
{
  type: "vip-status",
  name: "<player>",
  online: false,
  level: 256,
  lastSeenAt: 1797190559762,
  vocation: "sorcerer",
}
```

### `welcome`

Seen 16× in 5 views.

```ts
{ playerId: number }
```

Example:

```ts
{ type: "welcome", playerId: 1285345 }
```

### `wheel-state`

Seen 30× in 5 views.

```ts
{
  slots: number[];
  points: number;
  editable: "add";
  gate: "open";
  resetGold: number;
}
```

Example:

```ts
{
  type: "wheel-state",
  slots: [0, 0, 0, /* …33 more */],
  points: 214,
  editable: "add",
  gate: "open",
  resetGold: 1000000,
}
```

### `window-layout`

Seen 16× in 5 views.

```ts
{
  windows: {
    inventory: {
      open: boolean;
      size: { satchelRows: number; backpackRows: number };
      pos: { x: number; y: number };
    };
    loot: {
      open: boolean;
      size?: { height: number; expanded?: number };
      pos: { x: number; y: number };
    };
    analyzer: {
      open: boolean;
      pos: { x: number; y: number };
      size?: { wide: number; height: number; minimized: number };
    };
    character: { open: boolean; pos?: { x: number; y: number } };
    cyclopedia: { open: boolean; pos?: { x: number; y: number } };
    friends: {
      open: boolean;
      pos: { x: number; y: number };
      size?: { minimized: number };
    };
    hunt: { open: boolean; pos?: { x: number; y: number } };
    prey: { open: boolean; pos?: { x: number; y: number } };
    highscores?: { open: boolean };
    guild: { open: boolean; pos?: { x: number; y: number } };
    expeditions: { open: boolean; pos: { x: number; y: number } };
    bestiary: {
      open: boolean;
      size: { huntFolded?: number; height?: number };
      pos: { x: number; y: number };
      picks: unknown[];
    };
    "prey-tracker": { open: boolean; pos: { x: number; y: number } };
    chat?: {
      open?: boolean;
      pos?: { x: number; y: number };
      size?: { width: number; height: number };
    };
    imbuements?: { open: boolean; pos?: { x: number; y: number } };
    equipment?: { open: boolean };
  };
}
```

Example:

```ts
{
  type: "window-layout",
  windows: {
    inventory: {
      open: true,
      size: { satchelRows: 5, backpackRows: 8.5 },
      pos: { x: 2079, y: 65 },
    },
    loot: { open: true, size: { height: 155 }, pos: { x: 8, y: 1260 } },
    analyzer: {
      open: true,
      size: { wide: 1, height: 440, minimized: 0 },
      pos: { x: 1579, y: 65 },
    },
    character: { open: false, pos: { x: 962, y: 298 } },
    cyclopedia: { open: false, pos: { x: 248, y: 264 } },
    friends: { open: false, size: { minimized: 0 }, pos: { x: 561, y: 511 } },
    hunt: { open: false, pos: { x: 939, y: 276 } },
    prey: { open: false, pos: { x: 963, y: 413 } },
    chat: { size: { width: 300, height: 166 } },
    highscores: { open: false },
    guild: { open: false, pos: { x: 752, y: 264 } },
    expeditions: { open: true, pos: { x: 0, y: 65 } },
    bestiary: { open: true, size: { height: 398 }, pos: { x: 212, y: 65 }, picks: [] },
    imbuements: { open: false, pos: { x: 548, y: 264 } },
    equipment: { open: false },
    "prey-tracker": { open: true, pos: { x: 0, y: 372 } },
  },
}
```

### `world-effect`

Seen 84515× in 5 views.

```ts
{
  position: { x: number; y: number; z: number };
  appearanceId: number;
  monster?: boolean;
  delayMs?: number;
}
```

Example:

```ts
{
  type: "world-effect",
  position: { x: 1060, y: 1020, z: 10 },
  appearanceId: 14,
  monster: true,
}
```

### `xp-scroll-state`

Seen 17× in 5 views.

```ts
{
  offerId: "experience-scroll";
  boughtToday: number;
  nextPrice: number;
  resetsAtMs: number;
}
```

Example:

```ts
{
  type: "xp-scroll-state",
  offerId: "experience-scroll",
  boughtToday: 0,
  nextPrice: 30,
  resetsAtMs: 1797217200000,
}
```

## From the client

### `account-chest`

Seen 6× in 1 view.

```ts
{
  op: string;
  slot?: number;
  from?: { container: string; index: number };
  amount?: number;
  pileId?: string;
}
```

Example:

```ts
{
  type: "account-chest",
  op: "deposit-item",
  from: { container: "backpack", index: 0 },
}
```

Answered by: `account-chest-update` (6/6), `inventory-delta` (5/6), `player-stats` (5/6), `depot-update` (5/6), `creature-disappear` (1/6).

### `authenticate`

Seen 16× in 5 views.

```ts
{ clientVersion: string; ticket: string }
```

Example:

```ts
{
  type: "authenticate",
  clientVersion: "0.3.0+e0",
  ticket: "[redacted, 43 chars]",
}
```

Answered by: `welcome` (16/16), `battle-settings-update` (16/16), `coins` (16/16), `player-outfits` (16/16), `player-mounts` (16/16), `titles-state` (16/16), `prey-state` (16/16), `blessings-status` (16/16).

### `battle-settings`

Seen 12× in 3 views.

```ts
{
  settings: {
    kite?: boolean;
    stance: "aggressive" | "balanced" | "defensive";
    movement: "chase" | "keep-distance";
    keepDistance: number;
    targetStrategy: "follow-party-leader" | "nearest";
  };
}
```

Example:

```ts
{
  type: "battle-settings",
  settings: {
    kite: true,
    stance: "aggressive",
    movement: "keep-distance",
    keepDistance: 2,
    targetStrategy: "nearest",
  },
}
```

Answered by: `ground-item-disappear` (2/12), `action-fired` (2/12), `creature-restore` (1/12), `player-stats` (1/12), `inventory-delta` (1/12), `daily-boss-status` (1/12), `quest-status` (1/12), `twitch-state` (1/12).

### `bosstiary-request`

Seen 2× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "bosstiary-request" }
```

Answered by: `bosstiary` (2/2), `creature-appear` (1/2).

### `change-hunt`

Seen 1× in 1 view.

```ts
{ huntId: string; tier: number }
```

Example:

```ts
{ type: "change-hunt", huntId: "werelion-hunt", tier: 0 }
```

Answered by: `system-message` (1/1), `hunt-team-invited` (1/1), `hunt-team-invite-cancelled` (1/1), `hunt-leave-pending` (1/1), `player-stats` (1/1), `creature-disappear` (1/1), `loot-drop` (1/1), `inventory-delta` (1/1).

### `client-ready`

Seen 64× in 4 views.

```ts
{}
```

Example:

```ts
{ type: "client-ready" }
```

Answered by: `player-stats` (10/64), `player-target` (7/64), `inventory-delta` (6/64), `creature-restore` (5/64), `hunt-quick-sell-state` (2/64), `creature-disappear` (2/64), `bestiary-progress` (2/64), `creature-appear` (2/64).

### `cyclopedia-request`

Seen 13× in 4 views.

```ts
{}
```

Example:

```ts
{ type: "cyclopedia-request" }
```

Answered by: `twitch-state` (13/13), `death-film-offer` (13/13), `vip-list` (13/13), `cyclopedia-catalog` (13/13), `party-finder-state` (12/13), `player-stats` (4/13), `inventory-delta` (4/13), `creature-appear` (4/13).

### `daily-boss-open`

Seen 25× in 2 views.

```ts
{ bossId: "all" | "yalahar" | null }
```

Example:

```ts
{ type: "daily-boss-open", bossId: "all" }
```

Answered by: `daily-boss-status` (13/25), `quest-status` (13/25), `daily-boss-rooms` (13/25), `hunt-team-invited` (7/25), `hunt-pending` (6/25), `creature-restore` (3/25), `inventory-delta` (3/25), `creature-disappear` (3/25).

### `death-film-request`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "death-film-request" }
```

Answered by: `death-film` (1/1).

### `depot-close`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "depot-close" }
```

### `depot-open`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "depot-open" }
```

Answered by: `depot-update` (1/1).

### `destroy-backpack-item`

Seen 1× in 1 view.

```ts
{ uid: number; all: boolean }
```

Example:

```ts
{ type: "destroy-backpack-item", uid: 2404282, all: false }
```

### `equip-item`

Seen 4× in 1 view.

```ts
{
  ref: {
    container: "backpack" | "depot" | "satchel";
    index: number;
    uid?: number;
  };
}
```

Example:

```ts
{
  type: "equip-item",
  ref: { container: "depot", index: 30, uid: 2409235 },
}
```

Answered by: `inventory-delta` (3/4), `player-stats` (3/4), `depot-update` (3/4), `player-target` (1/4), `ground-item-disappear` (1/4).

### `guild-bank-deposit-gold`

Seen 1× in 1 view.

```ts
{ amount: number }
```

Example:

```ts
{ type: "guild-bank-deposit-gold", amount: 1 }
```

Answered by: `inventory-delta` (1/1), `guild-info` (1/1), `system-message` (1/1), `player-stats` (1/1).

### `guild-bank-deposit-items`

Seen 1× in 1 view.

```ts
{ itemId: number; amount: number }
```

Example:

```ts
{ type: "guild-bank-deposit-items", itemId: 6499, amount: 1 }
```

Answered by: `inventory-delta` (1/1), `guild-info` (1/1), `system-message` (1/1), `player-stats` (1/1).

### `guild-directory-request`

Seen 2× in 1 view.

```ts
{ page: number; openOnly: boolean }
```

Example:

```ts
{ type: "guild-directory-request", page: 0, openOnly: false }
```

Answered by: `guild-directory` (2/2), `guild-info` (1/2).

### `guild-info-request`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "guild-info-request" }
```

Answered by: `guild-directory` (1/1), `guild-info` (1/1).

### `hunt-quick-sell`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "hunt-quick-sell" }
```

Answered by: `system-message` (1/1), `inventory-delta` (1/1), `hunt-quick-sell-state` (1/1), `guild-info` (1/1), `player-stats` (1/1), `creature-restore` (1/1), `ground-item-disappear` (1/1), `creature-disappear` (1/1).

### `ignore-add`

Seen 1× in 1 view.

```ts
{ name: string }
```

Example:

```ts
{ type: "ignore-add", name: "<player>" }
```

Answered by: `ignore-list` (1/1).

### `ignore-remove`

Seen 1× in 1 view.

```ts
{ name: string }
```

Example:

```ts
{ type: "ignore-remove", name: "<player>" }
```

Answered by: `ignore-list` (1/1).

### `leave-hunt`

Seen 3× in 2 views.

```ts
{}
```

Example:

```ts
{ type: "leave-hunt" }
```

Answered by: `hunt-leave-pending` (3/3), `loot-drop` (1/3), `player-stats` (1/3), `inventory-delta` (1/3).

### `logout`

Seen 1× in 1 view.

```ts
{ keepHunting: boolean; keepTraining: boolean }
```

Example:

```ts
{ type: "logout", keepHunting: false, keepTraining: false }
```

### `loot-take`

Seen 2× in 1 view.

```ts
{ uid: number; auto: boolean }
```

Example:

```ts
{ type: "loot-take", uid: 2769117, auto: true }
```

Answered by: `player-stats` (1/2), `party-costs-settled` (1/2), `instance-enter` (1/2), `loot-update` (1/2).

### `market-accept-offer`

Seen 1× in 1 view.

```ts
{ offerId: string; amount: number }
```

Example:

```ts
{
  type: "market-accept-offer",
  offerId: "6cf6508f-f70a-4042-be38-9ee440c095b7",
  amount: 1,
}
```

Answered by: `market-result` (1/1), `market-browse-result` (1/1), `system-message` (1/1), `inventory-delta` (1/1), `market-owned` (1/1), `market-own-offers` (1/1), `market-enter` (1/1).

### `market-browse`

Seen 12× in 1 view.

```ts
{ itemId: number | null }
```

Example:

```ts
{ type: "market-browse", itemId: 16139 }
```

Answered by: `market-browse-result` (12/12), `creature-restore` (2/12), `inventory-delta` (2/12), `creature-appear` (1/12), `loot-drop` (1/12), `market-owned` (1/12).

### `market-cancel-offer`

Seen 3× in 1 view.

```ts
{ offerId: string }
```

Example:

```ts
{
  type: "market-cancel-offer",
  offerId: "843a32db-1095-447a-8c87-aee689ba1064",
}
```

Answered by: `market-result` (3/3), `market-browse-result` (2/3), `system-message` (2/3), `inventory-delta` (2/3), `market-own-offers` (2/3), `market-enter` (2/3), `market-owned` (1/3).

### `market-close`

Seen 3× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "market-close" }
```

Answered by: `player-stats` (1/3).

### `market-create-offer`

Seen 2× in 1 view.

```ts
{
  kind: string;
  itemId: number;
  amount: number;
  piecePrice: number;
  anonymous: boolean;
}
```

Example:

```ts
{
  type: "market-create-offer",
  kind: "buy",
  itemId: 16139,
  amount: 1,
  piecePrice: 1,
  anonymous: true,
}
```

Answered by: `market-browse-result` (2/2), `market-result` (2/2), `inventory-delta` (2/2), `market-own-offers` (2/2), `market-enter` (2/2), `market-owned` (1/2).

### `market-open`

Seen 3× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "market-open" }
```

Answered by: `market-items` (3/3), `market-enter` (3/3), `market-browse-result` (3/3), `proficiency-state` (1/3), `creature-appear` (1/3).

### `mounts-refresh`

Seen 9× in 2 views.

```ts
{}
```

Example:

```ts
{ type: "mounts-refresh" }
```

Answered by: `player-mounts` (9/9), `death-history` (9/9), `player-stats` (2/9).

### `move-item`

Seen 5× in 1 view.

```ts
{
  from: {
    container: "backpack" | "depot" | "equipment" | "satchel";
    index?: number;
    uid?: number;
    slot?: string;
  };
  to: {
    container: "backpack" | "depot" | "equipment" | "satchel";
    index?: number;
    slot?: string;
  };
  count?: number;
}
```

Example:

```ts
{
  type: "move-item",
  from: { container: "depot", index: 31, uid: 2381794 },
  to: { container: "backpack", index: 16 },
  count: 5,
}
```

Answered by: `inventory-delta` (5/5), `player-stats` (5/5), `depot-update` (3/5), `account-chest-update` (1/5).

### `party-costs-offer`

Seen 3× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "party-costs-offer" }
```

Answered by: `system-message` (3/3), `ground-item-disappear` (1/3), `creature-appear` (1/3), `inventory-delta` (1/3), `loot-drop` (1/3), `ground-item-appear` (1/3), `player-stats` (1/3), `player-target` (1/3).

### `party-follow-leader`

Seen 5× in 3 views.

```ts
{ on: boolean }
```

Example:

```ts
{ type: "party-follow-leader", on: true }
```

Answered by: `system-message` (5/5), `creature-appear` (2/5), `creature-disappear` (2/5), `inventory-delta` (2/5), `player-stats` (2/5), `bestiary-progress` (1/5), `proficiency-state` (1/5), `hunt-team-invited` (1/5).

### `party-invite-name`

Seen 2× in 1 view.

```ts
{ name: string }
```

Example:

```ts
{ type: "party-invite-name", name: "<player>" }
```

Answered by: `system-message` (1/2).

### `party-leave`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "party-leave" }
```

Answered by: `party-costs-cancelled` (1/1).

### `party-pass-leader`

Seen 2× in 2 views.

```ts
{ targetId: number }
```

Example:

```ts
{ type: "party-pass-leader", targetId: 6825 }
```

Answered by: `system-message` (2/2), `creature-restore` (2/2), `inventory-delta` (2/2), `ground-item-disappear` (2/2), `player-stats` (1/2), `creature-disappear` (1/2), `loot-drop` (1/2), `ground-item-appear` (1/2).

### `party-respond`

Seen 2× in 1 view.

```ts
{ accept: boolean; followLeader: boolean }
```

Example:

```ts
{ type: "party-respond", accept: true, followLeader: true }
```

Answered by: `system-message` (2/2).

### `ping`

Seen 1245× in 5 views.

```ts
{ t: number }
```

Example:

```ts
{ type: "ping", t: 461739.6000000015 }
```

### `prey-list-reroll`

Seen 22× in 3 views.

```ts
{ slot: number }
```

Example:

```ts
{ type: "prey-list-reroll", slot: 0 }
```

Answered by: `inventory-delta` (22/22), `prey-result` (22/22), `prey-state` (22/22), `player-stats` (1/22).

### `prey-pick`

Seen 2× in 2 views.

```ts
{ slot: number; index: number }
```

Example:

```ts
{ type: "prey-pick", slot: 0, index: 1 }
```

Answered by: `prey-result` (2/2), `prey-state` (2/2).

### `proficiency-choose`

Seen 1× in 1 view.

```ts
{ itemId: number; level: number; index: number }
```

Example:

```ts
{ type: "proficiency-choose", itemId: 3297, level: 0, index: 0 }
```

Answered by: `proficiency-state` (1/1), `inventory-delta` (1/1), `player-stats` (1/1).

### `request-death-history`

Seen 11× in 2 views.

```ts
{}
```

Example:

```ts
{ type: "request-death-history" }
```

Answered by: `death-history` (11/11), `player-mounts` (10/11), `player-stats` (2/11).

### `rmt-browse`

Seen 1× in 1 view.

```ts
{ itemId: string }
```

Example:

```ts
{ type: "rmt-browse", itemId: "all" }
```

Answered by: `rmt-browse-result` (1/1).

### `rmt-close`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "rmt-close" }
```

### `rmt-open`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "rmt-open" }
```

Answered by: `rmt-enter` (1/1), `rmt-browse-result` (1/1).

### `set-action-slot`

Seen 4× in 1 view.

```ts
{
  slot: number;
  rule: {
    spellId: "lesser-front-sweep" | "protector";
    conditions: {
      subject: string;
      attribute: string;
      operator: string;
      value: number;
      percent: boolean;
    }[];
  } | null;
}
```

Example:

```ts
{
  type: "set-action-slot",
  slot: 6,
  rule: {
    spellId: "lesser-front-sweep",
    conditions: [
      {
        subject: "area",
        attribute: "targets",
        operator: ">=",
        value: 2,
        percent: false,
      },
    ],
  },
}
```

Answered by: `action-bar-update` (4/4), `creature-restore` (2/4).

### `set-outfit`

Seen 6× in 1 view.

```ts
{
  outfitId: number;
  colors: { body: number; feet: number; head: number; legs: number };
  addons: number;
  mountId: number | null;
}
```

Example:

```ts
{
  type: "set-outfit",
  outfitId: 128,
  colors: { body: 0, feet: 0, head: 0, legs: 0 },
  addons: 0,
  mountId: 387,
}
```

Answered by: `creature-outfit` (6/6), `player-mounts` (6/6), `death-history` (6/6).

### `set-window-layout`

Seen 64× in 4 views.

```ts
{
  windows: {
    inventory: {
      open: boolean;
      size: { satchelRows: number; backpackRows: number };
      pos: { x: number; y: number };
    };
    loot: {
      open: boolean;
      pos: { x: number; y: number };
      size?: { height: number; expanded?: number };
    };
    analyzer: {
      open: boolean;
      pos: { x: number; y: number };
      size?: { wide: number; height: number; minimized: number };
    };
    character: { open: boolean; pos?: { x: number; y: number } };
    cyclopedia: { open: boolean; pos?: { x: number; y: number } };
    friends: {
      open: boolean;
      size?: { minimized: number };
      pos: { x: number; y: number };
    };
    hunt: { open: boolean; pos?: { x: number; y: number } };
    prey: { open: boolean; pos?: { x: number; y: number } };
    chat?: {
      open?: boolean;
      pos?: { x: number; y: number };
      size?: { width: number; height: number };
    };
    highscores?: { open: boolean };
    guild: { open: boolean; pos?: { x: number; y: number } };
    expeditions: { open: boolean; pos: { x: number; y: number } };
    bestiary: {
      open: boolean;
      size: { height?: number; huntFolded?: number };
      pos: { x: number; y: number };
      picks: unknown[];
    };
    imbuements?: { open: boolean; pos?: { x: number; y: number } };
    "prey-tracker": { open: boolean; pos: { x: number; y: number } };
    equipment?: { open: boolean };
  };
}
```

Example:

```ts
{
  type: "set-window-layout",
  windows: {
    inventory: {
      open: true,
      size: { satchelRows: 5, backpackRows: 8.5 },
      pos: { x: 2079, y: 65 },
    },
    loot: { open: true, size: { height: 155 }, pos: { x: 8, y: 1260 } },
    analyzer: {
      open: true,
      size: { wide: 1, height: 440, minimized: 0 },
      pos: { x: 1579, y: 65 },
    },
    character: { open: true, pos: { x: 962, y: 298 } },
    cyclopedia: { open: false, pos: { x: 248, y: 264 } },
    friends: { open: false, size: { minimized: 0 }, pos: { x: 561, y: 511 } },
    hunt: { open: false, pos: { x: 939, y: 276 } },
    prey: { open: false, pos: { x: 963, y: 413 } },
    chat: { size: { width: 300, height: 166 } },
    highscores: { open: false },
    guild: { open: false, pos: { x: 752, y: 264 } },
    expeditions: { open: true, pos: { x: 0, y: 65 } },
    bestiary: { open: true, size: { height: 398 }, pos: { x: 212, y: 65 }, picks: [] },
    imbuements: { open: false, pos: { x: 548, y: 264 } },
    equipment: { open: false },
    "prey-tracker": { open: true, pos: { x: 0, y: 372 } },
  },
}
```

Answered by: `player-stats` (7/64), `player-mounts` (4/64), `death-history` (4/64), `daily-boss-rooms` (3/64), `creature-disappear` (3/64), `creature-appear` (2/64), `inventory-delta` (2/64), `bestiary-progress` (2/64).

### `shop-buy`

Seen 1× in 1 view.

```ts
{ itemId: number; amount: number }
```

Example:

```ts
{ type: "shop-buy", itemId: 21427, amount: 1 }
```

Answered by: `inventory-delta` (1/1), `market-owned` (1/1), `system-message` (1/1), `player-stats` (1/1), `valuables-offers` (1/1).

### `shop-open`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "shop-open" }
```

Answered by: `shop-offers` (1/1).

### `shop-quick-sell`

Seen 8× in 4 views.

```ts
{}
```

Example:

```ts
{ type: "shop-quick-sell" }
```

Answered by: `system-message` (8/8), `guild-info` (5/8), `inventory-delta` (1/8).

### `shop-sell`

Seen 1× in 1 view.

```ts
{ itemId: number; amount: number }
```

Example:

```ts
{ type: "shop-sell", itemId: 7368, amount: 4 }
```

### `start-hunt`

Seen 6× in 1 view.

```ts
{
  huntId: "falcon-bastion-hunt" | "warzone-1-hunt";
  tier: number;
  withTeam: boolean;
}
```

Example:

```ts
{
  type: "start-hunt",
  huntId: "warzone-1-hunt",
  tier: 2,
  withTeam: true,
}
```

Answered by: `hunt-team-invited` (6/6), `hunt-pending` (6/6), `creature-disappear` (1/6).

### `store-open`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "store-open" }
```

Answered by: `store-featured` (1/1), `store-offers` (1/1), `xp-scroll-state` (1/1).

### `trade-add-item`

Seen 3× in 2 views.

```ts
{ ref: { container: "backpack"; index: number } }
```

Example:

```ts
{ type: "trade-add-item", ref: { container: "backpack", index: 10 } }
```

Answered by: `system-message` (2/3), `trade-session` (2/3).

### `trade-confirm`

Seen 3× in 2 views.

```ts
{}
```

Example:

```ts
{ type: "trade-confirm" }
```

Answered by: `trade-session` (2/3), `creature-disappear` (1/3), `trade-closed` (1/3), `inventory-delta` (1/3), `player-stats` (1/3).

### `trade-ready`

Seen 7× in 2 views.

```ts
{ ready: boolean }
```

Example:

```ts
{ type: "trade-ready", ready: true }
```

Answered by: `trade-session` (7/7), `creature-disappear` (1/7), `player-stats` (1/7).

### `trade-request`

Seen 1× in 1 view.

```ts
{ targetId: number }
```

Example:

```ts
{ type: "trade-request", targetId: 748765 }
```

Answered by: `system-message` (1/1).

### `trade-respond`

Seen 1× in 1 view.

```ts
{ accept: boolean }
```

Example:

```ts
{ type: "trade-respond", accept: true }
```

Answered by: `trade-session` (1/1).

### `trade-set-gold`

Seen 2× in 2 views.

```ts
{ amount: number }
```

Example:

```ts
{ type: "trade-set-gold", amount: 100 }
```

Answered by: `trade-session` (2/2).

### `twitch-open`

Seen 19× in 4 views.

```ts
{}
```

Example:

```ts
{ type: "twitch-open" }
```

Answered by: `twitch-state` (19/19), `cyclopedia-catalog` (13/19), `death-film-offer` (10/19), `vip-list` (10/19), `party-finder-state` (9/19), `creature-appear` (5/19), `creature-restore` (4/19), `player-stats` (4/19).

### `twitch-watching`

Seen 418× in 4 views.

```ts
{ on: boolean }
```

Example:

```ts
{ type: "twitch-watching", on: true }
```

Answered by: `player-stats` (91/418), `creature-restore` (72/418), `prey-state` (37/418), `player-target` (31/418), `inventory-delta` (28/418), `bestiary-progress` (28/418), `proficiency-state` (28/418), `creature-critical` (26/418).

### `valuables-open`

Seen 1× in 1 view.

```ts
{}
```

Example:

```ts
{ type: "valuables-open" }
```

Answered by: `valuables-offers` (1/1).

### `vip-add`

Seen 1× in 1 view.

```ts
{ name: string }
```

Example:

```ts
{ type: "vip-add", name: "<player>" }
```

Answered by: `vip-list` (1/1).

### `vip-remove`

Seen 1× in 1 view.

```ts
{ name: string }
```

Example:

```ts
{ type: "vip-remove", name: "<player>" }
```

Answered by: `vip-list` (1/1).

### `walk`

Seen 16× in 3 views.

```ts
{ direction: "east" | "north" | "south" | "west" }
```

Example:

```ts
{ type: "walk", direction: "north" }
```

Answered by: `system-message` (1/16).

### `walk-stop`

Seen 16× in 3 views.

```ts
{}
```

Example:

```ts
{ type: "walk-stop" }
```

Answered by: `system-message` (1/16).

### `walk-to`

Seen 2× in 1 view.

```ts
{ target: { x: number; y: number; z: number } }
```

Example:

```ts
{ type: "walk-to", target: { x: 1039, y: 1043, z: 7 } }
```

### `wheel-save`

Seen 1× in 1 view.

```ts
{ slots: number[] }
```

Example:

```ts
{ type: "wheel-save", slots: [0, 0, 0, /* …33 more */] }
```

Answered by: `wheel-state` (1/1), `player-stats` (1/1).
