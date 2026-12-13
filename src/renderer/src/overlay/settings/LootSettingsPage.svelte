<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronUp from '@lucide/svelte/icons/chevron-up';
  import Download from '@lucide/svelte/icons/download';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash from '@lucide/svelte/icons/trash-2';
  import Upload from '@lucide/svelte/icons/upload';
  import { Logger } from '@renderer/utils/Logger';
  import {
    decodeLootColors,
    encodeLootColors,
    type LootColorRule,
    type LootColorSettings,
    MAX_LOOT_COLOR_RULES,
    NEW_LOOT_COLOR,
  } from '@shared/settings/lootColors';
  import GoldInput from './GoldInput.svelte';
  import SettingsSection from './SettingsSection.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: LootColorSettings;
    onChange(change: Partial<LootColorSettings>): void;
    /** A hunt's possible loot as Multiview had it (a game view setting of its own). */
    huntLootList: boolean;
    onHuntLootList(isOn: boolean): void;
  }

  let { settings, onChange, huntLootList, onHuntLootList }: Props = $props();

  const textButton =
    'flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-xs text-ink hover:border-focus disabled:pointer-events-none disabled:opacity-40';
  const COPIED_MS = 1500;

  let isCopied = $state(false);
  /** The import field, open after Import; null while closed. */
  let pasted = $state<string | null>(null);
  let isUnreadable = $state(false);

  async function exportCode(): Promise<void> {
    try {
      await navigator.clipboard.writeText(encodeLootColors(settings.rules));
      isCopied = true;
      setTimeout(() => (isCopied = false), COPIED_MS);
    } catch (error) {
      Logger.error('loot colour code not copied', error);
    }
  }

  function confirmImport(): void {
    const rules = decodeLootColors(pasted ?? '');
    isUnreadable = rules === null;
    if (!rules) return;

    onChange({ rules });
    pasted = null;
  }

  function toggleImport(): void {
    if (pasted === null) pasted = '';
    else closeImport();
  }

  /** Ready to paste into once Import opens it. */
  function focusOnOpen(input: HTMLInputElement): void {
    input.focus();
  }

  function closeImport(): void {
    pasted = null;
    isUnreadable = false;
  }

  const iconButton =
    'grid size-7 place-items-center rounded-md text-ink-muted hover:bg-line hover:text-ink disabled:pointer-events-none disabled:opacity-30';

  function changeRule(id: string, change: Partial<LootColorRule>): void {
    onChange({ rules: settings.rules.map((rule) => (rule.id === id ? { ...rule, ...change } : rule)) });
  }

  function removeRule(id: string): void {
    onChange({ rules: settings.rules.filter((rule) => rule.id !== id) });
  }

  function moveRule(index: number, by: -1 | 1): void {
    const rules = [...settings.rules];
    [rules[index], rules[index + by]] = [rules[index + by], rules[index]];
    onChange({ rules });
  }

  /** After the last range: from just above its top, open-ended. */
  function addRule(): void {
    const last = settings.rules.at(-1);
    const min = last?.max != null ? last.max + 1 : null;
    const rule = { id: crypto.randomUUID(), color: NEW_LOOT_COLOR, min, max: null };
    onChange({ rules: [...settings.rules, rule] });
  }
</script>

<SettingsSection title="Hunt loot list">
  <ToggleSetting
    title="Simpler loot list"
    description="In a hunt's possible loot, clicking a row toggles Take (rows not taken are dimmed), the rarity sits under the name, and Sell, Depot and Guild buttons replace the dispatch dropdown. Clicking the chosen one again sets it back to Don't dispatch."
    isOn={huntLootList}
    onToggle={onHuntLootList}
  />
</SettingsSection>

<SettingsSection title="Inventory">
  <ToggleSetting
    title="Colour items by value"
    description="Backpack, satchel and worn items take the colour of the first range below their value is in, in every game view."
    isOn={settings.isOn}
    onToggle={(isOn) => onChange({ isOn })}
  />
</SettingsSection>

