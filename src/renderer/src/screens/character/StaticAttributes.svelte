<script lang="ts">
  import type { SheetAttributes } from '@shared/views/CharacterSheet';
  import { describeTwitchBonus } from './describeTwitchBonus';
  import { partyShareBonus } from './partyShareBonus';
  import { shareRange } from './shareRange';
  import { SKILL_LOOKS } from './skillLooks';

  interface Props {
    /** null until the game said; every value then shows as unknown. */
    attributes: SheetAttributes | null;
    level: number | null;
    party: { vocation: string }[] | null;
    twitchBonusIds: string[];
  }

  let { attributes, level, party, twitchBonusIds }: Props = $props();

  const UNKNOWN = '—';
  /** The chips always there, lit while their bonus is on. */
  const TWITCH_CHIPS = [
    { id: 'twitch-stamina', label: 'Viewer' },
    { id: 'twitch-loot', label: 'Broadcast' },
    { id: 'twitch-follow', label: 'Follower' },
  ];

  const skills = $derived(
    Object.entries(SKILL_LOOKS).map(([id, look]) => ({
      ...look,
      id,
      skill: attributes?.skills.find((skill) => skill.id === id),
    })),
  );
  const combat = $derived([
    {
      label: 'Damage',
      value: attributes
        ? `${attributes.attackMin.toLocaleString()}-${attributes.attackMax.toLocaleString()}`
        : UNKNOWN,
    },
    { label: 'Armor', value: attributes?.armor.toLocaleString() ?? UNKNOWN },
    { label: 'Defense', value: attributes?.defense.toLocaleString() ?? UNKNOWN },
  ]);
  const rows = $derived.by(() => {
    const range = level === null ? null : shareRange(level);
    const bonus = partyShareBonus(party);

    return [
      {
        label: 'Bestiary damage',
        value: attributes ? `+${attributes.bestiaryDamage}%` : UNKNOWN,
      },
      { label: 'Share experience', value: range ? `${range.min} - ${range.max}` : UNKNOWN },
      { label: 'Party bonus', value: bonus === null ? UNKNOWN : `x${bonus.toFixed(1)}` },
    ];
  });
  const dustPercent = $derived(
    attributes && attributes.forgeDustCap > 0
      ? Math.max(0, Math.min(100, (attributes.forgeDust / attributes.forgeDustCap) * 100))
      : 0,
  );
</script>

<!-- Two columns of four: melee on the left, the rest on the right. -->
<ul
  class="grid grid-flow-col grid-cols-2 grid-rows-4 gap-x-5 gap-y-0.5 border-t border-line pt-2
    text-xs"
  aria-label="Skills"
>
  {#each skills as { id, label, shortLabel, skill } (id)}
    <li class="flex justify-between gap-2 whitespace-nowrap" title={label}>
      <span class="truncate text-ink-muted">{shortLabel}</span>
      <span class="font-mono">
        <span class="font-semibold">{skill?.level ?? UNKNOWN}</span>
        {#if skill && skill.bonus !== 0}
          <span class={skill.bonus > 0 ? 'text-gain' : 'text-loss'}>
            {skill.bonus > 0 ? '+' : ''}{skill.bonus}
          </span>
        {/if}
      </span>
    </li>
  {/each}
</ul>

<dl class="grid grid-cols-3 gap-2 border-t border-line pt-2 text-center">
  {#each combat as { label, value } (label)}
    <div class="flex min-w-0 flex-col-reverse">
      <dt class="text-xs text-ink-muted">{label}</dt>
      <dd class="font-mono text-sm font-semibold whitespace-nowrap text-gold">{value}</dd>
    </div>
  {/each}
</dl>

<dl class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-t border-line pt-2 text-xs">
  {#each rows as { label, value } (label)}
    <dt class="truncate text-ink-muted">{label}</dt>
    <dd class="text-right font-mono whitespace-nowrap">{value}</dd>
  {/each}
</dl>

<div class="flex flex-col gap-0.5 border-t border-line pt-2">
  <div class="flex items-baseline justify-between gap-2 text-xs whitespace-nowrap">
    <span class="font-semibold">Forge dust</span>
    <span class="font-mono text-ink-muted">
      {attributes?.forgeDust.toLocaleString() ?? UNKNOWN} /
      {attributes?.forgeDustCap.toLocaleString() ?? UNKNOWN}
    </span>
  </div>
  <!-- The numbers above say the same. -->
  <div class="h-2.5 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
    <div class="h-full bg-forge-dust" style:width="{dustPercent}%"></div>
  </div>
</div>

<ul class="grid grid-cols-3 gap-1 text-center text-xs" aria-label="Twitch bonuses">
  {#each TWITCH_CHIPS as { id, label } (id)}
    {@const isOn = twitchBonusIds.includes(id)}
    <li
      class={[
        'truncate rounded border px-1.5 py-0.5',
        isOn ? 'border-twitch text-twitch' : 'border-line text-ink-muted opacity-50',
      ]}
      title="{describeTwitchBonus(id)}{isOn ? '' : ' (off)'}"
    >
      {label}
    </li>
  {/each}
</ul>
