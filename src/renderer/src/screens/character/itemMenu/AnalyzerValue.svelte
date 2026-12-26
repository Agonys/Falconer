<script lang="ts">
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';
  import type { AnalyzerChoice } from '@shared/lootColors/pickItemValue';
  import type { ItemAction } from '@shared/views/ItemClick';
  import ChoiceButtons from './ChoiceButtons.svelte';
  import { readOwnValue } from './readOwnValue';

  interface Props {
    itemName: string;
    /** Absent: never set, the NPC price. */
    choice: AnalyzerChoice | undefined;
    onAction: (action: ItemAction) => void;
  }

  let { itemName, choice, onAction }: Props = $props();

  const CHOICES = [
    { id: 'npc', label: 'NPC', hint: 'The analyzer counts what the NPCs pay' },
    { id: 'auction', label: 'Auction', hint: 'The analyzer counts the auction price' },
    { id: 'custom', label: 'Own…', hint: 'The analyzer counts a price of your own' },
  ] as const;

  const mode = $derived(choice?.mode ?? 'npc');
  const savedValue = $derived(mode === 'custom' ? (choice?.value ?? null) : null);

  let isEditing = $state(false);
  let text = $state('');
  const ownValue = $derived(readOwnValue(text));

  function choose(chosen: AnalyzerChoice['mode']): void {
    if (chosen === 'custom') {
      text = savedValue === null ? '' : String(savedValue);
      isEditing = true;
      return;
    }
    isEditing = false;
    onAction({ type: 'analyzer-value', mode: chosen });
  }

  function save(event: SubmitEvent): void {
    event.preventDefault();
    if (ownValue === null) return;

    isEditing = false;
    onAction({ type: 'analyzer-value', mode: 'custom', value: ownValue });
  }

  function focusInput(input: HTMLInputElement): void {
    input.select();
  }
</script>

<div class="flex items-center justify-between gap-2">
  Analyzer value
  <ChoiceButtons label="Analyzer value" choices={CHOICES} active={mode} onChoose={choose} />
</div>
{#if isEditing}
  <form class="flex gap-1" onsubmit={save}>
    <AmountInput
      {@attach focusInput}
      bind:value={text}
      class="min-h-7 min-w-0 flex-1 rounded border border-line bg-surface-sunken px-1.5 font-mono"
      maxDigits={9}
      placeholder="Gold for one"
      aria-label="Your own value of one {itemName}, in gold"
    />
    <button
      type="submit"
      class="min-h-7 rounded border border-line-strong px-2 enabled:hover:border-focus disabled:opacity-40"
      disabled={ownValue === null}
    >
      Save
    </button>
  </form>
{:else if savedValue !== null}
  <p class="text-right text-gold">Own value: {savedValue.toLocaleString('en-US')} gp</p>
{/if}