<SettingsSection title="Gold ranges">
  <p class="px-4 py-3 text-xs text-ink-muted">
    An item's value is the one picked in its menu → Analyzer value: Npc Value, Auction Value or your
    own value. Without the picked price it takes the other one. A range with no lower end also takes
    the items without any value. Both ends count; the first range that matches wins.
  </p>

  {#each settings.rules as rule, index (rule.id)}
    {@const isBackwards = rule.min !== null && rule.max !== null && rule.min > rule.max}
    <div class={['flex items-center gap-2 px-4 py-2', !settings.isOn && 'opacity-50']}>
      <input
        type="color"
        class="h-7 w-9 cursor-pointer rounded-md border border-line-strong bg-transparent p-0.5"
        value={rule.color}
        aria-label="Range {index + 1} colour"
        onchange={(event) => changeRule(rule.id, { color: event.currentTarget.value })}
      />
      <GoldInput
        gold={rule.min}
        label="Range {index + 1} from"
        placeholder="no lower end"
        isWrong={isBackwards}
        onChange={(min) => changeRule(rule.id, { min })}
      />
      <span class="text-ink-muted">–</span>
      <GoldInput
        gold={rule.max}
        label="Range {index + 1} to"
        placeholder="no upper end"
        isWrong={isBackwards}
        onChange={(max) => changeRule(rule.id, { max })}
      />
      <span class="text-xs text-ink-muted">gold</span>

      <div class="ml-auto flex items-center">
        <button
          type="button"
          class={iconButton}
          title="Move up"
          aria-label="Move range {index + 1} up"
          disabled={index === 0}
          onclick={() => moveRule(index, -1)}
        >
          <ChevronUp size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          class={iconButton}
          title="Move down"
          aria-label="Move range {index + 1} down"
          disabled={index === settings.rules.length - 1}
          onclick={() => moveRule(index, 1)}
        >
          <ChevronDown size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          class={[iconButton, 'hover:text-loss']}
          title="Remove"
          aria-label="Remove range {index + 1}"
          onclick={() => removeRule(rule.id)}
        >
          <Trash size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
    {#if isBackwards}
      <p class="-mt-1 px-4 pb-2 pl-[60px] text-xs text-loss">
        The lower end is above the upper one: this range matches nothing.
      </p>
    {/if}
  {:else}
    <p class="px-4 py-3 text-xs text-ink-muted">No ranges: nothing is coloured.</p>
  {/each}

  <div class="flex items-center gap-2 px-4 py-2.5">
    <button
      type="button"
      class={textButton}
      disabled={settings.rules.length >= MAX_LOOT_COLOR_RULES}
      onclick={addRule}
    >
      <Plus size={13} aria-hidden="true" />
      Add a range
    </button>
    <div class="ml-auto flex gap-2">
      <button
        type="button"
        class={textButton}
        title="Copy your ranges as a code, to send to someone"
        onclick={() => void exportCode()}
      >
        {#if isCopied}
          <Check size={13} aria-hidden="true" />
          Copied
        {:else}
          <Upload size={13} aria-hidden="true" />
          Export
        {/if}
      </button>
      <button
        type="button"
        class={textButton}
        title="Replace your ranges with someone's code"
        aria-expanded={pasted !== null}
        onclick={toggleImport}
      >
        <Download size={13} aria-hidden="true" />
        Import
      </button>
    </div>
  </div>

  {#if pasted !== null}
    <form
      class="flex flex-col gap-1.5 px-4 py-2.5"
      onsubmit={(event) => {
        event.preventDefault();
        confirmImport();
      }}
    >
      <div class="flex items-center gap-2">
        <input
          type="text"
          class={[
            'h-7 min-w-0 flex-1 rounded-md border bg-surface-sunken px-2 font-mono text-xs text-ink placeholder:font-sans placeholder:text-ink-muted/60 focus:outline-none',
            isUnreadable ? 'border-loss' : 'border-line-strong focus:border-focus',
          ]}
          bind:value={pasted}
          placeholder="Paste a code (F1…): it replaces your ranges"
          aria-label="Code to import"
          aria-invalid={isUnreadable}
          use:focusOnOpen
          oninput={() => (isUnreadable = false)}
          onkeydown={(event) => {
            // Closes the field, not Settings.
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              closeImport();
            }
          }}
        />
        <button type="submit" class={textButton} disabled={!pasted?.trim()}>Confirm</button>
        <button type="button" class={textButton} onclick={closeImport}>Cancel</button>
      </div>
      {#if isUnreadable}
        <p class="text-xs text-loss">This code can't be read.</p>
      {/if}
    </form>
  {/if}
</SettingsSection>

