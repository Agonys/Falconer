<script lang="ts" module>
  export type GuildTabId = 'overview' | 'offerings' | 'chat' | 'manage';
</script>

<script lang="ts">
  interface Props {
    chosen: GuildTabId;
    /** Expeditions the guild still has to do. */
    openExpeditions: number;
    /** Applications waiting for an answer. */
    applications: number;
    onChoose: (tab: GuildTabId) => void;
  }

  let { chosen, openExpeditions, applications, onChoose }: Props = $props();

  const tabs = $derived<{ id: GuildTabId; label: string; count: number; countTitle: string }[]>([
    { id: 'overview', label: 'Overview', count: 0, countTitle: '' },
    {
      id: 'offerings',
      label: 'Expeditions & offerings',
      count: openExpeditions,
      countTitle: 'Expeditions to do',
    },
    { id: 'chat', label: 'Guild chat', count: 0, countTitle: '' },
    { id: 'manage', label: 'Manage', count: applications, countTitle: 'Applications waiting' },
  ]);
</script>

<div class="flex flex-wrap gap-x-4 border-b border-line" role="tablist" aria-label="Guild">
  {#each tabs as { id, label, count, countTitle } (id)}
    <button
      type="button"
      role="tab"
      class={[
        '-mb-px flex items-center gap-1.5 border-b-2 py-1.5 text-sm',
        id === chosen
          ? 'border-focus text-ink'
          : 'border-transparent text-ink-muted hover:text-ink',
      ]}
      aria-selected={id === chosen}
      onclick={() => onChoose(id)}
    >
      {label}
      {#if count > 0}
        <span
          class="min-w-4.5 rounded-full bg-gold px-1 text-center text-[11px] font-bold text-surface tabular-nums"
          title={countTitle}
        >
          {count}
        </span>
      {/if}
    </button>
  {/each}
</div>
