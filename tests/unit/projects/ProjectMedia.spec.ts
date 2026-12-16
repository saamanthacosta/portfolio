import { describe, expect, it } from 'vitest'
import ProjectMedia from '@/components/projects/ProjectMedia.vue'
import type { ProjectMediaItem } from '@/data/projects'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const video: ProjectMediaItem = {
  id: 'demo',
  type: 'video',
  src: '/demo.mp4',
  poster: '/poster.jpg',
}

const image: ProjectMediaItem = {
  id: 'shot',
  type: 'image',
  src: '/shot.png',
  alt: 'projects.items.roadmap.name',
}

describe('ProjectMedia', () => {
  it('shows the poster image and no video before video loading is allowed', () => {
    const { wrapper } = mountComponent(ProjectMedia, {
      props: { media: [video], label: 'Demo project', loadVideo: false },
    })

    const carousel = wrapper.get('[role="region"]')
    expect(carousel.attributes('aria-roledescription')).toBe('carousel')
    expect(carousel.attributes('aria-label')).toBe('Demo project')
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('Slide 1 of 1')

    expect(wrapper.find('video').exists()).toBe(false)
    const poster = wrapper.get('img')
    expect(poster.attributes('src')).toBe('/poster.jpg')
    expect(poster.attributes('alt')).toBe('')
    expect(poster.attributes('loading')).toBe('lazy')
    expect(poster.attributes('decoding')).toBe('async')
  })

  it('renders the video once loading is allowed', () => {
    const { wrapper } = mountComponent(ProjectMedia, {
      props: { media: [video], label: 'Demo project', loadVideo: true },
    })

    const element = wrapper.get('video')
    expect(element.attributes('src')).toBe('/demo.mp4')
    expect(element.attributes('poster')).toBe('/poster.jpg')
    expect(element.attributes('aria-label')).toBe('Demo project')
    expect(element.attributes('autoplay')).toBeDefined()
    expect((element.element as HTMLVideoElement).muted).toBe(true)
    expect(element.attributes('loop')).toBeDefined()
    expect(element.attributes('playsinline')).toBeDefined()
    expect(element.attributes('preload')).toBe('metadata')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('renders image media lazily with translated alt text', () => {
    const { wrapper } = mountComponent(ProjectMedia, {
      props: { media: [image], label: 'Image project', loadVideo: false },
    })

    const element = wrapper.get('img')
    expect(element.attributes('src')).toBe('/shot.png')
    expect(element.attributes('alt')).toBe('Study Roadmap Generator')
    expect(element.attributes('loading')).toBe('lazy')
    expect(element.attributes('decoding')).toBe('async')
    expect(wrapper.find('video').exists()).toBe(false)
  })

  it('renders no controls for a single media item', () => {
    const { wrapper } = mountComponent(ProjectMedia, {
      props: { media: [video], label: 'Demo project', loadVideo: false },
    })

    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('supports multiple media items with carousel controls', () => {
    const { wrapper } = mountComponent(ProjectMedia, {
      props: { media: [video, image], label: 'Mixed project', loadVideo: true },
    })

    expect(wrapper.findAll('[role="group"]')).toHaveLength(2)
    expect(wrapper.findAll('button')).toHaveLength(4)
  })

  it('has no a11y violations before the video loads', async () => {
    const { wrapper } = mountComponent(ProjectMedia, {
      props: { media: [video], label: 'Demo project', loadVideo: false },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
