<script lang="ts" generics="Value extends string | number">
  import SettingRow from './SettingRow.svelte';

  interface Choice {
    value: Value;
    label: string;
    title: string;
  }

  interface Props {
    title: string;
    description: string;
    choices: Choice[];
    chosen: Value;
    onChoose(value: Value): void;
  }

  let { title, description, choices, chosen, onChoose }: Props = $props();
</script>

<SettingRow {title} {description}>
  <fieldset class="flex gap-1.5">
    <legend class="sr-only">{title}</legend>
    {#each choices as choice (choice.value)}
      <button
        type="button"
        class={[
          'h-tool-button-h min-w-12 rounded-md border bg-surface px-2.5 hover:text-ink focus-visible:outline-none',
          chosen === choice.value
            ? 'border-focus text-focus'
            : 'border-line-strong text-ink-muted hover:border-ink-muted focus-visible:border-ink-muted',
        ]}
        title={choice.title}
        aria-pressed={chosen === choice.value}
        onclick={() => onChoose(choice.value)}
      >
        {choice.label}
      </button>
    {/each}
  </fieldset>
</SettingRow>
