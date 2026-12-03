import { useEffect } from 'react'
import { useNavStore, type NavSnapshot } from '../state/nav'
import { dispatch } from './actions'
import { parseHash, snapshotToHash } from './hash'

/**
 * Keeps the URL hash in step with the tour (plan §4.4). It uses replaceState, so moving
 * around doesn't fill the browser history: Back still leaves the site. A hash typed into
 * the address bar moves the tour there.
 */
export function useHashSync(active: boolean) {
  useEffect(() => {
    if (!active) return
    const write = (snapshot: Pick<NavSnapshot, 'section' | 'focus'>) => {
      const hash = `#${snapshotToHash(snapshot)}`
      if (window.location.hash !== hash) window.history.replaceState(window.history.state, '', hash)
    }
    write(useNavStore.getState())

    const unsubscribe = useNavStore.subscribe((state, previous) => {
      if (state.section !== previous.section || state.focus !== previous.focus) write(state)
    })
    const onHashChange = () => {
      const accepted = dispatch(
        { type: 'route', snapshot: parseHash(window.location.hash) },
        'hash',
      )
      // Locked or unknown: put the address back to where the visitor really is.
      if (!accepted) write(useNavStore.getState())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => {
      unsubscribe()
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [active])
}
