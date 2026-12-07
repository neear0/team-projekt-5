<!--
  Tenký pruh navrchu obrazovky počas načítavania (napr. prechod medzi stránkami).
  Ukáže sa až po 200 ms, aby pri rýchlom načítaní nezablikal.
-->
<script lang="ts">
  let { active }: { active: boolean } = $props();
</script>

<div
  class="progress"
  class:active
  role="progressbar"
  aria-label="Načítava sa stránka"
  aria-hidden={!active}
>
  <div class="bar"></div>
</div>

<style>
  .progress {
    position: fixed;
    inset: 0 0 auto;
    z-index: 100;
    height: 3px;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    transition: opacity 200ms var(--ease-out);
  }

  .active {
    opacity: 1;
    transition-delay: 200ms;
  }

  .bar {
    width: 40%;
    height: 100%;
    border-radius: 0 2px 2px 0;
    background: linear-gradient(90deg, transparent, var(--color-primary) 40%, var(--color-primary));
    transform: translateX(-100%);
  }

  .active .bar {
    animation: slide 1.1s var(--ease-out) infinite;
  }

  @keyframes slide {
    to {
      transform: translateX(260%);
    }
  }
</style>
