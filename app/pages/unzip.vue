<template>
  <UiContainer>
    <div class="unzip">
      <header class="intro">
        <div class="copy">
          <h1>unzip-bot</h1>
          <p id="description">
            {{ t("unzip.description") }}
          </p>
          <div class="actions">
            <UiButton
              color="primary"
              size="lg"
              :prepend-icon="simpleTelegram"
              :text="t('unzip.telegram')"
              link="https://t.me/unzip_edm115bot"
            />
            <UiButton
              size="lg"
              variant="frosted"
              hover-color="primary"
              :prepend-icon="simpleGithub"
              :text="t('unzip.github')"
              link="https://github.com/EDM115/unzip-bot"
            />
          </div>
        </div>
        <div
          class="transfer"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 200 128"
            fill="none"
            stroke-linecap="round"
          >
            <defs>
              <path
                id="transfer-paths"
                d="M30 64H170 M130 64H143Q150 64 150 57V29Q150 22 157 22H170 M130 64H143Q150 64 150 71V99Q150 106 157 106H170"
              />
            </defs>
            <use
              href="#transfer-paths"
              stroke="currentColor"
              stroke-opacity=".2"
            />
            <use
              href="#transfer-paths"
              class="flow"
              stroke="var(--primary)"
              stroke-dasharray="1 9"
              stroke-width="1.5"
            />
            <FileArchive
              x="2"
              y="53"
              class="archive"
            />
            <FileImage
              x="176"
              y="11"
              class="photo"
            />
            <FileMusic
              x="176"
              y="53"
              class="music"
            />
            <FileText
              x="176"
              y="95"
              class="document"
            />
          </svg>
          <NuxtImg
            src="/img/projects/unzip-bot.webp"
            width="280"
            height="280"
            sizes="180px md:220px lg:280px"
            quality="90"
            fetchpriority="high"
            alt=""
          />
        </div>
      </header>
      <section id="about">
        <h2>
          <NuxtLink to="#about">{{ t("unzip.about.title") }}</NuxtLink>
        </h2>
        <div>
          <div
            v-for="(icon, index) in aboutIcons"
            :key="index"
            class="about-item"
          >
            <UiIcon
              :icon
              aria-hidden="true"
            />
            <p>{{ t(`unzip.about.${index + 1}`) }}</p>
          </div>
        </div>
      </section>
      <section id="stats">
        <h2>
          <NuxtLink to="#stats">{{ t("unzip.stats.title") }}</NuxtLink>
        </h2>
        <UiOdometer :stats />
      </section>
      <section id="help">
        <div class="help-index">
          <h2>
            <NuxtLink to="#help">{{ t("unzip.help.title") }}</NuxtLink>
          </h2>
          <p>{{ t("unzip.help.subtitle") }}</p>
          <nav :aria-label="t('unzip.help.title')">
            <NuxtLink
              v-for="group in issueGroups"
              :key="group.id"
              :to="'#' + group.id"
            >
              <UiIcon
                :icon="group.icon"
                aria-hidden="true"
              />
              {{ t(`unzip.help.topics.${group.id}`) }}
            </NuxtLink>
          </nav>
        </div>
        <div class="topics">
          <div
            v-for="group in issueGroups"
            :id="group.id"
            :key="group.id"
          >
            <h3>{{ t(`unzip.help.topics.${group.id}`) }}</h3>
            <details
              v-for="issue in group.issues"
              :key="issue.reason"
            >
              <summary>
                <code>{{ issue.name || t(issue.reason === "contact" ? "unzip.help.missing" : "unzip.help.other") }}</code>
                <UiIcon
                  :icon="plus"
                  aria-hidden="true"
                />
              </summary>
              <p>
                {{ t(`unzip.help.errors.${issue.reason}`) }}
                <NuxtLink
                  v-if="'contact' in issue"
                  :to="'https://t.me/' + issue.contact"
                  target="_blank"
                  external
                >
                  {{ '@' + issue.contact }}
                  <UiIcon :icon="arrowUpRight" />
                </NuxtLink>
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  </UiContainer>
</template>

