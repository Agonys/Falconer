<script lang="ts" generics="Value extends string">
  interface Props {
    label: string;
    options: { value: Value; text: string }[];
    chosen: Value;
    onChoose: (value: Value) => void;
  }

  let { label, options, chosen, onChoose }: Props = $props();
</script>

<fieldset
  class="flex h-10 gap-1 self-start rounded-lg border border-line bg-surface-raised p-1"
  aria-label={label}
>
  {#each options as { value, text } (value)}
    <button
      type="button"
      class={[
        'rounded-md px-3 py-1 text-sm',
        value === chosen ? 'bg-line text-ink' : 'text-ink-muted hover:text-ink',
      ]}
      aria-pressed={value === chosen}
      onclick={() => onChoose(value)}
    >
      {text}
    </button>
  {/each}
</fieldset>
