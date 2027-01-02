import { courtArt } from './artwork/court'
import { courtFigures } from './artwork/decoratedCustom/courtFigures'
import { jack } from './artwork/decoratedCustom/jack'
import { king } from './artwork/decoratedCustom/king'
import { queen } from './artwork/decoratedCustom/queen'
import type { CourtArt } from './courtArtTypes'

const ART: CourtArt = { silhouettes: courtArt, figures: courtFigures, jack, queen, king }

/** One piece of the court art, or null for no piece. On iPhone, Android and in Node it's all in the app, so it's always there. The web
 * has courtArt.web.ts instead, which answers null until the piece has loaded. Both files end in .ts on purpose: a .web.tsx beside this
 * would never be picked. Nothing else may import the court art itself (courtArtImports.test.ts). */
export function useCourtArt<K extends keyof CourtArt>(kind: K | null): CourtArt[K] | null {
  return kind && ART[kind]
}

/** Loads every court card's art ahead of drawing one. Only the web has anything to load: here it resolves at once. */
export function loadCourtArt(): Promise<void> {
  return Promise.resolve()
}
