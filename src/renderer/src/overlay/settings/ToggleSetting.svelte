<script lang="ts">
  import SettingRow from './SettingRow.svelte';

  interface Props {
    title: string;
    description: string;
    isOn: boolean;
    onToggle(isOn: boolean): void;
  }

  let { title, description, isOn, onToggle }: Props = $props();
</script>

<SettingRow {title} {description}>
  <button
    type="button"
    role="switch"
    aria-checked={isOn}
    aria-label={title}
    class={[
      'relative block h-5 w-9 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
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
</SettingRow>
