<script lang="ts">
  import falconerMark from '@renderer/assets/falconer-mark.svg';
</script>

<!-- The window has no frame: the whole page moves it. -->
<main
  class="flex h-screen flex-col items-center justify-center gap-3 bg-surface text-ink select-none [-webkit-app-region:drag]"
>
  <img src={falconerMark} alt="" class="h-16" />
  <h1 class="text-lg font-semibold">Falconer</h1>
  <p class="animate-pulse text-sm text-ink-muted">Checking for updates…</p>
</main>
