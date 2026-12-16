import { describe, expect, it } from 'vitest'

import type { Place } from '../types'
import { ALL_CATEGORIES, countPlacesByStatus, filterPlaces } from './places'

function makePlace(overrides: Partial<Place> = {}): Place {
  return {
    id: 'place-1',
    couple_id: 'couple-1',
    name: '海が見えるカフェ',
    google_maps_url: 'https://maps.google.com',
    sns_url: null,
    category_id: 'cat-cafe',
    memo: null,
    status: 'want',
    added_by: 'user-1',
    visited_at: null,
    created_at: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

const places: Place[] = [
  makePlace({ id: 'p1', name: '海が見えるカフェ' }),
  makePlace({
    id: 'p2',
    name: '路地裏のそば屋',
    category_id: 'cat-food',
  }),
  makePlace({
    id: 'p3',
    name: '丘の上の植物園',
    category_id: 'cat-outing',
  }),
  makePlace({
    id: 'p4',
    name: '駅前のプリンのお店',
    status: 'visited',
  }),
  makePlace({
    id: 'p5',
    name: 'Cafe Blue',
    category_id: 'cat-cafe',
  }),
]

describe('filterPlaces', () => {
  it('タブ（status）で絞り込む', () => {
    const result = filterPlaces(places, {
      status: 'visited',
      categoryFilter: ALL_CATEGORIES,
      searchQuery: '',
    })
    expect(result.map((place) => place.id)).toEqual(['p4'])
  })

  it('カテゴリで絞り込む', () => {
    const result = filterPlaces(places, {
      status: 'want',
      categoryFilter: 'cat-food',
      searchQuery: '',
    })
    expect(result.map((place) => place.id)).toEqual(['p2'])
  })

  it('「すべて」ではカテゴリで絞り込まない', () => {
    const result = filterPlaces(places, {
      status: 'want',
      categoryFilter: ALL_CATEGORIES,
      searchQuery: '',
    })
    expect(result).toHaveLength(4)
  })

  it('名前の部分一致で検索できる', () => {
    const result = filterPlaces(places, {
      status: 'want',
      categoryFilter: ALL_CATEGORIES,
      searchQuery: 'カフェ',
    })
    expect(result.map((place) => place.id)).toEqual(['p1'])
  })

  it('検索は大文字小文字を区別しない', () => {
    const result = filterPlaces(places, {
      status: 'want',
      categoryFilter: ALL_CATEGORIES,
      searchQuery: 'cafe',
    })
    expect(result.map((place) => place.id)).toEqual(['p5'])
  })

  it('タブ・カテゴリ・検索を組み合わせられる', () => {
    const result = filterPlaces(places, {
      status: 'want',
      categoryFilter: 'cat-cafe',
      searchQuery: 'blue',
    })
    expect(result.map((place) => place.id)).toEqual(['p5'])
  })

  it('一致しなければ空配列を返す', () => {
    const result = filterPlaces(places, {
      status: 'want',
      categoryFilter: ALL_CATEGORIES,
      searchQuery: '存在しない場所',
    })
    expect(result).toEqual([])
  })
})

describe('countPlacesByStatus', () => {
  it('行きたい／行ったの件数を数える', () => {
    expect(countPlacesByStatus(places)).toEqual({
      want: 4,
      visited: 1,
    })
  })

  it('空配列では両方0になる', () => {
    expect(countPlacesByStatus([])).toEqual({ want: 0, visited: 0 })
  })
})
