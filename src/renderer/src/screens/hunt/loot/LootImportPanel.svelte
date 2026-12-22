<script lang="ts">
  import type { LootPresetRow } from '@shared/dispatchLoot/buildLootPresetRows';
  import { decodeLootCode } from '@shared/lootCode/decodeLootCode';
  import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';

  interface Props {
    huntId: string;
    /** The name of the hunt a code was made on. */
    huntName: (huntId: string) => string;
    /** The listed items but coins. */
    rows: LootPresetRow[];
    onImport: (entries: LootCodeEntry[]) => void;
    onClose: () => void;
  }

  let { huntId, huntName, rows, onImport, onClose }: Props = $props();

  const ERRORS = {
    'not-a-code': 'This is not a Huntera loot code.',
    newer: 'This code needs a newer version of the game.',
    damaged: 'This code is damaged. Copy it again from where you got it.',
  };
  const DESTINATIONS = { sell: 'Sell', depot: 'Depot', guild: 'Guild' };
  const BUTTON_CLASSES =
    'min-h-7 rounded border border-line-strong px-2 text-[11px] enabled:hover:border-focus disabled:opacity-40';

  let pasted = $state('');

  const decoded = $derived(pasted.trim() ? decodeLootCode(pasted) : null);
  const names = $derived(new Map(rows.map((row) => [row.itemId, row.name])));
  /** As the game's import: only the listed items in the code change. */
  const entries = $derived(
    decoded && 'entries' in decoded
      ? decoded.entries.filter((entry) => names.has(entry.itemId))
      : [],
  );

  /** Ready to paste into as it opens. */
  function focusOnOpen(input: HTMLTextAreaElement): void {
    input.focus();
  }
</script>

<div class="flex flex-col gap-1.5 rounded-md border border-line-strong p-2 text-xs">
  <p class="text-ink-muted">
    Only the items listed here that are in the code change. Everything else stays as it is.
  </p>
  <textarea
    class="w-full rounded border border-line bg-surface-sunken p-1 font-mono text-[11px]"
    rows="3"
    spellcheck="false"
    autocomplete="off"
    aria-label="Loot code"
    placeholder="Paste a code that starts with HL1:"
    bind:value={pasted}
    use:focusOnOpen
    onkeydown={(event) => {
      if (event.key === 'Escape') onClose();
    }}
  ></textarea>

  {#if decoded && 'error' in decoded}
    <p class="text-loss" role="alert">{ERRORS[decoded.error]}</p>
  {:else if decoded && entries.length === 0}
    <p class="text-loss" role="alert">None of the code's items are listed here.</p>
  {:else if decoded}
    <p role="status">
      {#if decoded.huntId && decoded.huntId !== huntId}
        <span class="text-gold">Made on {huntName(decoded.huntId)}, not on this hunt.</span>
      {/if}
      Changes {entries.length} of the {rows.length} items listed.
    </p>
    <ul class="max-h-32 overflow-auto">
      {#each entries as entry (entry.itemId)}
        <li>
          <span class="capitalize">{names.get(entry.itemId)}</span>
          <span class="text-ink-muted">
            · {entry.autoLoot ? 'Taken' : 'Not taken'}
            · {entry.destination ? DESTINATIONS[entry.destination] : "Don't dispatch"}
          </span>
        </li>
      {/each}
    </ul>
  {/if}

  <div class="flex justify-end gap-1">
    <button type="button" class={BUTTON_CLASSES} onclick={onClose}>Cancel</button>
    <button
      type="button"
      class={BUTTON_CLASSES}
      disabled={entries.length === 0}
      onclick={() => {
        onImport(entries);
        onClose();
      }}
    >
      Import
    </button>
  </div>
</div>
