<script lang="ts" generics="Value extends string | number">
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

<div class="flex items-center justify-between gap-6 py-2.5">
  <div class="min-w-0">
    <div class="font-semibold">{title}</div>
    <p class="mt-0.5 text-ink-muted">{description}</p>
  </div>
  <fieldset class="flex shrink-0 gap-1">
    <legend class="sr-only">{title}</legend>
    {#each choices as choice (choice.value)}
      <button
        type="button"
        class="h-tool-button-h min-w-tool-button-w rounded border border-line bg-surface-raised px-2 aria-pressed:border-focus aria-pressed:text-focus"
        title={choice.title}
        aria-pressed={chosen === choice.value}
        onclick={() => onChoose(choice.value)}
      >
        {choice.label}
      </button>
    {/each}
  </fieldset>
</div>
