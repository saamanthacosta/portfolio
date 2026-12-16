import { describe, expect, it } from 'vitest'
import { contact, experience, skills } from '@/data/experience'
import en from '@/i18n/en.json'
import ptBR from '@/i18n/pt-BR.json'

const DATE_PATTERN = /^\d{4}-\d{2}$/

describe('experience data', () => {
  it('has five unique ids with non-empty labels', () => {
    expect(experience).toHaveLength(5)
    expect(new Set(experience.map((item) => item.id)).size).toBe(5)
    experience.forEach((item) => {
      expect(item.company.length).toBeGreaterThan(0)
      expect(item.role.length).toBeGreaterThan(0)
    })
  })

  it('uses valid, ordered ISO month dates', () => {
    experience.forEach((item) => {
      expect(item.startDate).toMatch(DATE_PATTERN)
      if (item.endDate !== null) {
        expect(item.endDate).toMatch(DATE_PATTERN)
        expect(item.endDate >= item.startDate).toBe(true)
      }
    })
  })

  it('marks only Dosable as current and keeps every label translatable', () => {
    experience.forEach((item) => {
      expect(item.isCurrent).toBe(item.id === 'dosable')
      expect(item.endDate === null).toBe(item.isCurrent)
      expect(en.experience.items).toHaveProperty(item.id)
      expect(ptBR.experience.items).toHaveProperty(item.id)
    })
  })

  it('has a non-empty, duplicate-free confirmed tech stack for every record', () => {
    const expectedStacks: Record<string, string[]> = {
      dosable: [
        'Vue.js',
        'TypeScript',
        'Nuxt',
        'Tailwind',
        'Web Accessibility',
        'Internationalization',
        'AI-Assisted Engineering',
      ],
      objectEdge: [
        'Vue.js',
        'TypeScript',
        'Node.js',
        'GraphQL',
        'PHP',
        'AWS',
        'CommerceTools',
        'Tailwind',
        'A/B Testing',
        'SQL',
      ],
      personetics: [
        'React',
        'TypeScript',
        'Redux',
        'Styled Components',
        'Storybook',
        'Jest',
        'Web Accessibility',
        'Internationalization',
        'React Testing Library',
      ],
      primeupTrainee: [
        'C#',
        '.NET Core',
        'SQL Server',
        'REST/SOAP',
        'Azure',
        'Jenkins',
        'Microservices',
        'DDD',
        'CI/CD',
      ],
      primeupIntern: [
        'React',
        'Angular',
        'Socket.IO',
        'Axios',
        'SonarQube',
        'JavaScript',
        'HTML/CSS',
      ],
    }

    experience.forEach((item) => {
      expect(item.tech.length).toBeGreaterThan(0)
      expect(new Set(item.tech).size).toBe(item.tech.length)
      expect(item.tech).toEqual(expectedStacks[item.id])
    })
  })

  it('keeps tech labels out of the locale files', () => {
    experience.forEach((item) => {
      expect(en.experience.items[item.id]).not.toHaveProperty('tech')
      expect(ptBR.experience.items[item.id]).not.toHaveProperty('tech')
    })
  })

  it('has six non-empty skill categories with unique keys', () => {
    const categories = Object.keys(skills)
    expect(categories).toEqual(['frontend', 'backend', 'cloud', 'database', 'testing', 'ai'])
    categories.forEach((category) => {
      expect(skills[category as keyof typeof skills].length).toBeGreaterThan(0)
    })
    const allSkills = Object.values(skills).flat()
    expect(new Set(allSkills).size).toBe(allSkills.length)
  })
})

describe('contact data', () => {
  it('has populated contact fields', () => {
    expect(contact.email).toContain('@')
    expect(contact.linkedin).toMatch(/^https:\/\//)
    expect(contact.github).toMatch(/^https:\/\//)
  })
})
