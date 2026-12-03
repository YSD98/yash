/** The live build log on the loading screen: real loading steps, honestly reported. */
export interface LogLine {
  status(text: string): void
  ok(text?: string): void
  fail(text?: string): void
}

const MAX_LINES = 7

export function createLog(container: HTMLElement) {
  function line(text: string): LogLine {
    const row = document.createElement('div')
    row.className = 'log__line'
    const label = document.createElement('span')
    label.textContent = `> ${text}`
    const state = document.createElement('span')
    state.className = 'log__state'
    state.textContent = '…'
    row.append(label, state)
    container.append(row)
    while (container.children.length > MAX_LINES) container.firstElementChild?.remove()

    return {
      status: (value) => {
        state.textContent = value
        state.classList.remove('log__state--ok', 'log__state--fail')
      },
      ok: (value = 'ok') => {
        state.textContent = value
        state.classList.add('log__state--ok')
      },
      fail: (value = 'failed') => {
        state.textContent = value
        state.classList.add('log__state--fail')
      },
    }
  }
  return { line }
}
