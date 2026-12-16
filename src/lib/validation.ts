export const MAX_CATEGORY_NAME_LENGTH = 20
export const MAX_CATEGORIES = 20
export const MAX_PLACE_NAME_LENGTH = 50
export const MAX_MEMO_LENGTH = 200

/**
 * カテゴリ名のバリデーション。
 * 問題がなければ null、あれば利用者向けエラーメッセージを返す。
 */
export function validateCategoryName(
  name: string,
  currentCategoryCount?: number
): string | null {
  const trimmed = name.trim()

  if (!trimmed) {
    return 'カテゴリ名を入力してください。'
  }

  if (trimmed.length > MAX_CATEGORY_NAME_LENGTH) {
    return `カテゴリ名は${MAX_CATEGORY_NAME_LENGTH}文字以内で入力してください。`
  }

  if (
    currentCategoryCount !== undefined &&
    currentCategoryCount >= MAX_CATEGORIES
  ) {
    return `カテゴリは${MAX_CATEGORIES}件までです。`
  }

  return null
}

type PlaceInput = {
  name: string
  memo: string
  categoryId: string | null
}

/**
 * 場所の追加・編集で共通のバリデーション。
 */
export function validatePlaceInput({
  name,
  memo,
  categoryId,
}: PlaceInput): string | null {
  if (!name.trim()) {
    return '場所の名前を入力してください。'
  }

  if (name.trim().length > MAX_PLACE_NAME_LENGTH) {
    return `場所の名前は${MAX_PLACE_NAME_LENGTH}文字以内で入力してください。`
  }

  if (memo.trim().length > MAX_MEMO_LENGTH) {
    return `メモは${MAX_MEMO_LENGTH}文字以内で入力してください。`
  }

  if (!categoryId) {
    return 'カテゴリを選択してください。'
  }

  return null
}

export function validateRating(rating: number): string | null {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return '評価を選択してください。'
  }

  return null
}
