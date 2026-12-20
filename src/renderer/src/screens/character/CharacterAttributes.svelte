<script lang="ts">
  import Axe from '@lucide/svelte/icons/axe';
  import BowArrow from '@lucide/svelte/icons/bow-arrow';
  import Hammer from '@lucide/svelte/icons/hammer';
  import HandFist from '@lucide/svelte/icons/hand-fist';
  import Shield from '@lucide/svelte/icons/shield';
  import Sword from '@lucide/svelte/icons/sword';
  import WandSparkles from '@lucide/svelte/icons/wand-sparkles';
  import type { SheetAttributes } from '@shared/views/CharacterSheet';
  import { partyShareBonus } from './partyShareBonus';
  import { shareRange } from './shareRange';

  interface Props {
    attributes: SheetAttributes;
    level: number | null;
    party: { vocation: string }[] | null;
  }

  let { attributes, level, party }: Props = $props();

  const SKILLS = {
    fist: { label: 'Fist Fighting', icon: HandFist },
    club: { label: 'Club Fighting', icon: Hammer },
    sword: { label: 'Sword Fighting', icon: Sword },
    axe: { label: 'Axe Fighting', icon: Axe },
    distance: { label: 'Distance Fighting', icon: BowArrow },
    shielding: { label: 'Shielding', icon: Shield },
    magic: { label: 'Magic Level', icon: WandSparkles },
  };

  const range = $derived(level === null ? null : shareRange(level));
  const bonus = $derived(partyShareBonus(party));
  const { forgeDust, forgeDustCap } = $derived(attributes);
  const dustPercent = $derived(
    forgeDustCap > 0 ? Math.max(0, Math.min(100, (forgeDust / forgeDustCap) * 100)) : 0,
  );
  const isDustFull = $derived(forgeDustCap > 0 && forgeDust >= forgeDustCap);
  const combat = $derived([
    {
      label: 'Damage',
      value: `${attributes.attackMin.toLocaleString()}-${attributes.attackMax.toLocaleString()}`,
    },
    { label: 'Armor', value: attributes.armor.toLocaleString() },
    { label: 'Defense', value: attributes.defense.toLocaleString() },
  ]);
</script>

<ul
  class="grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] gap-x-2 gap-y-1 border-t
    border-line pt-2 text-xs"
  aria-label="Skills"
>
  {#each attributes.skills as skill (skill.id)}
    {@const { label, icon: Icon } = SKILLS[skill.id as keyof typeof SKILLS]}
    <li class="flex items-center gap-1" title={label}>
      <span class="text-ink-muted"><Icon size={14} aria-hidden="true" /></span>
      <span class="sr-only">{label}</span>
      <span class="font-mono font-semibold">{skill.level}</span>
      {#if skill.bonus !== 0}
        <span class={['font-mono', skill.bonus > 0 ? 'text-gain' : 'text-loss']}>
          {skill.bonus > 0 ? '+' : ''}{skill.bonus}
        </span>
      {/if}
    </li>
  {/each}
</ul>

<dl class="grid grid-cols-3 gap-2 border-t border-line pt-2 text-center">
  {#each combat as { label, value } (label)}
    <div class="flex flex-col-reverse">
      <dt class="text-xs text-ink-muted">{label}</dt>
      <dd class="font-mono text-sm font-semibold text-gold">{value}</dd>
    </div>
  {/each}
</dl>

<dl class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-t border-line pt-2 text-xs">
  <dt class="text-ink-muted">Bestiary damage</dt>
  <dd class="text-right font-mono">+{attributes.bestiaryDamage}%</dd>
  <dt class="text-ink-muted">Share experience</dt>
  <dd class="text-right font-mono">{range ? `${range.min} - ${range.max}` : '—'}</dd>
  {#if bonus !== null}
    <dt class="text-ink-muted">Party bonus</dt>
    <dd class="text-right font-mono">x{bonus.toFixed(1)}</dd>
  {/if}
</dl>

<div class="flex flex-col gap-0.5 border-t border-line pt-2">
  <div class="flex items-baseline justify-between gap-2 text-xs">
    <span class="font-semibold">Forge dust</span>
    <span class={['font-mono', isDustFull ? 'text-gold' : 'text-ink-muted']}>
      {forgeDust.toLocaleString()} / {forgeDustCap.toLocaleString()}
    </span>
  </div>
  <!-- The numbers above say the same. -->
  <div class="h-2.5 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
    <div class="h-full bg-forge-dust" style:width="{dustPercent}%"></div>
  </div>
</div>
