<script lang="ts">
  import type { Slot } from '@renderer/types/slot';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();
</script>

<div
  class="flex h-full flex-col items-center justify-center gap-1.5 rounded bg-stripes-site p-3 text-center text-ink-muted"
>
  {#if slot.isLoggedIn}
    <strong class="text-ink">The site's character list</strong>
    <span>
      For {slot.rememberedName ? `${slot.rememberedName}'s account` : 'this account'}: pick a
      character and Play. Log out there to use another account.
    </span>
  {:else}
    <strong class="text-ink">The site's login form</strong>
    <span>Sign in, then pick a character and Play.</span>
  {/if}
  <span class="text-xs">The real one is a native view here, like a game page.</span>
</div>
