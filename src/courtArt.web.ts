import { useCallback, useEffect, useSyncExternalStore } from 'react'

import { FETCH } from './courtArtScripts'
import type { CourtArt } from './courtArtTypes'

/** How long after a failed fetch a card still on screen asks again. */
export const RETRY_MS = 3000

const loaded: Partial<CourtArt> = {}
const loading: Partial<Record<keyof CourtArt, Promise<void>>> = {}
const listeners = new Set<() => void>()

/** Fetches a piece (courtArtScripts.ts) once however many cards ask. A failed fetch keeps nothing, so the next ask tries again. */
function load<K extends keyof CourtArt>(kind: K): Promise<void> {
  if (loaded[kind]) return Promise.resolve()
  return (loading[kind] ??= FETCH[kind]()
    .then((art) => {
      loaded[kind] = art
      listeners.forEach((listener) => listener())
    })
    .finally(() => {
      delete loading[kind]
    }))
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** One piece of the court art, or null while it loads (the card draws without its figure until then), or null for no piece. */
export function useCourtArt<K extends keyof CourtArt>(kind: K | null): CourtArt[K] | null {
  const current = useCallback((): CourtArt[K] | null => (kind && loaded[kind]) ?? null, [kind])
  const art = useSyncExternalStore(subscribe, current, current)
  useEffect(() => {
    if (!kind) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let gone = false
    const ask = () => {
      load(kind).catch(() => {
        if (!gone) timer = setTimeout(ask, RETRY_MS)
      })
    }
    ask()
    return () => {
      gone = true
      clearTimeout(timer)
    }
  }, [kind])
  return art
}

/** Loads every court card's art ahead of drawing one, for a page that will draw them all, or a picture made with a server render,
 * which can't wait for them. */
export async function loadCourtArt(): Promise<void> {
  await Promise.all((Object.keys(FETCH) as (keyof CourtArt)[]).map(load))
}
