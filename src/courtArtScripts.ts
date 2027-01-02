import type { CourtArt } from './courtArtTypes'

/** On the web each piece of the court art is a script of its own, fetched the first time a card that needs it is drawn, so a page
 * doesn't carry 1.4 MB of court cards it may never draw (CardTastic's menu waited 7 seconds for them on slow 4G). Only courtArt.web.ts
 * imports this. It's a file of its own so the tests can stand in for it: Jest can't run an import(). */
export const FETCH: { [K in keyof CourtArt]: () => Promise<CourtArt[K]> } = {
  silhouettes: () => import('./artwork/court').then((m) => m.courtArt),
  figures: () => import('./artwork/decoratedCustom/courtFigures').then((m) => m.courtFigures),
  jack: () => import('./artwork/decoratedCustom/jack').then((m) => m.jack),
  queen: () => import('./artwork/decoratedCustom/queen').then((m) => m.queen),
  king: () => import('./artwork/decoratedCustom/king').then((m) => m.king)
}
