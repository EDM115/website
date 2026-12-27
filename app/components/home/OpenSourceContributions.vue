<template>
  <div>
    <div class="filters">
      <UiButton
        v-for="type in types"
        :key="type"
        variant="flat"
        :aria-pressed="selected === type"
        @click="selected = type"
      >
        {{ t(`opensource.${type}.multiple`) }}
        <span>{{ groups[type].length }}</span>
      </UiButton>
    </div>

    <ul
      :key="selected"
      class="contributions"
      :aria-label="t(`opensource.${selected}.multiple`)"
      tabindex="0"
    >
      <li
        v-for="entry in groups[selected]"
        :key="entry.id"
      >
        <NuxtLink
          :to="entry.link"
          target="_blank"
          external
        >
          <span class="repo">{{ entry.name }}</span>
          <span class="description">{{ entry.description }}</span>
          <span :class="['status', selected, entry.state]">
            <span
              class="badge"
              aria-hidden="true"
            >
              <UiIcon :icon="icons[selected][entry.state]" />
            </span>
            <span>{{ t(`opensource.${selected}.${entry.state}`) }}</span>
          </span>
          <UiIcon
            :icon="arrowUpRight"
            aria-hidden="true"
          />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import arrowUpRight from "~icons/lucide/arrow-up-right"
import octiconIssueClosed from "~icons/octicon/issue-closed-16"
import octiconIssueDuplicate from "~icons/octicon/duplicate-16"
import octiconIssueIgnored from "~icons/octicon/skip-16"
import octiconIssueOpened from "~icons/octicon/issue-opened-16"
import octiconPullRequest from "~icons/octicon/git-pull-request-16"
import octiconPullRequestClosed from "~icons/octicon/git-pull-request-closed-16"
import octiconPullRequestDraft from "~icons/octicon/git-pull-request-draft-16"
import octiconPullRequestMerged from "~icons/octicon/git-merge-16"

import type { Component } from "vue"

import contributions from "~/assets/data/contributions.json"

import type { ContributionType } from "~/types"

const { t } = useI18n()
const types: ContributionType[] = [ "pr", "issue" ]

const selected = ref<ContributionType>("pr")
const groups = {
  // https://github.com/pulls?q=is%3Apr%20author%3A%40me%20sort%3Acreated-desc
  pr: contributions.filter((c) => c.type === "pr"),
  // https://github.com/issues/created?q=is%3Aissue%20author%3A%40me%20sort%3Acreated-desc
  issue: contributions.filter((c) => c.type === "issue"),
}
const icons: Record<ContributionType, Record<string, Component>> = {
  pr: {
    open: octiconPullRequest,
    draft: octiconPullRequestDraft,
    closed: octiconPullRequestClosed,
    merged: octiconPullRequestMerged,
  },
  issue: {
    open: octiconIssueOpened,
    closed: octiconIssueClosed,
    duplicate: octiconIssueDuplicate,
    ignored: octiconIssueIgnored,
  },
}
</script>

<style scoped lang="scss">
.filters {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 1rem;

  .ui-btn {
    --button-inset: 1rem;
    color: var(--text-muted);
    font-size: 1rem;
    padding-block: 0.75rem;

    span {
      font: 0.8rem var(--font-mono);
      font-feature-settings: var(--font-mono-features);
      margin-left: 0.3rem;
    }

    &[aria-pressed="true"] {
      background: var(--bg-light);
      color: var(--text);
    }

    &:hover {
      color: var(--primary-text);
    }
  }
}

.contributions {
  list-style: none;
  max-height: min(22rem, 55svh);
  overflow-y: auto;
  border-block: 1px solid var(--line);

  li + li {
    border-top: 1px solid var(--line);
  }
}

a {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr) 7rem auto;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem 1rem 1rem 0;
  outline-offset: -3px;
  overflow-wrap: anywhere;
  color: var(--text);

  &:hover,
  &:focus-visible {
    color: var(--primary-text);
  }
}

.repo {
  font-weight: 580;
}

.description {
  color: var(--text-muted);
}

.status {
  --status-color: #3d444d;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--text-dark);

  .badge {
    display: grid;
    place-items: center;
    flex: none;
    width: 1.625rem;
    height: 1.625rem;
    border-radius: 50%;
    background: var(--status-color);
    color: #fff;
    font-size: 1rem;
  }

  &.open {
    --status-color: #238636;
  }

  &.pr.closed {
    --status-color: #ad0116;
  }

  &.merged,
  &.issue.closed {
    --status-color: #8957e5;
  }
}

@media (max-width: 820px) {
  a {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.5rem 1rem;

    > .ui-icon {
      grid-column: 2;
      grid-row: 1;
    }
  }

  .description,
  .status {
    grid-column: 1 / -1;
  }

  .filters .ui-btn {
    --button-inset: 0.625rem;
    font-size: 0.875rem;
  }
}
</style>
