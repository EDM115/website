<template>
  <UiButton
    v-show="y > 650"
    class="back-top"
    fab
    variant="frosted"
    :icon="arrowUp"
    :aria="t('navbar.top')"
    :title="t('navbar.top')"
    @click="scrollToTop"
  />
</template>

<script setup lang="ts">
import arrowUp from "~icons/lucide/arrow-up"

const { t } = useI18n()
const { y } = useWindowScroll()
const router = useRouter()
const route = useRoute()
const motion = usePreferredReducedMotion()

function scrollToTop() {
  document.getElementById("content")
    ?.focus({ preventScroll: true })

  if (route.hash) {
    router.replace({
      hash: "", query: route.query,
    })
  }

  window.scrollTo({
    top: 0,
    behavior: motion.value === "reduce"
      ? "instant"
      : "smooth",
  })
}
</script>

<style scoped lang="scss">
.back-top.ui-btn {
  z-index: 12;
  font-size: 1.3rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  color: var(--primary-text);
  margin: 1rem;
}
</style>
