<script lang="ts">
  interface Props {
    label: string;
    isOn: boolean;
    isDisabled?: boolean;
    title?: string;
    onToggle: () => void;
  }

  let { label, isOn, isDisabled = false, title, onToggle }: Props = $props();
</script>

<button
  type="button"
  role="switch"
  class={[
    'h-7 w-14 flex-none rounded-md border text-xs font-semibold enabled:hover:border-focus disabled:opacity-60',
    isOn ? 'border-gain/60 text-gain' : 'border-line-strong text-ink-muted',
  ]}
  aria-checked={isOn}
  aria-label={label}
  disabled={isDisabled}
  {title}
  onclick={onToggle}
>
  {isOn ? 'On' : 'Off'}
</button>
