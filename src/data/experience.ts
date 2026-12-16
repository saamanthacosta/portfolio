import type en from '../i18n/en.json'
import type { MessageKey } from '../i18n/messages'

export type ExperienceItemId = keyof typeof en.experience.items
export type SkillKey = keyof typeof en.skills.items

export interface ExperienceRecord {
  id: ExperienceItemId
  company: MessageKey
  role: MessageKey
  startDate: string
  endDate: string | null
  description: MessageKey | null
  tech: string[]
  isCurrent: boolean
}

export type LocalizedExperienceRecord = Omit<
  ExperienceRecord,
  'company' | 'role' | 'description'
> & {
  company: string
  role: string
  description: string | null
}

export interface Skills {
  frontend: SkillKey[]
  backend: SkillKey[]
  cloud: SkillKey[]
  database: SkillKey[]
  testing: SkillKey[]
  ai: SkillKey[]
}

export interface Contact {
  email: string
  linkedin: string
  github: string
}

export const experience: ExperienceRecord[] = [
  {
    id: 'dosable',
    company: 'experience.items.dosable.company',
    role: 'experience.items.dosable.role',
    startDate: '2025-02',
    endDate: null,
    description: 'experience.items.dosable.description',
    tech: [
      'Vue.js',
      'TypeScript',
      'Nuxt',
      'Tailwind',
      'Web Accessibility',
      'Internationalization',
      'AI-Assisted Engineering',
    ],
    isCurrent: true,
  },
  {
    id: 'objectEdge',
    company: 'experience.items.objectEdge.company',
    role: 'experience.items.objectEdge.role',
    startDate: '2022-09',
    endDate: '2025-01',
    description: 'experience.items.objectEdge.description',
    tech: [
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
    isCurrent: false,
  },
  {
    id: 'personetics',
    company: 'experience.items.personetics.company',
    role: 'experience.items.personetics.role',
    startDate: '2021-08',
    endDate: '2022-08',
    description: 'experience.items.personetics.description',
    tech: [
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
    isCurrent: false,
  },
  {
    id: 'primeupTrainee',
    company: 'experience.items.primeupTrainee.company',
    role: 'experience.items.primeupTrainee.role',
    startDate: '2020-11',
    endDate: '2021-09',
    description: 'experience.items.primeupTrainee.description',
    tech: [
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
    isCurrent: false,
  },
  {
    id: 'primeupIntern',
    company: 'experience.items.primeupIntern.company',
    role: 'experience.items.primeupIntern.role',
    startDate: '2019-04',
    endDate: '2020-11',
    description: 'experience.items.primeupIntern.description',
    tech: ['React', 'Angular', 'Socket.IO', 'Axios', 'SonarQube', 'JavaScript', 'HTML/CSS'],
    isCurrent: false,
  },
]

export const skills: Skills = {
  frontend: [
    'html-css',
    'javascript',
    'typescript',
    'vue',
    'nuxt',
    'react',
    'web-accessibility',
    'state-management',
    'tailwind',
    'styled-components',
  ],
  backend: [
    'node-js',
    'express',
    'csharp',
    'php',
    'laravel',
    'python',
    'fastapi',
    'graphql',
    'rest-apis',
    'dotnet-core',
  ],
  cloud: ['aws', 'aws-lambda', 's3', 'azure', 'ci-cd', 'jenkins', 'github-actions'],
  database: ['sql', 'mysql', 'sql-server', 'postgresql', 'nosql', 'redis'],
  testing: [
    'unit-testing',
    'a-b-testing',
    'core-web-vitals',
    'jest',
    'enzyme',
    'react-testing-library',
    'vue-test-utils',
  ],
  ai: [
    'ai-workflow-automation',
    'ai-assisted-engineering',
    'copilot',
    'claude',
    'gemini',
    'gpt',
    'local-llm',
    'mcp',
    'multi-agent',
    'custom-skills',
    'agent-harness',
  ],
}

export const contact: Contact = {
  email: 'samantha_apcosta@hotmail.com',
  linkedin: 'https://www.linkedin.com/in/saamanthacosta/',
  github: 'https://github.com/saamanthacosta',
}
