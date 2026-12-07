import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'adventure_mod', component: 'Pane', requestId: 'adventure',
  props: { title: 'Adventure', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

test('a long turn ends with the victory pose drawn on the open pane', async ($: any, on: any) => {
  let now = 1_000_000
  const store = new Map<string, unknown>()
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => { store.set(e.key, e.value); return { value: undefined } })
  on('clock.now', () => ({ value: now }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('session.state', (_: any, e: any) => ({ status: e.status }))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await $.session.state({ status: 'busy' })
  now += 90_000
  await $.session.state({ status: 'idle' })

  expect(await ui.find({ type: 'Text', text: /Task complete/ })).toBeTruthy()
  const hero: any = await ui.find({ type: 'Svg' })
  expect(hero.props.alt).toMatch(/victory/)
  expect(String(hero.props.source)).toContain('class="jp"')
  await ui.unmount()
})
