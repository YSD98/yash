import { Component, type ErrorInfo, type ReactNode } from 'react'
import { showUnsupported } from '../shell/unsupported'

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

/** If the 3D app crashes, fall back to the "not supported" popup with the resume (plan §4.2). */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The 3D office crashed:', error, info.componentStack)
    showUnsupported('crash')
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