<script setup lang="ts">
import biHdd from "~icons/bi/hdd"
import arrowUpRight from "~icons/lucide/arrow-up-right"
import calendarDays from "~icons/lucide/calendar-days"
import circleHelp from "~icons/lucide/circle-help"
import cloudDownload from "~icons/lucide/cloud-download"
import codeXml from "~icons/lucide/code-xml"
import FileArchive from "~icons/lucide/file-archive"
import FileImage from "~icons/lucide/file-image"
import FileMusic from "~icons/lucide/file-music"
import FileText from "~icons/lucide/file-text"
import plus from "~icons/lucide/plus"
import server from "~icons/lucide/server"
import materialSymbolsScanOutline from "~icons/material-symbols/scanOutline"
import mdiCalendarRangeOutline from "~icons/mdi/calendarRangeOutline"
import mdiCode from "~icons/mdi/code"
import mdiLinkVariant from "~icons/mdi/linkVariant"
import mdiUsersOutline from "~icons/mdi/usersOutline"
import octiconRepoForked from "~icons/octicon/repo-forked-16"
import octiconStar from "~icons/octicon/star-16"
import simpleGithub from "~icons/simple-icons/github"
import simpleTelegram from "~icons/simple-icons/telegram"

import { Temporal } from "temporal-polyfill"

import type {
  GithubRepoStats,
  LanguageStats,
} from "~/types"

const { t } = useI18n()
const aboutIcons = [ codeXml, calendarDays, server ]

const stars = ref(144)
const forks = ref(174)
const days = ref(1572)
// Keep the last known count if CodeTabs is unavailable during static generation
const { data: loc } = await useAsyncData("unzip-lines", getLoc, { "default": () => 7172 })

const stats = computed(() => [
  {
    id: 0,
    name: t("unzip.stats.users"),
    value: 51275,
    icon: mdiUsersOutline,
  },
  {
    id: 1,
    name: t("unzip.stats.stars"),
    value: stars,
    icon: octiconStar,
  },
  {
    id: 2,
    name: t("unzip.stats.forks"),
    value: forks,
    icon: octiconRepoForked,
  },
  {
    id: 3,
    name: t("unzip.stats.days"),
    value: days,
    icon: mdiCalendarRangeOutline,
  },
  {
    id: 4,
    name: t("unzip.stats.loc"),
    value: loc,
    icon: mdiCode,
  },
  {
    id: 5,
    name: t("unzip.stats.files"),
    value: 601954,
    icon: materialSymbolsScanOutline,
  },
  {
    id: 6,
    name: t("unzip.stats.links"),
    value: 78304,
    icon: mdiLinkVariant,
  },
  {
    id: 7,
    name: t("unzip.stats.data"),
    value: 2361754,
    icon: biHdd,
  },
])

