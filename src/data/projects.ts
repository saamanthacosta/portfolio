import type { MessageKey } from '../i18n/messages'

const roadmapPoster = new URL('../assets/roadmap_use_example_poster.jpg', import.meta.url).href
const roadmapVideo = new URL('../assets/roadmap_use_example.mp4', import.meta.url).href

export type ProjectMediaItem =
  | {
      id: string
      type: 'image'
      src: string
      alt: MessageKey
    }
  | {
      id: string
      type: 'video'
      src: string
      poster?: string
    }

export interface ProjectRecord {
  id: string
  name: MessageKey
  description: MessageKey
  tech: string[]
  liveUrl: string
  repoUrl: string
  media: ProjectMediaItem[]
}

export const projects: ProjectRecord[] = [
  {
    id: 'roadmap',
    name: 'projects.items.roadmap.name',
    description: 'projects.items.roadmap.description',
    tech: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'AWS Lambda'],
    liveUrl: 'https://saamanthacosta.github.io/roadmap/',
    repoUrl: 'https://github.com/saamanthacosta/roadmap',
    media: [
      {
        id: 'roadmap-demo',
        type: 'video',
        src: roadmapVideo,
        poster: roadmapPoster,
      },
    ],
  },
]
