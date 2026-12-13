<script lang="ts">
  interface Props {
    isOn: boolean;
    label: string;
    onToggle(isOn: boolean): void;
  }

  let { isOn, label, onToggle }: Props = $props();
</script>

<button
  type="button"
  role="switch"
  aria-checked={isOn}
  aria-label={label}
  class={[
    'relative block h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    isOn ? 'bg-focus' : 'bg-line-strong',
  ]}
  onclick={() => onToggle(!isOn)}
>
  <span
    class={[
      'absolute top-[3px] left-[3px] size-3.5 rounded-full transition-[translate,background-color]',
      isOn ? 'translate-x-4 bg-surface' : 'bg-ink-muted',
    ]}
  ></span>
</button>
