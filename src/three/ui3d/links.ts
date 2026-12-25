/** Opens a link in a new tab, safely (plan §4.7). */
export function openLink(href: string) {
  window.open(href, '_blank', 'noopener,noreferrer')
}
