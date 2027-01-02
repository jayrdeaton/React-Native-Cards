/**
 * @jest-environment node
 */
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.join(__dirname, '..')
const COURT_ART = /(?:from|import\()\s*'[^']*artwork\/(?:court|decoratedCustom\/(?:courtFigures|jack|queen|king))'/

/** Every source file but the tests and the art itself. */
const files = fs.readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) => /\.tsx?$/.test(file) && !/^(__|artwork)/.test(file))

describe('the court art', () => {
  // One plain import anywhere else puts 1.4 MB back in every web page's first script, and nothing looks wrong
  it('is imported only by courtArt.ts and courtArtScripts.ts (types apart)', () => {
    const importers = files.filter((file) => {
      const source = fs.readFileSync(path.join(SRC, file), 'utf8')
      return source.split('\n').some((line) => COURT_ART.test(line) && !line.startsWith('import type'))
    })
    expect(importers.sort()).toEqual(['courtArt.ts', 'courtArtScripts.ts'])
  })

  it('is only ever fetched by courtArtScripts.ts, never imported outright', () => {
    const source = fs.readFileSync(path.join(SRC, 'courtArtScripts.ts'), 'utf8')
    expect(source.split('\n').filter((line) => COURT_ART.test(line) && !line.includes('import('))).toEqual([])
  })
})
