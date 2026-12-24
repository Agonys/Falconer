<script lang="ts">
  import NoticeCard from './NoticeCard.svelte';

  interface Props {
    /** In ms since 1970. */
    leavingAt: number;
    characterName: string;
    raisedAt: number;
  }

  let { leavingAt, characterName, raisedAt }: Props = $props();

  const TICK_MS = 250;

  let now = $state(Date.now());
  const secondsLeft = $derived(Math.max(0, Math.ceil((leavingAt - now) / 1000)));

  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });
</script>

<NoticeCard title="Leaving the hunt" {characterName} {raisedAt}>
  <p>Out of here in {secondsLeft} s.</p>
</NoticeCard>
