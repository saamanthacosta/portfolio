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
import type { IconName } from '../ui/icons'

interface SocialLink {
  key: string
  label: string
  href: string
  icon: IconName
}

defineOptions({ inheritAttrs: false })

const { t } = useI18n()

const socialLinks = computed<SocialLink[]>(() => [
  {
    key: 'email',
    label: t('contact.email'),
    href: `mailto:${contact.email}`,
    icon: 'mail',
  },
  {
    key: 'linkedin',
    label: t('contact.linkedin'),
    href: contact.linkedin,
    icon: 'linkedin',
  },
  {
    key: 'github',
    label: t('contact.github'),
    href: contact.github,
    icon: 'github',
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
            class="flex items-center gap-4 text-heading"
          >
            <BaseIconBox size="lg" v-slot="{ iconSize }">
              <BaseIcon :name="link.icon" :size="iconSize" decorative />
            </BaseIconBox>
            <BaseTypography as="body" class="flex-1 text-left font-medium">
              {{ link.label }}
            </BaseTypography>
            <BaseIcon class="text-muted transition-transform motion-safe:group-hover:translate-x-1" name="arrowRight" size="md" decorative />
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
          <BaseIcon name="download" size="lg" decorative />
          {{ t('contact.downloadCv') }}
        </BaseButton>
      </div>
    </template>
  </BaseSection>
</template>
