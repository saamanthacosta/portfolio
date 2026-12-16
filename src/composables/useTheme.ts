import { ref, onMounted, onUnmounted, type Ref } from 'vue'

export type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'portfolio-theme'
const VALID_THEMES: readonly Theme[] = ['light', 'dark', 'system'] as const

const isTheme = (value: string | null): value is Theme =>
  value !== null && (VALID_THEMES as readonly string[]).includes(value)

const theme: Ref<Theme> = ref('system')

let systemMediaQuery: MediaQueryList | undefined
let activeConsumers = 0

const applyTheme = (themeValue: Theme): void => {
  const root = document.documentElement
  const isDark =
    themeValue === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : themeValue === 'dark'

  root.classList.toggle('dark', isDark)
}

const handleSystemChange = (): void => {
  if (theme.value === 'system') {
    applyTheme('system')
  }
}

const attachSystemListener = (): void => {
  if (activeConsumers === 0) {
    systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemMediaQuery.addEventListener('change', handleSystemChange)
  }
  activeConsumers += 1
}

const detachSystemListener = (): void => {
  activeConsumers -= 1
  if (activeConsumers === 0) {
    systemMediaQuery!.removeEventListener('change', handleSystemChange)
    systemMediaQuery = undefined
  }
}

const setTheme = (newTheme: Theme): void => {
  theme.value = newTheme
  try {
    localStorage.setItem(STORAGE_KEY, newTheme)
  } catch {
    // Storage may be unavailable (private mode, quota); keep the in-memory theme.
  }
  applyTheme(newTheme)
}

const initTheme = (): void => {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage may be unavailable (private mode, blocked cookies); fall back to system.
  }

  theme.value = isTheme(stored) ? stored : 'system'
  applyTheme(theme.value)
}

export function useTheme() {
  onMounted(() => {
    initTheme()
    attachSystemListener()
  })

  onUnmounted(() => {
    detachSystemListener()
  })

  return {
    theme,
    setTheme,
  }
}
