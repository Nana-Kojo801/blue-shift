<script lang="ts">
  import noise from '$lib/assets/textures/noise.png'
</script>

<!-- Film grain: a tiny noise tile jittered in steps (cheap: one transformed layer). -->
<div class="grain q-hide-low calm-hide pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
  <div class="absolute -inset-[50%]" style="background-image:url({noise});background-size:180px;"></div>
</div>

<style>
  .grain { opacity: 0.055; mix-blend-mode: overlay; }
  .grain > div { animation: jitter 0.9s steps(6) infinite; }
  @keyframes jitter {
    0% { transform: translate(0, 0); }
    20% { transform: translate(-3%, 2%); }
    40% { transform: translate(2%, -4%); }
    60% { transform: translate(-4%, -1%); }
    80% { transform: translate(3%, 3%); }
    100% { transform: translate(0, 0); }
  }
</style>