const issueGroups = [
  {
    id: "archives",
    icon: FileArchive,
    issues: [
      {
        name: "[Errno 2] No such file or directory: '/app/Downloaded/{ID}/{archive_name}.temp'",
        reason: "rename",
      },
      {
        name: "[Errno 20] Not a directory: '/app/Downloaded/{ID}/{archive_name}'",
        reason: "extract",
      },
      {
        name: "replace() argument 2 must be str, not None",
        reason: "empty",
      },
      {
        name: "That archive is password protected 😡 Don't fool me !",
        reason: "password",
      },
    ],
  },
  {
    id: "telegram",
    icon: simpleTelegram,
    issues: [
      {
        name: "Telegram says: [400 MESSAGE_ID_INVALID] - The message id is invalid (caused by \"messages.ForwardMessages\")",
        reason: "forward",
      },
      {
        name: "Telegram says: [400 QUERY_ID_INVALID] - The callback query id is invalid (caused by \"messages.SetBotCallbackAnswer\")",
        reason: "deleted",
      },
      {
        name: "Telegram says: [400 MESSAGE_NOT_MODIFIED] - The message was not modified because you tried to edit it using the same content (caused by \"messages.EditMessage\")",
        reason: "edit",
      },
      {
        name: "Telegram says: [400 USER_IS_BLOCKED] - The user blocked you (caused by \"messages.SendMessage\")",
        reason: "blocked",
      },
    ],
  },
  {
    id: "downloads",
    icon: cloudDownload,
    issues: [
      {
        name: "Cannot connect to host {name}:80 ssl:default [Name or service not known]",
        reason: "host",
      },
      {
        name: "Response payload is not completed",
        reason: "interrupted",
      },
      {
        name: "Server disconnected",
        reason: "disconnected",
      },
      {
        name: "Cannot connect to {name}:8080 ssl:True [SSLCertVerificationError: (1, '[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate (_ssl.c:997)')]",
        reason: "certificate",
      },
      {
        name: "400, message='Invalid character in chunk size', url=URL('{name}')",
        reason: "chunk",
      },
      {
        name: "URL should be absolute",
        reason: "absolute",
      },
    ],
  },
  {
    id: "other",
    icon: circleHelp,
    issues: [
      {
        name: "Value after * must be an iterable, not NoneType",
        reason: "concurrent",
      },
      {
        name: "[Errno 12] Cannot allocate memory",
        reason: "memory",
      },
      {
        name: "",
        reason: "contact",
        contact: "EDM115",
      },
      {
        name: "",
        reason: "report",
        contact: "EDM115_chat",
      },
    ],
  },
]

usePageMetadata({
  title: () => t("unzip.head"),
  description: () => t("unzip.description"),
  image: [ "/img/system/projects/unzip-bot.jpg", "500px", "500px" ],
})

function daysSinceLaunch() {
  const launchDate = Temporal.PlainDate.from("2022-05-22")
  const currentDate = Temporal.Now.plainDateISO()
  const duration = currentDate.since(launchDate, { largestUnit: "day" })

  return Math.max(0, duration.days)
}

async function getRepoDetails() {
  try {
    const data = await $fetch<GithubRepoStats>("https://api.github.com/repos/EDM115/unzip-bot", { headers: {
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2026-03-10",
    } })

    if (!data) {
      throw new Error("Repository not found")
    }

    if (!Number.isSafeInteger(data.stargazers_count) || data.stargazers_count < 0 || !Number.isSafeInteger(data.forks_count) || data.forks_count < 0) {
      throw new Error("Repository not found")
    }

    return {
      stars: data.stargazers_count,
      forks: data.forks_count,
    }
  } catch (error) {
    console.error("Failed to fetch repository details :", error)

    return null
  }
}

async function getLoc() {
  if (import.meta.client) {
    return 7172
  }

  try {
    const data = await $fetch<LanguageStats[]>("https://api.codetabs.com/v1/loc?github=EDM115/unzip-bot&branch=v7-rework-part-1", {
      timeout: 3500,
      retry: 0,
    })

    if (!data) {
      throw new Error("LoC API down")
    }

    const totalLoc = data.find((item) => item.language === "Total")

    return totalLoc?.linesOfCode || 7172
  } catch {
    return 7172
  }
}

onMounted(async () => {
  days.value = daysSinceLaunch()

  const repoDetails = await getRepoDetails()

  if (repoDetails) {
    stars.value = repoDetails.stars
    forks.value = repoDetails.forks
  }
})
</script>

<style scoped lang="scss">
.unzip {
  display: grid;
  gap: var(--section-space);
  grid-template-columns: minmax(0, 1fr);
}

section:not(#stats) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2.5fr);
  gap: 6%;
}

.intro {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(2rem, 5vw, 5rem);

  h1 {
    font-size: clamp(2.75rem, 6vw, 6rem);
    letter-spacing: -0.055em;
    margin-bottom: 1rem;
  }

  p {
    font-size: clamp(1.05rem, 1.4vw, 1.25rem);
    line-height: 1.65;
    letter-spacing: -0.015em;
    text-wrap: pretty;
  }
}

