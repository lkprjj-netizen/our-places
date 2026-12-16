import { describe, expect, it } from 'vitest'

import {
  MAX_CATEGORIES,
  MAX_CATEGORY_NAME_LENGTH,
  MAX_MEMO_LENGTH,
  MAX_PLACE_NAME_LENGTH,
  validateCategoryName,
  validatePlaceInput,
  validateRating,
} from './validation'

describe('validateCategoryName', () => {
  it('通常の名前は通る', () => {
    expect(validateCategoryName('カフェ', 3)).toBeNull()
  })

  it('空文字はエラーになる', () => {
    expect(validateCategoryName('', 0)).toBe(
      'カテゴリ名を入力してください。'
    )
  })

  it('空白だけでもエラーになる', () => {
    expect(validateCategoryName('   ', 0)).toBe(
      'カテゴリ名を入力してください。'
    )
  })

  it('上限文字数ちょうどは通る', () => {
    const name = 'あ'.repeat(MAX_CATEGORY_NAME_LENGTH)
    expect(validateCategoryName(name, 0)).toBeNull()
  })

  it('上限を超えるとエラーになる', () => {
    const name = 'あ'.repeat(MAX_CATEGORY_NAME_LENGTH + 1)
    expect(validateCategoryName(name, 0)).toContain('文字以内')
  })

  it('カテゴリ数が上限に達していると追加できない', () => {
    expect(validateCategoryName('新しいカテゴリ', MAX_CATEGORIES)).toBe(
      `カテゴリは${MAX_CATEGORIES}件までです。`
    )
  })

  it('件数を渡さなければ件数チェックをしない（編集時）', () => {
    expect(validateCategoryName('カフェ')).toBeNull()
  })
})

describe('validatePlaceInput', () => {
  const valid = {
    name: '海が見えるカフェ',
    memo: 'テラス席がある',
    categoryId: 'cat-cafe',
  }

  it('通常の入力は通る', () => {
    expect(validatePlaceInput(valid)).toBeNull()
  })

  it('名前が空だとエラーになる', () => {
    expect(validatePlaceInput({ ...valid, name: '  ' })).toBe(
      '場所の名前を入力してください。'
    )
  })

  it('名前が上限文字数ちょうどは通る', () => {
    const name = 'あ'.repeat(MAX_PLACE_NAME_LENGTH)
    expect(validatePlaceInput({ ...valid, name })).toBeNull()
  })

  it('名前が上限を超えるとエラーになる', () => {
    const name = 'あ'.repeat(MAX_PLACE_NAME_LENGTH + 1)
    expect(validatePlaceInput({ ...valid, name })).toContain('文字以内')
  })

  it('メモが上限を超えるとエラーになる', () => {
    const memo = 'あ'.repeat(MAX_MEMO_LENGTH + 1)
    expect(validatePlaceInput({ ...valid, memo })).toContain('文字以内')
  })

  it('メモは空でも通る', () => {
    expect(validatePlaceInput({ ...valid, memo: '' })).toBeNull()
  })

  it('カテゴリ未選択はエラーになる', () => {
    expect(validatePlaceInput({ ...valid, categoryId: null })).toBe(
      'カテゴリを選択してください。'
    )
  })
})

describe('validateRating', () => {
  it.each([1, 2, 3, 4, 5])('%i点は通る', (rating) => {
    expect(validateRating(rating)).toBeNull()
  })

  it.each([0, 6, -1])('%i点はエラーになる', (rating) => {
    expect(validateRating(rating)).toBe('評価を選択してください。')
  })

  it('小数やNaNはエラーになる', () => {
    expect(validateRating(3.5)).toBe('評価を選択してください。')
    expect(validateRating(Number.NaN)).toBe('評価を選択してください。')
  })
})
