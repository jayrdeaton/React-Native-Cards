# TODO

## Name CardTastic in the README (Jay, 2026-12-30: yes)

From the 2026-12-30 audit of the `@rific` and `@tastic` packages. Its opening says "Solitaire", which is CardTastic now, and links to Jay's GitHub profile rather than to the game.

## React Native 0.88 strict types

Deferred 2026-10-16 so the focus games could ship on Expo SDK 58 the same day: `@infinitetoken/tsconfig` 0.6 resolves React Native 0.88's legacy (pre-strict) types, and React Native removes those after 0.88. Apps type-check this package's source, and under the strict types it fails in 6 places (measured from an SDK 58 app with `customConditions: ["react-native"]` only): `src/CardBack.tsx:114` (TS2322), `src/CardBack.tsx:150` (TS2322), `src/DecoratedCardFace.tsx:106` (TS2322), `src/DecoratedCardFace.tsx:91` (TS2322), `src/DecoratedCourtFigure.tsx:59` (TS2322), `src/DecoratedCourtFigure.tsx:74` (TS2322). Mostly ref and event types moving to the strict instance types. Fix and release before the fleet moves past SDK 58 (see TSConfig's TODO.md).
