<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { projects } from '../../data/projects'
import ProjectMedia from './ProjectMedia.vue'
import BaseBadge from '../ui/BaseBadge.vue'
import BaseButton from '../ui/BaseButton.vue'
import BaseCard from '../ui/BaseCard.vue'
import BaseCarousel from '../ui/BaseCarousel.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseSection from '../ui/BaseSection.vue'
import BaseTypography from '../ui/BaseTypography.vue'

defineOptions({ inheritAttrs: false })

const { t } = useI18n()

// Keep the project demo video out of the initial load so it never affects LCP.
// It only starts loading once the visitor scrolls away from the hero.
const loadVideo = ref(false)

const onScroll = (): void => {
  if (window.scrollY > 0) {
    loadVideo.value = true
    window.removeEventListener('scroll', onScroll)
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

// Calm BaseCard transitions property order: opacity, translate, background-color, border-color.
// Stagger only the reveal; the hover tint must start immediately and clear on mouse-out.
const revealTransitionDelay = (offset: number): string => {
  const delay = `${offset}s`
  return `${delay}, ${delay}, 0s, 0s`
}
</script>

<template>
  <BaseSection
    id="projects"
    test-id="projects"
    bg="raised"
    :label="t('projects.label')"
    :title="t('projects.title')"
    :subtitle="t('projects.description')"
  >
    <template #default="{ isVisible }">
      <BaseCard
        v-if="projects.length === 0"
        variant="dashed"
        padding="none"
        radius="lg"
        data-testid="projects-empty-state"
        class="flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden transition-[opacity,transform] duration-500 ease-out"
        :style="{ transitionDelay: '0.3s' }"
        :class="isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'"
      >
        <BaseIcon class="text-zinc-400 dark:text-zinc-500 mb-4" :size="80" decorative>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </BaseIcon>

        <div class="absolute inset-0 pointer-events-none overflow-hidden">
          <div class="absolute top-[10%] left-[10%] w-10 h-10 bg-pink-100 dark:bg-pink-900/30 rounded-full opacity-30" />
          <div class="absolute top-[20%] right-[15%] w-8 h-8 bg-musgo-100 dark:bg-musgo-900/30 rounded-full opacity-30" />
          <div class="absolute bottom-[15%] left-[20%] w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-full opacity-30" />
        </div>
      </BaseCard>

      <BaseCarousel
        v-else
        :items="projects"
        :label="t('projects.title')"
        test-id="projects"
      >
        <template #default="{ item, index }">
          <BaseCard
            :data-testid="`projects-item-${item.id}`"
            variant="muted"
            padding="md"
            radius="md"
            hoverable
            hover-effect="calm"
            class="duration-300"
            :style="{ transitionDelay: revealTransitionDelay(0.3 + index * 0.15) }"
            :class="isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'"
          >
            <ProjectMedia
              :media="item.media"
              :label="t(item.name)"
              :load-video="loadVideo"
              class="mb-5"
            />

            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-musgo-100 dark:bg-musgo-900 text-musgo-600 dark:text-musgo-400">
                <BaseIcon decorative>
                  <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
                  <path d="M9 3v15" />
                  <path d="M15 6v15" />
                </BaseIcon>
              </div>
              <BaseTypography
                as="h3"
                class="font-body text-base md:text-lg"
                :data-testid="`projects-item-${item.id}-name`"
              >
                {{ t(item.name) }}
              </BaseTypography>
            </div>

            <BaseTypography
              as="body"
              variant="muted"
              :data-testid="`projects-item-${item.id}-description`"
            >
              {{ t(item.description) }}
            </BaseTypography>

            <div class="flex flex-wrap gap-2 mt-4" :data-testid="`projects-item-${item.id}-tech`">
              <BaseBadge
                v-for="tech in item.tech"
                :key="tech"
                variant="neutral"
                size="compact"
                shape="rounded"
              >
                {{ tech }}
              </BaseBadge>
            </div>

            <div class="flex flex-wrap gap-3 mt-6">
              <BaseButton
                element="a"
                variant="primary"
                size="sm"
                hover-effect="calm"
                :href="item.liveUrl"
                target="_blank"
                rel="noopener noreferrer"
                :data-testid="`projects-item-${item.id}-live`"
              >
                <BaseIcon size="sm" decorative>
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <path d="M15 3h6v6" />
                  <path d="M10 14L21 3" />
                </BaseIcon>
                {{ t('projects.viewLive') }}
              </BaseButton>

              <BaseButton
                element="a"
                variant="secondary"
                size="sm"
                :href="item.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                :data-testid="`projects-item-${item.id}-repo`"
              >
                {{ t('projects.viewCode') }}
              </BaseButton>
            </div>
          </BaseCard>
        </template>
      </BaseCarousel>
    </template>
  </BaseSection>
</template>
