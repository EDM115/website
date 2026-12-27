<template>
  <div>
    <details
      v-for="entry in entries"
      :key="entry.key"
    >
      <summary>
        <span>
          <strong>{{ t(`${entry.key}.title`) }}</strong>
          <span class="date">{{ t(`${entry.key}.date`) }}</span>
        </span>
        <UiIcon :icon="plus" />
      </summary>
      <div class="detail">
        <p>{{ t(`${entry.key}.location`) }}</p>
        <p>{{ t(`${entry.key}.description.${entry.education ? '1' : 'summary'}`) }}</p>
        <ul v-if="!entry.education">
          <li
            v-for="index in detailCount(entry.key)"
            :key="index"
          >
            {{ t(`${entry.key}.description.details.${index - 1}`) }}
          </li>
        </ul>
      </div>
    </details>

    <NuxtLink
      class="text-link"
      :to="locale === 'fr' ? '/docs/CV_EDM115.pdf' : '/docs/Resume_EDM115.pdf'"
      external
      target="_blank"
    >
      <span>{{ t("home.downloadResume") }}</span>
      <UiIcon :icon="download" />
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import download from "~icons/lucide/download"
import plus from "~icons/lucide/plus"

const {
  locale,
  t,
  tm,
} = useI18n()

function detailCount(key: string) {
  const lines: unknown = tm(`${key}.description.details`)

  return Array.isArray(lines)
    ? lines.length
    : 0
}

const entries = [
  { key: "home.resume.experience.full-time.agorinfo" },
  { key: "home.resume.experience.internships.nexelec" },
  { key: "home.resume.experience.internships.koumoul" },
  {
    key: "home.resume.education.university", education: true,
  },
  {
    key: "home.resume.education.high-school", education: true,
  },
]
</script>

<style scoped lang="scss">
details {
  border-block-start: 1px solid var(--line);

  &:last-of-type {
    border-block-end: 1px solid var(--line);
    margin-bottom: 1.25rem;
  }

  &[open] .ui-icon {
    transform: rotate(45deg);
  }
}

summary {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  padding-block: 1rem;

  &::-webkit-details-marker {
    display: none;
  }

  &:hover,
  .ui-icon {
    color: var(--primary-text);
  }

  .ui-icon {
    flex-shrink: 0;
    font-size: 1.25rem;
    transition: transform 180ms ease;
  }

  strong {
    font-size: 1.05rem;
    font-weight: 620;
    letter-spacing: -0.02em;
  }

  .date {
    display: block;
    font-size: 0.9rem;
    color: var(--text-muted);
    margin-top: 0.2rem;
  }
}

.detail {
  font-size: 0.96rem;
  color: var(--text-dark);
  line-height: 1.7;
  padding-bottom: 1rem;

  ul {
    padding-left: 1.125rem;
  }

  p,
  li {
    margin-bottom: 0.45rem;
  }
}
</style>
