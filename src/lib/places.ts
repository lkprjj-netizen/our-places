import type { Place } from '../types'

export type PlaceTab = 'want' | 'visited'

export const ALL_CATEGORIES = 'すべて'

type FilterPlacesOptions = {
  status: PlaceTab
  categoryFilter: string
  searchQuery: string
}

/**
 * タブ・カテゴリ・検索文字列で場所を絞り込む。
 * 検索は大文字小文字を区別しない部分一致。
 */
export function filterPlaces(
  places: Place[],
  { status, categoryFilter, searchQuery }: FilterPlacesOptions
): Place[] {
  const query = searchQuery.toLowerCase()

  return places.filter(
    (place) =>
      place.status === status &&
      (categoryFilter === ALL_CATEGORIES ||
        place.category_id === categoryFilter) &&
      place.name.toLowerCase().includes(query)
  )
}

export function countPlacesByStatus(places: Place[]): {
  want: number
  visited: number
} {
  return {
    want: places.filter((place) => place.status === 'want').length,
    visited: places.filter((place) => place.status === 'visited').length,
  }
}
