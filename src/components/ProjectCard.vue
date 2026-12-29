<script setup lang="ts">
import type { Project } from '../types/portfolio'

defineProps<{ project: Project }>()
</script>

<template>
  <article class="project-card">
    <div class="card-category">{{ project.category }}</div>
    <h3>{{ project.name }}</h3>
    <p>{{ project.description }}</p>
    <ul v-if="project.technologies.length" class="tech-list" aria-label="Tecnologias">
      <li v-for="technology in project.technologies" :key="technology">{{ technology }}</li>
    </ul>
    <div class="project-links">
      <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener noreferrer">
        Ver demo <span aria-hidden="true">↗</span>
      </a>
      <a v-for="repository in project.repositories" :key="repository.url" :href="repository.url"
         target="_blank" rel="noopener noreferrer">
        {{ repository.label }} <span aria-hidden="true">↗</span>
      </a>
    </div>
  </article>
</template>
