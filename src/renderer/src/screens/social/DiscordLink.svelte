<script lang="ts">
  import ExternalLink from '@lucide/svelte/icons/external-link';

  /** The invite the game's own Discord button opens. */
  const DISCORD_INVITE_URL = 'https://discord.gg/E8UVC4nX3k';
</script>

<!-- A new window is refused by main, which opens the link in the player's browser. -->
<a
  href={DISCORD_INVITE_URL}
  target="_blank"
  rel="noreferrer"
  class="flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-3 text-xs font-semibold hover:border-focus"
>
  Join Discord<ExternalLink size={13} aria-hidden="true" />
</a>
