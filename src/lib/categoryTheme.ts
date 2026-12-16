import type { Category } from '../types'

export type CategoryTheme = {
  dot: string
  soft: string
  text: string
  gradient: string
}

const CATEGORY_THEMES: CategoryTheme[] = [
  {
    dot: '#B96F5E',
    soft: '#F6E3DC',
    text: '#8C4F42',
    gradient: 'linear-gradient(150deg, #C98B76, #8C5548)',
  },
  {
    dot: '#C08A3E',
    soft: '#F5E8D2',
    text: '#8A6428',
    gradient: 'linear-gradient(150deg, #D2A45F, #9A6E35)',
  },
  {
    dot: '#71805F',
    soft: '#E6EBDD',
    text: '#55634A',
    gradient: 'linear-gradient(150deg, #93A47E, #5F7052)',
  },
  {
    dot: '#6E8191',
    soft: '#E1E8EC',
    text: '#506674',
    gradient: 'linear-gradient(150deg, #8299A8, #546B7A)',
  },
  {
    dot: '#92708A',
    soft: '#EFE4EC',
    text: '#6F5068',
    gradient: 'linear-gradient(150deg, #A98CA1, #73576C)',
  },
  {
    dot: '#5F857C',
    soft: '#DFECE8',
    text: '#43645C',
    gradient: 'linear-gradient(150deg, #7FA39A, #4E6E66)',
  },
]

const FALLBACK_THEME: CategoryTheme = {
  dot: '#8A796C',
  soft: '#EFE7DD',
  text: '#6F6259',
  gradient: 'linear-gradient(150deg, #B7A28E, #7D6A5C)',
}

/**
 * カテゴリの並び順に合わせて色を割り当てる。
 * DBに色カラムを追加しなくても、チップとカードで同じ色を使える。
 */
export function getCategoryTheme(
  category: Category | undefined,
  categories: Category[]
): CategoryTheme {
  if (!category) {
    return FALLBACK_THEME
  }

  const index = categories.findIndex((item) => item.id === category.id)
  const themeIndex =
    index >= 0 ? index : Math.max(0, category.sort_order - 1)

  return CATEGORY_THEMES[themeIndex % CATEGORY_THEMES.length]
}
