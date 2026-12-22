<script lang="ts">
  import { Logger } from '@renderer/utils/Logger';
  import type { LootPresetRow } from '@shared/dispatchLoot/buildLootPresetRows';
  import { encodeLootCode } from '@shared/lootCode/encodeLootCode';

  interface Props {
    hunt: { id: string; name: string };
    /** The listed items but coins. */
    rows: LootPresetRow[];
    /** The game has said what each does, so there is something to export or change. */
    isKnown: boolean;
    isImportOpen: boolean;
    onToggleImport: () => void;
  }

  let { hunt, rows, isKnown, isImportOpen, onToggleImport }: Props = $props();

  const COPIED_MS = 1500;
  const BUTTON_CLASSES =
    'min-h-7 rounded border border-line-strong px-2 text-[11px] enabled:hover:border-focus disabled:opacity-40';

  let isCopied = $state(false);

  async function exportCode(): Promise<void> {
    const entries = rows.map(({ itemId, isTaken, destination }) => ({
      itemId,
      autoLoot: isTaken === true,
      destination,
    }));
    try {
      await navigator.clipboard.writeText(encodeLootCode(entries, hunt));
      isCopied = true;
      setTimeout(() => (isCopied = false), COPIED_MS);
    } catch (error) {
      Logger.error('loot code not copied', error);
    }
  }
</script>

<fieldset class="ml-auto flex gap-1" aria-label="Loot code">
  <button
    type="button"
    class={BUTTON_CLASSES}
    disabled={!isKnown || rows.length === 0}
    title="Copy this loot setup as a code, as the game's Export"
    onclick={exportCode}
  >
    {isCopied ? 'Copied' : 'Export'}
  </button>
  <button
    type="button"
    class={BUTTON_CLASSES}
    disabled={!isKnown || rows.length === 0}
    title="Paste a loot code"
    aria-expanded={isImportOpen}
    onclick={onToggleImport}
  >
    Import
  </button>
</fieldset>
