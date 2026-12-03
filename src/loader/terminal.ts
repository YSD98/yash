import { profile } from '../content/profile'

/**
 * The mini terminal on the loading screen: quick facts while the office loads.
 * Desktop visitors can type; touch visitors tap the command chips.
 */
interface TerminalOptions {
  showInput: boolean
  onToggleTheme(): string
}

const CHIPS = ['help', 'whoami', 'skills', 'projects', 'theme']
const MAX_OUTPUT_LINES = 9

export function createTerminal(container: HTMLElement, options: TerminalOptions) {
  const commands: Record<string, () => string[]> = {
    help: () => [
      'Available commands:',
      '  whoami    who runs this office',
      '  skills    what I work with',
      '  projects  what you will find inside',
      '  contact   how to reach me',
      '  theme     flip the office lights',
      '  clear     clear the screen',
    ],
    whoami: () => [`${profile.name}: ${profile.title}`, profile.tagline],
    skills: () =>
      Object.entries(profile.skills).map(
        ([group, items]) => `${group.padEnd(6)} ${items.join(', ')}`,
      ),
    projects: () => [
      `Categories: ${profile.projectCategories.join(' · ')}`,
      'They live in the hologram by the sofa. Step inside to see them.',
    ],
    contact: () => ["I'll hand you a tablet with my details at the end of the tour."],
    theme: () => [options.onToggleTheme()],
    hire: () => ['Excellent choice. Step inside and let me show you why.'],
    sudo: () => ['Nice try. This office runs on coffee, not root.'],
    ls: () => ['desk/  sofa/  wall-of-fame/  tablet/  coffee.mug'],
  }

  const output = document.createElement('div')
  output.className = 'terminal__output'
  output.setAttribute('aria-live', 'polite')

  const print = (text: string, kind: 'cmd' | 'out' = 'out') => {
    const row = document.createElement('div')
    row.className = kind === 'cmd' ? 'terminal__cmd' : 'terminal__out'
    row.textContent = text
    output.append(row)
    while (output.children.length > MAX_OUTPUT_LINES) output.firstElementChild?.remove()
  }

  const run = (raw: string) => {
    const name = raw.trim().toLowerCase()
    if (!name) return
    print(`visitor@office:~$ ${name}`, 'cmd')
    if (name === 'clear') {
      output.replaceChildren()
      return
    }
    const command = commands[name]
    const lines = command ? command() : [`command not found: ${name}. Try 'help'.`]
    lines.forEach((line) => print(line))
  }

  print("Waiting for the office to open? Type 'help'.")

  container.append(output)

  if (options.showInput) {
    const form = document.createElement('form')
    form.className = 'terminal__form'
    const prompt = document.createElement('label')
    prompt.className = 'terminal__prompt'
    prompt.textContent = 'visitor@office:~$'
    prompt.htmlFor = 'terminal-input'
    const input = document.createElement('input')
    input.id = 'terminal-input'
    input.className = 'terminal__input'
    input.autocomplete = 'off'
    input.spellcheck = false
    input.setAttribute('autocapitalize', 'off')
    input.setAttribute('aria-label', 'Terminal command')
    form.append(prompt, input)
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      run(input.value)
      input.value = ''
    })
    container.append(form)
    output.addEventListener('click', () => input.focus())
  }

  const chips = document.createElement('div')
  chips.className = 'terminal__chips'
  for (const name of CHIPS) {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.className = 'chip'
    chip.textContent = name
    chip.addEventListener('click', () => run(name))
    chips.append(chip)
  }
  container.append(chips)
}
