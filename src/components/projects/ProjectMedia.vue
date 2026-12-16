<script setup lang="ts">
import { useI18n } from '../../i18n'
import type { ProjectMediaItem } from '../../data/projects'
import BaseCarousel from '../ui/BaseCarousel.vue'

interface ProjectMediaProps {
  media: ProjectMediaItem[]
  label: string
  loadVideo: boolean
}

defineProps<ProjectMediaProps>()

const { t } = useI18n()
</script>

<template>
  <BaseCarousel :items="media" :label="label" :autoplay="false">
    <template #default="{ item }">
      <div class="aspect-[2/1] w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800">
        <template v-if="item.type === 'video'">
          <video
            v-if="loadVideo"
            class="h-full w-full object-cover"
            :src="item.src"
            :poster="item.poster"
            :aria-label="label"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
          />
          <img
            v-else
            class="h-full w-full object-cover"
            :src="item.poster"
            alt=""
            loading="lazy"
            decoding="async"
          />
        </template>
        <img
          v-else
          class="h-full w-full object-cover"
          :src="item.src"
          :alt="t(item.alt)"
          loading="lazy"
          decoding="async"
        />
      </div>
    </template>
  </BaseCarousel>
</template>
