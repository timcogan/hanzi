import { Component, Suspense, type ReactNode } from 'react'
import { useApp } from './context'

// Keep the rest of the course available if an incomplete offline install
// leaves the optional dictionary chunk unavailable.
class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function DictionaryBoundary({
  children,
  fallbackContent,
}: {
  children: ReactNode
  fallbackContent?: ReactNode
}) {
  const { local } = useApp()
  return (
    <Boundary
      fallback={
        <>
          {fallbackContent}
          <p className="panel pad" role="alert">
            {local(
              'The dictionary could not load. Check your connection and ',
              'No se pudo cargar el diccionario. Comprueba tu conexión y ',
            )}
            <a href={location.href}>{local('reload the page', 'vuelve a cargar la página')}</a>.
          </p>
        </>
      }
    >
      <Suspense fallback={<p role="status">{local('Loading characters…', 'Cargando caracteres…')}</p>}>
        {children}
      </Suspense>
    </Boundary>
  )
}
