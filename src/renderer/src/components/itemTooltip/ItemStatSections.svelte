<script lang="ts">
  import type { ItemStatRows, StatRow } from './describeStats';

  interface Props {
    rows: ItemStatRows;
    /** The forge's, with the tier it is at; empty: none. */
    tierRows: StatRow[];
    tier: number | undefined;
  }

  let { rows, tierRows, tier }: Props = $props();

  const ELEMENTS: Record<string, { icon: string; classes: string }> = {
    fire: { icon: '🔥', classes: 'text-element-fire' },
    ice: { icon: '❄', classes: 'text-element-ice' },
    energy: { icon: '⚡', classes: 'text-element-energy' },
    earth: { icon: '🌿', classes: 'text-element-earth' },
    death: { icon: '💀', classes: 'text-element-death' },
  };

  const look = $derived(rows.element ? ELEMENTS[rows.element.element] : undefined);
  const hasAttack = $derived(rows.core.some(({ label }) => label === 'Attack'));
</script>

{#snippet elementDamage()}
  {#if rows.element}
    <span class={['font-bold', look?.classes]}>
      +{rows.element.damage}
      <span role="img" aria-label="{rows.element.element} damage">
        {look?.icon ?? rows.element.element}
      </span>
    </span>
  {/if}
{/snippet}

{#if rows.core.length > 0 || rows.element}
  <dl class="border-t border-line px-3 py-2">
    {#each rows.core as { label, value, isLoss } (label)}
      <div class="flex justify-between gap-2.5">
        <dt class="text-ink-muted">{label}</dt>
        <dd class={['text-[13px] font-bold whitespace-nowrap', isLoss ? 'text-loss' : 'text-white']}>
          {value}
          {#if label === 'Attack'}{@render elementDamage()}{/if}
        </dd>
      </div>
    {/each}
    {#if rows.element && !hasAttack}
      <div class="flex justify-between gap-2.5">
        <dt class="text-ink-muted">Damage</dt>
        <dd>{@render elementDamage()}</dd>
      </div>
    {/if}
  </dl>
{/if}
{#if rows.bonuses.length > 0}
  <dl class="border-t border-line px-3 py-2">
    {#each rows.bonuses as { label, value, isLoss } (label)}
      <div class="flex justify-between gap-2.5">
        <dt>{label}</dt>
        <dd class={['whitespace-nowrap', isLoss ? 'text-loss' : 'text-gain']}>{value}</dd>
      </div>
    {/each}
  </dl>
{/if}
{#if tierRows.length > 0}
  <div class="border-t border-line px-3 py-2">
    <div class="border-l-2 border-forge-dust pl-2">
      <p class="font-bold text-forge-dust">Tier {tier} bonus</p>
      <dl>
        {#each tierRows as { label, value } (label)}
          <div class="flex justify-between gap-2.5">
            <dt>{label}</dt>
            <dd class="whitespace-nowrap">{value}</dd>
          </div>
        {/each}
      </dl>
    </div>
  </div>
{/if}
