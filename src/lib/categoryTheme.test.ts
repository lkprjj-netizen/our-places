import { describe, expect, it } from 'vitest'

import type { Category } from '../types'
import { getCategoryTheme } from './categoryTheme'

function makeCategory(id: string, sortOrder: number): Category {
  return {
    id,
    couple_id: 'couple-1',
    name: id,
    sort_order: sortOrder,
  }
}

const categories = [
  makeCategory('cat-1', 1),
  makeCategory('cat-2', 2),
  makeCategory('cat-3', 3),
]

describe('getCategoryTheme', () => {
  it('カテゴリごとに違う色を割り当てる', () => {
    const themes = categories.map((category) =>
      getCategoryTheme(category, categories)
    )
    const dots = themes.map((theme) => theme.dot)
    expect(new Set(dots).size).toBe(categories.length)
  })

  it('同じカテゴリには常に同じ色を返す', () => {
    const first = getCategoryTheme(categories[0], categories)
    const second = getCategoryTheme(categories[0], categories)
    expect(first).toEqual(second)
  })

  it('色の数を超えたら最初から繰り返す', () => {
    const many = Array.from({ length: 8 }, (_, index) =>
      makeCategory(`cat-${index + 1}`, index + 1)
    )
    // パレットは6色なので、7番目は1番目と同じ色になる
    expect(getCategoryTheme(many[6], many)).toEqual(
      getCategoryTheme(many[0], many)
    )
  })

  it('カテゴリがなければフォールバック色を返す', () => {
    const theme = getCategoryTheme(undefined, categories)
    expect(theme.dot).toBe('#8A796C')
  })

  it('一覧にないカテゴリは sort_order で色を決める', () => {
    const orphan = makeCategory('cat-unknown', 2)
    expect(getCategoryTheme(orphan, categories)).toEqual(
      getCategoryTheme(categories[1], categories)
    )
  })
})
