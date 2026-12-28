// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import type { KargoProjectSummary } from '../../api/kargo'
import { useChosenKargoProject } from './routes'

const summary = (name: string, failingStages: number): KargoProjectSummary => ({ name, stages: 3, failingStages, failingWarehouses: 0 })

it('keeps the project that opened when a refresh changes which one is failing', async () => {
  const root = createRoot(document.createElement('div'))
  let shown: string | undefined
  const Page = ({ projects, namespaces, requested = null }: { projects: KargoProjectSummary[]; namespaces: string[]; requested?: string | null }) => {
    shown = useChosenKargoProject(projects, requested, namespaces).project
    return null
  }
  const show = async (projects: KargoProjectSummary[], namespaces: string[] = [], requested?: string) => {
    await act(async () => { root.render(<Page projects={projects} namespaces={namespaces} requested={requested} />) })
    return shown
  }
  expect(await show([summary('a', 0), summary('b', 1)])).toBe('b')
  expect(await show([summary('a', 1), summary('b', 0)])).toBe('b')
  expect(await show([summary('a', 1), summary('b', 0)], ['a'])).toBe('a')
  expect(await show([summary('a', 1), summary('b', 0)], ['a'], 'b')).toBe('b')
  expect(await show([summary('a', 0)], ['a'])).toBe('a')
  expect(await show([summary('a', 0), summary('b', 1)], [], 'gone')).toBe('b')
  expect(await show([summary('a', 1), summary('b', 0)], [], 'gone')).toBe('b')
  await act(async () => { root.unmount() })
})
