import { describe, expect, it } from 'vitest'

// Button already spaces its children (`gap-2`). An icon inside a Button with
// its own margin (mr-2, ml-2, …) doubles the gap, e.g. "+   Novi nalog".
const sources = import.meta.glob('/src/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const MARGIN = /(^|\s)m[rlx]-(0\.5|1|1\.5|2|3)(\s|$)/

describe('icons inside <Button>', () => {
  it('have no own margin (the button gap spaces them)', () => {
    const offenders: string[] = []
    for (const [file, src] of Object.entries(sources)) {
      if (file.includes('.test.')) continue
      for (const button of src.matchAll(
        /<Button\b[^>]*?>([\s\S]*?)<\/Button>/g
      )) {
        for (const el of button[1].matchAll(
          /<([A-Z]\w*)\s+className="([^"]*)"/g
        )) {
          if (/(^|\s)size-/.test(el[2]) && MARGIN.test(el[2])) {
            offenders.push(`${file}: <${el[1]} className="${el[2]}">`)
          }
        }
      }
    }
    expect(offenders).toEqual([])
  })
})
