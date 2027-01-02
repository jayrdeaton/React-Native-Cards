import { act, render } from '@testing-library/react-native'
import * as React from 'react'

import { courtArt } from '../artwork/court'
import { courtFigures } from '../artwork/decoratedCustom/courtFigures'
import { jack } from '../artwork/decoratedCustom/jack'
import { king } from '../artwork/decoratedCustom/king'
import { queen } from '../artwork/decoratedCustom/queen'
import { CardFace } from '../CardFace'
import type { TableColors } from '../colors'
import type { Card, Rank } from '../types'

// The web's court art, loaded the first time it's drawn (courtArt.web.ts), against the apps', which is always there (courtArt.ts).

const colors = { cardFace: '#FFFFFF', cardFaceInverted: '#1A1A1A', textBlack: '#1A1A1A', textBlackInverted: '#F2F2F2', textRed: '#C41E3A' } as TableColors
const card = (rank: Rank): Card => ({ id: `hearts-${rank}-0`, suit: 'hearts', rank, faceUp: true })

const { renderToStaticMarkup } = require('react-dom/server.node') as { renderToStaticMarkup: (element: React.ReactElement) => string }

let offline = false
const fetches: string[] = []
/** courtArtScripts.ts with no network: each piece handed over a moment later, or refused while `offline`. */
const FETCH = Object.fromEntries(
  Object.entries({ silhouettes: courtArt, figures: courtFigures, jack, queen, king }).map(([kind, art]) => [
    kind,
    async () => {
      fetches.push(kind)
      if (offline) throw new Error('offline')
      return art
    }
  ])
)

/** CardFace with the web's court art in place of the apps', as Metro picks it, and a fresh start each time: nothing loaded yet. */
function webCardFace(): typeof CardFace {
  let face: typeof CardFace | undefined
  jest.isolateModules(() => {
    // The one React this file renders with, not a second copy
    jest.doMock('react', () => React)
    jest.doMock('../courtArtScripts', () => ({ FETCH }))
    jest.doMock('../courtArt', () => require('../courtArt.web'))
    face = (require('../CardFace') as { CardFace: typeof CardFace }).CardFace
  })
  return face!
}

const shapes = (tree: unknown): number => (JSON.stringify(tree).match(/"type":"(Path|Rect|Circle|Line|Polygon|Polyline)"/g) ?? []).length

beforeEach(() => {
  offline = false
  fetches.length = 0
})

afterEach(() => jest.useRealTimers())

describe('court art on the web', () => {
  it.each([
    ['a silhouette', { muted: true }],
    ['a full-colour figure', {}],
    ['a decorated card', { cardStyle: 'decorated' as const }]
  ])('draws %s once it has loaded, the same as the apps', async (_, props) => {
    const Face = webCardFace()
    const element = <Face card={card(12)} colors={colors} width={64} height={93} {...props} />
    const app = await render(<CardFace card={card(12)} colors={colors} width={64} height={93} {...props} />)
    const web = await render(element)
    expect(shapes(app.toJSON())).toBeGreaterThan(5)
    expect(shapes(web.toJSON())).toBe(shapes(app.toJSON()))
  })

  it('draws the corner and no figure until then, and never waits for Ace to 10', async () => {
    offline = true
    jest.useFakeTimers()
    const Face = webCardFace()
    const face = await render(<Face card={card(12)} colors={colors} width={64} height={93} muted />)
    const app = await render(<CardFace card={card(12)} colors={colors} width={64} height={93} muted />)
    expect(shapes(face.toJSON())).toBeGreaterThan(0)
    expect(shapes(face.toJSON())).toBeLessThan(shapes(app.toJSON()))
    const ten = await render(<Face card={card(10)} colors={colors} width={64} height={93} cardStyle='decorated' />)
    const appTen = await render(<CardFace card={card(10)} colors={colors} width={64} height={93} cardStyle='decorated' />)
    expect(shapes(ten.toJSON())).toBe(shapes(appTen.toJSON()))
  })

  it('asks again after a fetch that failed', async () => {
    offline = true
    jest.useFakeTimers()
    const Face = webCardFace()
    const face = await render(<Face card={card(12)} colors={colors} width={64} height={93} muted />)
    const before = shapes(face.toJSON())
    await act(async () => {
      await jest.advanceTimersByTimeAsync(3000)
    })
    expect(shapes(face.toJSON())).toBe(before)
    offline = false
    await act(async () => {
      await jest.advanceTimersByTimeAsync(3000)
    })
    expect(shapes(face.toJSON())).toBeGreaterThan(before)
    expect(fetches).toEqual(['silhouettes', 'silhouettes', 'silhouettes'])
  })

  it('fetches a piece once for a whole table of cards, and only the pieces drawn', async () => {
    const Face = webCardFace()
    const table = ([11, 11, 12, 13, 1, 10] as Rank[]).map((rank, i) => <Face key={i} card={card(rank)} colors={colors} width={64} height={93} cardStyle='decorated' />)
    await render(<>{table}</>)
    expect(fetches).toEqual(['jack', 'queen', 'king'])
  })

  it('has every piece ready after loadCourtArt, for a server render that cannot wait', async () => {
    let art: typeof import('../courtArt.web') | undefined
    jest.isolateModules(() => {
      jest.doMock('react', () => React)
      jest.doMock('../courtArtScripts', () => ({ FETCH }))
      art = require('../courtArt.web')
    })
    await art!.loadCourtArt()
    const seen: unknown[] = []
    const Probe = () => {
      seen.push(art!.useCourtArt('silhouettes'), art!.useCourtArt('figures'), art!.useCourtArt('jack'), art!.useCourtArt('queen'), art!.useCourtArt('king'), art!.useCourtArt(null))
      return null
    }
    renderToStaticMarkup(<Probe />)
    expect(seen).toEqual([courtArt, courtFigures, jack, queen, king, null])
  })
})
