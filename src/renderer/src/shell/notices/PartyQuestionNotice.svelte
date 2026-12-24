<script lang="ts">
  import NoticeCard from './NoticeCard.svelte';

  interface Props {
    title: string;
    question: string;
    characterName: string;
    raisedAt: number;
    /** When the server stops waiting, in ms since 1970. */
    expiresAt: number;
    acceptLabel?: string;
    onAccept: () => void;
    onDecline: () => void;
  }

  let {
    title,
    question,
    characterName,
    raisedAt,
    expiresAt,
    acceptLabel = 'Accept',
    onAccept,
    onDecline,
  }: Props = $props();

  const TICK_MS = 250;

  let now = $state(Date.now());
  const secondsLeft = $derived(Math.ceil((expiresAt - now) / 1000));

  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });
</script>

{#if secondsLeft > 0}
  <NoticeCard
    {title}
    {characterName}
    {raisedAt}
    actions={[
      { label: acceptLabel, isMain: true, onClick: onAccept },
      { label: 'Decline', onClick: onDecline },
    ]}
  >
    <p>{question}</p>
    <p class="text-xs text-ink-muted tabular-nums">{secondsLeft} s to answer</p>
  </NoticeCard>
{/if}
