<script lang="ts">
  import SettingRow from './SettingRow.svelte';

  interface Props {
    title: string;
    description: string;
    value: number;
    min: number;
    max: number;
    step: number;
    unit: string;
    /** On release: the value is shown while dragging and kept once let go. */
    onChange(value: number): void;
  }

  let { title, description, value, min, max, step, unit, onChange }: Props = $props();

  let draggedValue = $state<number | null>(null);
  const shownValue = $derived(draggedValue ?? value);
</script>

<SettingRow {title} {description}>
  <label class="flex items-center gap-3">
    <span class="w-10 text-right text-ink tabular-nums">{shownValue}{unit}</span>
    <input
      type="range"
      class="w-40 accent-focus"
      {min}
      {max}
      {step}
      value={shownValue}
      aria-label={title}
      aria-valuetext="{shownValue}{unit}"
      oninput={(event) => (draggedValue = event.currentTarget.valueAsNumber)}
      onchange={(event) => {
        draggedValue = null;
        onChange(event.currentTarget.valueAsNumber);
      }}
    />
  </label>
</SettingRow>
