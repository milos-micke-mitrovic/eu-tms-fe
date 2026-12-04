import { describe, expect, it } from 'vitest'
import type React from 'react'
import { isRowClick } from './data-table'
import { columnPin } from './column-meta'

function clickOn(target: Element, row: HTMLElement) {
  return {
    target,
    currentTarget: row,
  } as unknown as React.MouseEvent<HTMLElement>
}

describe('isRowClick', () => {
  const row = document.createElement('tr')
  row.innerHTML =
    '<td id="plain">text</td><td><button id="btn"><span id="icon">x</span></button></td><td><a id="link" href="#">l</a></td><td><div role="menuitem" id="item"></div></td><td><span data-no-row-click id="opt">o</span></td>'
  document.body.appendChild(row)
  const el = (id: string) => row.querySelector(`#${id}`)!

  it('accepts a click on plain cell content', () => {
    expect(isRowClick(clickOn(el('plain'), row))).toBe(true)
  })

  it('ignores clicks on controls inside the row (also their children)', () => {
    for (const id of ['btn', 'icon', 'link', 'item', 'opt']) {
      expect(isRowClick(clickOn(el(id), row))).toBe(false)
    }
  })

  it('ignores clicks bubbling from a portal (menu/dialog outside the row)', () => {
    const portal = document.createElement('div')
    document.body.appendChild(portal)
    expect(isRowClick(clickOn(portal, row))).toBe(false)
  })
})

describe('columnPin', () => {
  it('freezes the first column by default and honours meta', () => {
    expect(columnPin(undefined, 0)).toBe('left')
    expect(columnPin(undefined, 3)).toBeUndefined()
    expect(columnPin({ pin: false }, 0)).toBeUndefined()
    expect(columnPin({ pin: 'right' }, 7)).toBe('right')
    expect(columnPin({ pin: 'left' }, 2)).toBe('left')
  })
})
