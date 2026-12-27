<template>
  <ul class="skills">
    <li
      v-for="skill in skills"
      :key="skill.name"
      ref="rows"
      :style="{ '--score': skill.value }"
    >
      <UiIcon
        :icon="skill.icon"
        aria-hidden="true"
      />
      <span>{{ skill.name }}</span>
      <span
        class="meter"
        aria-hidden="true"
      >
        <span />
      </span>
      <span class="value">
        <span class="sr-only">{{ skill.value }}%</span>
        <span aria-hidden="true" />
      </span>
    </li>
  </ul>
</template>

<script setup lang="ts">
import bash from "~icons/simple-icons/gnubash"
import docker from "~icons/simple-icons/docker"
import git from "~icons/simple-icons/git"
import java from "~icons/devicon-plain/java"
import python from "~icons/simple-icons/python"
import react from "~icons/simple-icons/react"
import sql from "~icons/devicon-plain/mysql"
import typescript from "~icons/simple-icons/typescript"
import vue from "~icons/simple-icons/vuedotjs"

const skills = [
  {
    name: "Python", value: 85, icon: python,
  },
  {
    name: "TypeScript", value: 85, icon: typescript,
  },
  {
    name: "Vue", value: 85, icon: vue,
  },
  {
    name: "Git", value: 90, icon: git,
  },
  {
    name: "Bash", value: 80, icon: bash,
  },
  {
    name: "Java", value: 75, icon: java,
  },
  {
    name: "Docker", value: 70, icon: docker,
  },
  {
    name: "SQL", value: 70, icon: sql,
  },
  {
    name: "React", value: 60, icon: react,
  },
]

const rows = useTemplateRef("rows")

useIntersectionObserver(rows, (entries, observer) => {
  for (const {
    target, intersectionRatio,
  } of entries) {
    if (intersectionRatio >= 0.8) {
      target.classList.add("revealed")
      observer.unobserve(target)
    }
  }
}, { threshold: 0.8 })
</script>

<style scoped lang="scss">
/* The bar and its label share a single animated percentage */
@property --skill-progress {
  syntax: "<integer>";
  inherits: true;
  initial-value: 0;
}

.skills {
  display: grid;
  gap: 1.15rem;
  list-style: none;
}

li {
  --skill-progress: var(--score);
  display: grid;
  align-items: center;
  grid-template-columns: 1.5rem 5.5rem 1fr 2.5rem;
  gap: clamp(0.5rem, 1vw, 0.8rem);
  font-weight: 540;
  font-size: 0.95rem;

  @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    transition: --skill-progress 3s ease-in-out;

    &:not(.revealed) {
      --skill-progress: 0;
    }
  }
}

.ui-icon {
  color: var(--text-dark);
  font-size: 1.45rem;
}

.value {
  color: var(--text-muted);
  font: 0.875rem var(--font-mono);
  font-feature-settings: var(--font-mono-features);
  text-align: right;

  [aria-hidden]::after {
    counter-reset: skill var(--skill-progress);
    content: counter(skill) "%";
  }
}

.meter {
  height: 0.6rem;
  background: var(--bg-light);
  mask-image: repeating-linear-gradient(to right, #000 0 calc(5% - 2px), transparent calc(5% - 2px) 5%);

  span {
    display: block;
    height: 100%;
    background: var(--primary);
    transform-origin: left;
    transform: scaleX(calc(var(--skill-progress) / 100));
  }
}
</style>
