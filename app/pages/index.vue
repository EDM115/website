<template>
  <div>
    <HomeSkyline />
    <div class="wrap home">
      <section id="about">
        <div class="profile">
          <div class="identity">
            <HomePolychromeEffect
              :id="alternativeRendering ? 'hero-polychrome-effect-alt' : 'hero-polychrome-effect-default'"
              :model-value="enableAnimation"
              :alt="alternativeRendering"
            >
              <NuxtImg
                :draggable="false"
                loading="lazy"
                densities="x1"
                width="828"
                height="828"
                alt="EDM115"
                src="/img/profile-img.webp"
              />
            </HomePolychromeEffect>
            <UiCheckbox
              v-model="enableAnimation"
              name="enable-polychrome-animation"
              color="primary"
              toggle
            >
              {{ t("home.disableAnimation") }}
            </UiCheckbox>
            <UiCheckbox
              v-if="enableCounter >= 2"
              v-model="alternativeRendering"
              name="alt-polychrome-animation"
              color="secondary"
              toggle
            >
              {{ t("home.alternativeAnimation") }}
            </UiCheckbox>
          </div>
          <div class="bio">
            <h2><NuxtLink to="#about">{{ t("home.about.title") }}</NuxtLink></h2>
            <p>{{ t("home.about.tagline.1") }}</p>
            <p>{{ t("home.about.tagline.2") }}</p>
            <p>{{ t("home.about.fav") }}</p>
            <div class="facts">
              <strong>Lussandre Lederrey</strong>
              <span>
                <UiIcon :icon="cake" />
                {{ t("home.about.birthday") }} · {{ t("home.about.age", { age }) }}
              </span>
              <NuxtLink
                to="https://open.spotify.com/artist/5O33If0zoso9G3RkEKrERI"
                external
                target="_blank"
              >
                <UiIcon :icon="spotify" />
                {{ t("home.about.listen") }}
              </NuxtLink>
            </div>
          </div>
        </div>
        <div id="stats">
          <h2><NuxtLink to="#stats">{{ t("home.stats") }}</NuxtLink></h2>
          <HomeStats />
        </div>
      </section>

      <div class="experience">
        <section id="skills">
          <h2><NuxtLink to="#skills">{{ t("home.skills") }}</NuxtLink></h2>
          <HomeSkills />
        </section>
        <section id="resume">
          <h2><NuxtLink to="#resume">{{ t("home.resume.title") }}</NuxtLink></h2>
          <HomeResume />
        </section>
      </div>
      <section id="opensource">
        <h2><NuxtLink to="#opensource">{{ t("home.oss") }}</NuxtLink></h2>
        <HomeOpenSourceContributions />
      </section>
      <section id="social">
        <h2><NuxtLink to="#social">{{ t("home.social") }}</NuxtLink></h2>
        <div class="contacts">
          <NuxtLink
            to="mailto:contact@edm115.dev"
            external
          >
            <UiIcon
              :icon="mail"
              aria-hidden="true"
            />
            contact@edm115.dev
          </NuxtLink>
          <NuxtLink
            to="tel:+33667980504"
            external
          >
            <UiIcon
              :icon="phone"
              aria-hidden="true"
            />
            +33 6 67 98 05 04
          </NuxtLink>
        </div>
        <HomeSocialLinks />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import cake from "~icons/lucide/cake"
import mail from "~icons/lucide/mail"
import phone from "~icons/lucide/phone"
import spotify from "~icons/simple-icons/spotify"

import { Temporal } from "temporal-polyfill"

const { t } = useI18n()

usePageMetadata({
  title: () => t("main.head"),
  description: () => t("main.description"),
})

const age = useState("age", getAge)
const enableAnimation = ref(false)
const alternativeRendering = ref(false)
const enableCounter = ref(0)

function getAge(): number {
  const birthday = Temporal.PlainDate.from("2004-06-18")
  const today = Temporal.Now.plainDateISO()
  const duration = today.since(birthday, { largestUnit: "year" })

  return Math.max(0, duration.years)
}

onMounted(() => {
  age.value = getAge()

  const lsAnim = localStorage.getItem("enable-polychrome-animation")

  if (lsAnim !== null) {
    enableAnimation.value = lsAnim === "true"
  }

  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches

  if (prefersReducedMotion) {
    enableAnimation.value = false
  }
})

watch(enableAnimation, (val) => {
  localStorage.setItem("enable-polychrome-animation", val
    ? "true"
    : "false")

  if (val) {
    enableCounter.value++
  }
})
</script>

<style scoped lang="scss">
.home {
  padding-top: clamp(2.5rem, 3.75vw, 4rem);
  padding-bottom: var(--section-space);

  > * + * {
    margin-top: var(--section-space);
  }
}

h2 a {
  color: inherit;

  &:hover {
    color: var(--primary-text);
  }
}

.profile,
.experience {
  display: grid;
  grid-template-columns: 1fr 1.7fr;
  gap: 7%;
  align-items: start;
}

.identity {
  display: grid;
  justify-items: center;
  gap: 1rem;

  .holo-card {
    width: min(17.25rem, 100%);
  }

  img {
    display: block;
    width: 100%;
    height: auto;
  }
}

.bio {
  margin-block: auto;
  max-width: 40rem;

  p {
    font-size: clamp(1.125rem, 1.45vw, 1.375rem);
    line-height: 1.65;
    letter-spacing: -0.02em;
    margin-top: 1rem;
    color: var(--text-dark);
  }
}

.facts,
.contacts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.875rem 1.5rem;
  align-items: center;
  margin-top: 1.5rem;

  .ui-icon {
    margin-right: 0.25rem;
    font-size: 1.25em;
    vertical-align: -0.2em;
  }
}

#stats {
  margin-top: 4.5rem;
}

#stats,
#skills,
#resume,
#opensource {
  min-width: 0;

  h2 {
    margin-bottom: 2rem;
  }
}

.contacts {
  justify-content: space-between;
  margin-bottom: 2.5rem;

  a {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    min-height: 2.75rem;
    font-weight: 600;
    letter-spacing: -0.025em;
    font-size: clamp(1.0625rem, 1.5vw, 1.375rem);

    .ui-icon {
      margin: 0;
      font-size: 1.1em;
    }
  }
}

@media (max-width: 820px) {
  .experience {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--section-space);
  }
}

@media (max-width: 700px) {
  .profile {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }

  .identity {
    order: 2;
  }
}
</style>
