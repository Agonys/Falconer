<script lang="ts" generics="Value extends string">
  interface Props {
    legend: string;
    options: readonly { value: Value; text: string }[];
    chosen: Value;
    isDisabled?: boolean;
    onChoose: (value: Value) => void;
  }

  let { legend, options, chosen, isDisabled = false, onChoose }: Props = $props();

  const groupId = $props.id();
</script>

<!-- One of the options, in a `ToolbarMenu`. -->
<fieldset class="flex flex-col gap-2 disabled:opacity-60" disabled={isDisabled}>
  <legend class="mb-2 font-bold text-ink-muted uppercase">{legend}</legend>
  {#each options as { value, text } (value)}
    <label class="flex items-center gap-2">
      <input
        type="radio"
        name={groupId}
        class="accent-focus"
        checked={chosen === value}
        onchange={() => onChoose(value)}
      />
      {text}
    </label>
  {/each}
</fieldset>
