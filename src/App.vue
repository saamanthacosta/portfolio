<script setup lang="ts">
import { onMounted } from 'vue'
import { useTheme } from './composables/useTheme'
import { useI18n } from './i18n'
import { dismissAppLoader } from './utils/appLoader'

import AppNav from './components/navigation/AppNav.vue'
import HeroSection from './components/hero/HeroSection.vue'
import ProjectsSection from './components/projects/ProjectsSection.vue'
import AboutSection from './components/about/AboutSection.vue'
import BaseTimeline from './components/ui/BaseTimeline.vue'
import SkillsSection from './components/skills/SkillsSection.vue'
import ContactSection from './components/contact/ContactSection.vue'
import BaseTypography from './components/ui/BaseTypography.vue'

const { t } = useI18n()

useTheme()
onMounted(dismissAppLoader)
</script>

<template>
  <div id="app">
    <a
      href="#main-content"
      data-testid="app-skip-link"
      class="sr-only focus:not-sr-only fixed top-4 left-4 z-50 rounded-lg bg-surface-raised px-4 py-3 text-sm font-semibold text-heading shadow-lg focus:outline-none focus:ring-2 focus:ring-musgo-500"
    >
      {{ t('accessibility.skipToContent') }}
    </a>
    <AppNav />

    <main id="main-content" data-testid="app-main">
      <HeroSection />
      <ProjectsSection />
      <AboutSection />
      <BaseTimeline />
      <SkillsSection />
      <ContactSection />
    </main>

    <footer
      data-testid="footer-root"
      class="py-8 px-6 text-center border-t border-border bg-section-green"
    >
      <BaseTypography as="small-body" variant="muted" data-testid="footer-copyright">
        {{ t('footer.copyright') }}
      </BaseTypography>
    </footer>
  </div>
</template>

<style scoped>
#app {
  min-height: 100vh;
}
</style>
