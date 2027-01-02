import type { CourtRank } from './artwork/court'
import type { DecoratedArt, OutlineArt } from './artwork/types'
import type { Suit } from './types'

/** Every Jack, Queen and King's art, in the pieces the web loads it in. It is all but 40 KB of the package's art (1.4 MB compressed),
 * which is why it's kept apart: see courtArt.ts and courtArt.web.ts. */
export interface CourtArt {
  /** CourtFigure's single-tone silhouettes: a muted court card. */
  silhouettes: Record<CourtRank, OutlineArt>
  /** DecoratedCourtFigure's full-colour figures: a court card in every style but `decorated`. */
  figures: Record<Suit, Record<CourtRank, DecoratedArt>>
  /** DecoratedCardFace's whole cards, a rank at a time: a court card in the `decorated` style. */
  jack: Record<Suit, DecoratedArt>
  queen: Record<Suit, DecoratedArt>
  king: Record<Suit, DecoratedArt>
}
