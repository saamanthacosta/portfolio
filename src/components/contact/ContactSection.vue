<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../../i18n'
import { contact } from '../../data/experience'
import {
  BUTTON_REVEAL_PROPERTIES,
  CARD_REVEAL_PROPERTIES,
  revealClasses,
  staggeredRevealDelay,
} from '../../utils/reveal'
import BaseButton from '../ui/BaseButton.vue'
import BaseCard from '../ui/BaseCard.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseIconBox from '../ui/BaseIconBox.vue'
import BaseSection from '../ui/BaseSection.vue'
import BaseTypography from '../ui/BaseTypography.vue'
import { icons } from '../ui/icons'

interface SocialLink {
  key: string
  label: string
  href: string
  icon: string
}

defineOptions({ inheritAttrs: false })

const { t } = useI18n()

const socialLinks = computed<SocialLink[]>(() => [
  {
    key: 'email',
    label: t('contact.email'),
    href: `mailto:${contact.email}`,
    icon: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6',
  },
  {
    key: 'linkedin',
    label: t('contact.linkedin'),
    href: contact.linkedin,
    icon: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z M2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  },
  {
    key: 'github',
    label: t('contact.github'),
    href: contact.github,
    icon: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22',
  },
])

const cvHref = `${import.meta.env.BASE_URL}SamanthaCostaCurriculum.pdf`
</script>

<template>
  <BaseSection
    id="contact"
    test-id="contact"
    bg="raised"
    :label="t('contact.label')"
    :title="t('contact.title')"
  >
    <template #default="{ isVisible }">
      <div class="flex flex-col gap-4 pb-22 md:pb-26">
        <BaseCard
          v-for="(link, index) in socialLinks"
          :key="link.key"
          variant="muted"
          radius="md"
          hoverable
          hover-effect="calm"
          padding="sm"
          class="group duration-200"
          :style="{ transitionDelay: staggeredRevealDelay(0.4 + index * 0.15, CARD_REVEAL_PROPERTIES) }"
          :class="revealClasses(isVisible, 5)"
        >
          <a
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            :data-testid="`contact-link-${link.key}`"
            class="flex items-center gap-4 text-zinc-900 dark:text-zinc-50"
          >
            <BaseIconBox size="lg" v-slot="{ iconSize }">
              <BaseIcon :size="iconSize" decorative>
                <path :d="link.icon" />
              </BaseIcon>
            </BaseIconBox>
            <BaseTypography as="body" class="flex-1 text-left font-medium">
              {{ link.label }}
            </BaseTypography>
            <BaseIcon class="text-zinc-400 transition-transform motion-safe:group-hover:translate-x-1" size="md" decorative>
              <path v-for="(d, pathIndex) in icons.arrowRight" :key="pathIndex" :d="d" />
            </BaseIcon>
          </a>
        </BaseCard>
        <BaseButton
          element="a"
          :href="cvHref"
          download
          data-testid="contact-download-cv"
          variant="primary"
          size="lg"
          hover-effect="calm"
          class="w-full duration-200"
          :style="{ transitionDelay: staggeredRevealDelay(0.4 + socialLinks.length * 0.15, BUTTON_REVEAL_PROPERTIES) }"
          :class="revealClasses(isVisible, 5)"
        >
          <BaseIcon size="lg" decorative>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </BaseIcon>
          {{ t('contact.downloadCv') }}
        </BaseButton>
      </div>
    </template>
  </BaseSection>
</template>
