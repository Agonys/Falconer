<script lang="ts" generics="Value extends string">
  interface Props {
    label: string;
    options: { value: Value; text: string }[];
    /** null: none is on. */
    chosen: Value | null;
    onChoose: (value: Value) => void;
  }

  let { label, options, chosen, onChoose }: Props = $props();
</script>

<!-- `HuntSwitch` made small: the Market has several of them in a quarter pane. -->
<fieldset
  class="flex h-8 min-w-0 flex-none gap-0.5 rounded-lg border border-line-strong bg-surface-raised p-[3px]"
  aria-label={label}
>
  {#each options as { value, text } (value)}
    <button
      type="button"
      class={[
        'flex-1 rounded-md px-2 text-xs whitespace-nowrap',
        value === chosen ? 'bg-line text-ink' : 'text-ink-muted hover:text-ink',
      ]}
      aria-pressed={value === chosen}
      onclick={() => onChoose(value)}
    >
      {text}
    </button>
  {/each}
</fieldset>
