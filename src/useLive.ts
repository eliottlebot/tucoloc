import { useEffect, useState } from 'react'
import type { Backend, Topic } from './backend/Backend'

/** How each topic's data loads. */
const LOADS = {
  flatmates: (backend: Backend) => backend.listFlatmates(),
  expenses: (backend: Backend) => backend.listExpenses(),
  settlements: (backend: Backend) => backend.listSettlements(),
  shopping: (backend: Backend) => backend.listShoppingItems(),
} satisfies Record<Topic, (backend: Backend) => Promise<unknown>>

type Data<T extends Topic> = Awaited<ReturnType<(typeof LOADS)[T]>>

/** The last data loaded for each topic, per Backend: a screen opened again shows it at once, while it reloads. */
const lastLoaded = new WeakMap<Backend, Map<Topic, unknown>>()

function lastLoadedBy(backend: Backend) {
  let data = lastLoaded.get(backend)
  if (!data) lastLoaded.set(backend, (data = new Map()))
  return data
}

/** Loads a topic's data (showing the last loaded one meanwhile), then reloads it whenever the Backend reports a change on it. */
export function useLive<T extends Topic>(backend: Backend, topic: T): Data<T> | undefined {
  const [data, setData] = useState(() => lastLoadedBy(backend).get(topic) as Data<T> | undefined)

  useEffect(() => {
    let active = true
    const reload = () =>
      LOADS[topic](backend).then((d) => {
        lastLoadedBy(backend).set(topic, d)
        if (active) setData(d as Data<T>)
      })
    reload()
    const unsubscribe = backend.subscribe((t) => t === topic && reload())
    return () => {
      active = false
      unsubscribe()
    }
  }, [backend, topic])

  return data
}