.transfer {
  display: grid;
  place-items: center;
  position: relative;
  isolation: isolate;

  &::before {
    content: "";
    position: absolute;
    inset: -15% 0;
    background: radial-gradient(ellipse at 45% 35%, rgb(from var(--info) r g b / 19%), transparent 58%),
      radial-gradient(ellipse at 56% 65%, rgb(from var(--secondary) r g b / 24%), transparent 60%);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
    z-index: -1;
  }

  > svg,
  img {
    grid-area: 1 / 1;
  }

  > svg {
    width: 100%;
    overflow: visible;

    svg {
      width: 22px;
      height: 22px;
      stroke-width: 1.5;
    }

    .archive {
      color: var(--primary-text);
    }

    .photo {
      color: var(--info);
    }

    .music {
      color: var(--accent);
    }

    .document {
      color: var(--secondary);
    }

    @media (prefers-reduced-motion: no-preference) {
      .flow {
        animation: send 1.1s linear infinite;
      }
    }
  }

  img {
    width: 42%;
    height: auto;
    border-radius: 14%;
    box-shadow: 0 0.875rem 2rem rgb(18 8 64 / 24%);
  }
}

@keyframes send {
  to { stroke-dashoffset: -10; }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.875rem;
  margin-top: 1.75rem;
}

p {
  color: var(--text-dark);
  font-size: 1.05rem;
  line-height: 1.75;
}

.about-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 1rem;
  max-width: 72ch;

  + .about-item {
    margin-top: 1.25rem;
  }

  .ui-icon {
    color: var(--info);
    font-size: 1.45rem;
    margin-top: 0.2rem;
  }

  &:nth-child(2) .ui-icon {
    color: var(--primary-text);
  }

  &:nth-child(3) .ui-icon {
    color: var(--secondary);
  }
}

section h2 a {
  color: var(--text);

  &:hover {
    color: var(--primary-text);
  }
}

#stats {
  container-type: inline-size;

  h2 {
    margin-bottom: 2rem;
  }

  .counters {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));

    @container (max-width: 49rem) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}

.help-index {
  align-self: start;

  @media (min-width: 861px) and (min-height: 600px) {
    position: sticky;
    top: calc(var(--bar-height) + 1rem);
  }

  p {
    margin-block: 0.875rem 1.25rem;
  }

  nav {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: 0.25rem 1.5rem;

    a {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      min-height: 2.625rem;
      color: var(--text);

      &:hover,
      .ui-icon {
        color: var(--primary-text);
      }
    }
  }
}

.topics {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 3rem;

  h3 {
    font-size: clamp(1.35rem, 1.85vw, 1.65rem);
    margin-bottom: 1rem;
  }
}

details {
  border-bottom: 1px solid var(--line);

  &:first-of-type {
    border-top: 1px solid var(--line);
  }

  p {
    padding-bottom: 1.25rem;
  }

  &[open] summary {
    color: var(--primary-text);

    .ui-icon {
      transform: rotate(45deg);
    }
  }
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 1.25rem;
  cursor: pointer;
  font-size: 0.95rem;
  line-height: 1.55;
  overflow-wrap: anywhere;

  &::-webkit-details-marker {
    display: none;
  }

  &:hover,
  .ui-icon {
    color: var(--primary-text);
  }

  .ui-icon {
    font-size: 1.25rem;
    flex-shrink: 0;
    transition: transform 200ms ease;
  }
}

@media (max-width: 860px) {
  section:not(#stats) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.25rem;
  }

  .help-index nav {
    flex-flow: row wrap;
    margin-bottom: 1rem;
  }
}

@media (max-width: 760px) {
  .intro {
    grid-template-columns: minmax(0, 1fr);
  }

  .transfer {
    width: min(100%, 24rem);
    justify-self: center;
  }
}

@media (max-width: 540px) {
  .actions .ui-btn {
    flex: 1 1 13rem;
  }

  .help-index nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 0.5rem;
    font-size: clamp(0.875rem, 4.25vw, 1rem);

    a {
      gap: 0.4rem;
      overflow-wrap: anywhere;
    }
  }
}
</style>
