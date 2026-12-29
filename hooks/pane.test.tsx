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
  on('session.id', () => ({ value: 'abcdef12-3456' }))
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

test('a scheduled task session makes no sound and the diary says so', async ($: any, on: any) => {
  let now = 1_000_000
  let played = 0
  const store = new Map<string, unknown>()
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => { store.set(e.key, e.value); return { value: undefined } })
  on('clock.now', () => ({ value: now }))
  on('session.id', () => ({ value: 'abcdef12-3456' }))
  on('process.run', () => { played += 1; return { value: { exitCode: 0, stdout: '', stderr: '' } } })
  on('session.state', (_: any, e: any) => ({ status: e.status }))
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))

  await $.prompt.submit({ text: '<scheduled-task name="faro">read</scheduled-task>', origin: { kind: 'scheduled-trigger' } })
  await $.session.state({ status: 'busy' })
  now += 90_000
  await $.session.state({ status: 'idle' })

  expect(played).toBe(0)
  expect(JSON.stringify(store.get('sound-log'))).toContain('muted: scheduled task')
  expect(JSON.stringify(store.get('sound-log'))).toContain('abcdef12')
})

test('a background command keeps its log row running and records the real duration', async ($: any, on: any) => {
  let now = 1_000_000
  const store = new Map<string, unknown>()
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => { store.set(e.key, e.value); return { value: undefined } })
  on('clock.now', () => ({ value: now }))
  on('session.id', () => ({ value: 'abcdef12-3456' }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  on('tool.call', () => ({ result: { backgroundTaskId: 'b1' } }))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await $.tool.call({ tool: 'Bash', tool_use_id: 't1', command: 'make', description: 'Build it' })
  expect(await ui.find({ type: 'Text', text: /✓/ })).toBeFalsy()
  now += 180_000
  await $.prompt.submit({ text: '<task-id>b1</task-id><status>completed</status>', origin: { kind: 'task-notification' } })
  expect(await ui.find({ type: 'Text', text: /✓ 3/ })).toBeTruthy()
  await ui.unmount()
})

test('a finished task raises a system notification naming the session', async ($: any, on: any) => {
  let now = 1_000_000
  const notices: any[] = []
  const store = new Map<string, unknown>()
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => { store.set(e.key, e.value); return { value: undefined } })
  on('clock.now', () => ({ value: now }))
  on('session.id', () => ({ value: 'abcdef12-3456' }))
  on('session.root', () => ({ value: 'C:/work/shop-api' }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('session.state', (_: any, e: any) => ({ status: e.status }))
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  on('ui.notify', (_: any, e: any) => { notices.push(e); return { value: { isSent: true, channel: 'client' } } })

  await $.prompt.submit({ text: 'Fix the tax rounding in checkout and add a test for it', origin: { kind: 'composer' } })
  await $.session.state({ status: 'busy' })
  now += 90_000
  await $.session.state({ status: 'idle' })

  expect(notices.length).toBe(1)
  expect(notices[0].title).toContain('Task complete')
  expect(notices[0].text).toContain('shop-api')
  expect(notices[0].text).toContain('Fix the tax rounding')
  expect(notices[0].untilBack).toBe(true)
})

test('a scheduled task session raises no notification', async ($: any, on: any) => {
  let now = 1_000_000
  const notices: any[] = []
  const store = new Map<string, unknown>()
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => { store.set(e.key, e.value); return { value: undefined } })
  on('clock.now', () => ({ value: now }))
  on('session.id', () => ({ value: 'abcdef12-3456' }))
  on('session.root', () => ({ value: 'C:/work/shop-api' }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('session.state', (_: any, e: any) => ({ status: e.status }))
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  on('ui.notify', (_: any, e: any) => { notices.push(e); return { value: { isSent: true, channel: 'client' } } })

  await $.prompt.submit({ text: '<scheduled-task name="faro">read</scheduled-task>', origin: { kind: 'scheduled-trigger' } })
  await $.session.state({ status: 'busy' })
  now += 90_000
  await $.session.state({ status: 'idle' })

  expect(notices.length).toBe(0)
})

test('the seasonal scene shows behind the hero, greets once a day and can be turned off', async ($: any, on: any) => {
  const now = new Date(2026, 11, 29, 12).getTime()
  const played: string[] = []
  const store = new Map<string, unknown>()
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => { store.set(e.key, e.value); return { value: undefined } })
  on('store.delete', (_: any, e: any) => { store.delete(e.key); return { value: undefined } })
  on('clock.now', () => ({ value: now }))
  on('session.id', () => ({ value: 'abcdef12-3456' }))
  on('process.run', (_: any, e: any) => { played.push(JSON.stringify(e)); return { value: { exitCode: 0, stdout: '', stderr: '' } } })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  on('ui.open', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await $.prompt.submit({ text: 'hello', origin: { kind: 'composer' } })
  await $.prompt.submit({ text: 'again', origin: { kind: 'composer' } })
  expect(played.filter(p => p.includes('season_nativity')).length).toBe(1)
  const scenes = async () => (await ui.findAll({ type: 'Svg' })).map((s: any) => s.props.alt).filter((a: string) => a.endsWith(' scene'))
  expect(await scenes()).toEqual(['nativity scene'])

  await $.command.run({ command: 'adventure-season', args: 'off' })
  expect(await scenes()).toEqual([])
  await ui.unmount()
})
