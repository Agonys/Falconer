<script lang="ts">
  import type { Slot } from './types';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();
</script>

<div class="site-page">
  {#if slot.isLoggedIn}
    <strong>The site's character list</strong>
    <span>
      For {slot.rememberedName ? `${slot.rememberedName}'s account` : 'this account'}: pick a
      character and Play. Log out there to use another account.
    </span>
  {:else}
    <strong>The site's login form</strong>
    <span>Sign in, then pick a character and Play.</span>
  {/if}
  <span class="note">The real one is a native view here, like a game page.</span>
</div>

<style>
  .site-page {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 100%;
    padding: 12px;
    border-radius: 4px;
    background: repeating-linear-gradient(
      135deg,
      var(--surface-sunken) 0 14px,
      var(--surface) 14px 28px
    );
    text-align: center;
    color: var(--ink-muted);
  }

  strong {
    color: var(--ink);
  }

  .note {
    font-size: 12px;
  }
</style>
