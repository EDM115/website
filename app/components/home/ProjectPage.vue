<template>
  <UiContainer>
    <div class="project-page">
      <div class="byline">
        <UiButton
          link="/projects"
          :prepend-icon="chevronLeft"
          :text="t('home.projects')"
          :aria="t('projects.back')"
          variant="frosted"
          hover-color="primary"
        />
        <HomeProjectActions :actions="actions" />
      </div>
      <UiReadmeRenderer
        :name="name"
        :branch="branch"
        :path="path"
      />
    </div>
  </UiContainer>
</template>

<script setup lang="ts">
import chevronLeft from "~icons/lucide/chevron-left"

import projectsData from "~/assets/data/projects.json"

import type {
  ProjectData,
  ProjectPageProps,
} from "~/types"

const props = defineProps<ProjectPageProps>()

const { t } = useI18n()
const projects: ProjectData[] = projectsData
const repo = projects.find((project) => project.repo === props.name && project.branch === (props.branch ?? "master"))
const repoName = repo?.name || props.name
const projectActions = useProjectActions()
const actions = computed(() => projectActions(repo?.path ?? "", props.name))

usePageMetadata({
  title: () => `EDM115 - ${t("projects.project")} ${repoName}`,
  description: () => repo?.description || `No description available for ${repoName}`,
  image: props.image,
  glowColor: props.glowColor,
})
</script>

<style scoped lang="scss">
.project-page {
  width: min(100%, 62.8rem);
  margin-inline: auto;

  @media (961px <= width < 1280px) {
    width: min(80vw - 0.8rem, 59.2rem);
  }

  @media (min-width: 1920px) {
    width: min(100%, 78.4rem);
  }
}

.byline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.625rem 1rem;
  padding-bottom: 1.25rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid var(--line);

  .project-actions {
    justify-content: flex-end;

    @media (max-width: 760px) {
      justify-content: flex-start;
    }
  }
}
</style>
