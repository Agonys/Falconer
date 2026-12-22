<script lang="ts" generics="Choice extends string">
  interface Props {
    label: string;
    choices: ReadonlyArray<{ id: Choice; label: string; hint: string }>;
    active: Choice;
    onChoose: (choice: Choice) => void;
  }

  let { label, choices, active, onChoose }: Props = $props();
</script>

<!-- Looks like `DestinationButtons`, but one is always on. -->
<fieldset class="flex flex-none gap-0.5" aria-label={label}>
  {#each choices as { id, label: choiceLabel, hint } (id)}
    <button
      type="button"
      class={[
        'min-h-7 rounded border px-1.5 text-[11px] hover:border-focus',
        id === active ? 'border-focus bg-line text-ink' : 'border-line text-ink-muted',
      ]}
      aria-pressed={id === active}
      title={hint}
      onclick={() => onChoose(id)}
    >
      {choiceLabel}
    </button>
  {/each}
</fieldset>
